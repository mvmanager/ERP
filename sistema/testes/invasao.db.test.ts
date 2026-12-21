import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { fecharBanco, naEmpresa, naPlataforma } from "../servidor/banco/conexao";
import { chamados, empresas, historico, mensagensDeChamado, perfis, sessoes, unidades, usuarioExcecoes, usuarios } from "../servidor/banco/esquema";
import { rotas } from "../servidor/rotas";
import { TABELAS_DA_PLATAFORMA } from "../servidor/banco/tranca";
import { conferirSeparacao } from "../servidor/rotas/plataforma/separacao";
import { criarMaster } from "../scripts/criar-master";
import { prepararBancoDeTeste, temBancoDeTeste } from "./bancoDeTeste";
import { navegador, type Navegador } from "./ajudantes";

/**
 * Teste de invasão entre fábricas, com banco de verdade (padrão de segurança, itens 2 e 8).
 * Logado na fábrica A, tenta ler, alterar e apagar dados da fábrica B por TODAS as funções do servidor.
 * A lista de funções é lida do próprio sistema: função nova entra no teste sozinha.
 */
const MARCA_B = "MARCA-SECRETA-DA-FABRICA-B";

/** Valor de exemplo a partir da validação da função: todo número vira um número de cadastro da B. */
function exemplo(esquema: Record<string, unknown> | undefined, numero: number): unknown {
  if (!esquema) return undefined;
  if (Array.isArray(esquema.anyOf)) return exemplo(esquema.anyOf[0] as Record<string, unknown>, numero);
  switch (esquema.type) {
    case "object": {
      const props = (esquema.properties ?? {}) as Record<string, Record<string, unknown>>;
      return Object.fromEntries(Object.entries(props).map(([k, v]) => [k, exemplo(v, numero)]));
    }
    case "integer":
    case "number":
      return numero;
    case "boolean":
      return false;
    case "array":
      return [exemplo(esquema.items as Record<string, unknown>, numero)];
    case "string":
      if (esquema.format === "email") return "teste@exemplo.com";
      return "tentativa-a-" + String(numero).padStart(3, "0");
    default:
      return undefined;
  }
}

async function fotoDaFabricaB(b: number) {
  return naPlataforma(async tx => ({
    empresa: await tx.select().from(empresas).where(eq(empresas.id, b)),
    usuarios: await tx.select().from(usuarios).where(eq(usuarios.empresaId, b)).orderBy(usuarios.id),
    historico: await tx.select().from(historico).where(eq(historico.empresaId, b)).orderBy(historico.id),
    chamados: await tx.select().from(chamados).where(eq(chamados.empresaId, b)).orderBy(chamados.id),
    mensagens: await tx.select().from(mensagensDeChamado).where(eq(mensagensDeChamado.empresaId, b)).orderBy(mensagensDeChamado.id),
    sessoesAbertas: await tx
      .select({ id: sessoes.id })
      .from(sessoes)
      .where(sql`${sessoes.empresaId} = ${b} and ${sessoes.encerradaEm} is null`)
      .orderBy(sessoes.id),
  }));
}

describe.skipIf(!temBancoDeTeste())("invasão entre fábricas (banco de verdade)", () => {
  let a: Navegador;
  let fabricaA = 0;
  let fabricaB = 0;
  let numerosDaB: number[] = [];
  const senha = "Senha-Forte-2026";

  beforeAll(async () => {
    await prepararBancoDeTeste();
    await criarMaster("master", "Dono", "Plataforma-2026");
    const m = await navegador("10.2.0.1").entrar("master", "Plataforma-2026");
    await (await m.api()).entrada.trocarSenha({ atual: "Plataforma-2026", nova: "Plataforma-2027" });
    const novaFabrica = async (nome: string, usuario: string) => {
      const r = await (await m.api()).plataforma.criarFabrica({ nome, admin: { nome: nome + " admin", usuario, email: "" } });
      const n = await navegador("10.2.0." + r.id).entrar(usuario, r.senhaProvisoria);
      await (await n.api()).entrada.trocarSenha({ atual: r.senhaProvisoria, nova: senha });
      return { id: r.id, n };
    };
    const ra = await novaFabrica("Fábrica A", "admin.a");
    const rb = await novaFabrica(MARCA_B, "admin.b");
    fabricaA = ra.id;
    fabricaB = rb.id;
    a = ra.n;
    // Dados marcados da B em todo canto: chamado com mensagem e comunicado só para ela.
    const chamadoB = await (await rb.n.api()).fabrica.abrirChamado({ titulo: MARCA_B + " chamado", tipo: "ajuda", prioridade: "normal", texto: MARCA_B + " texto" });
    await (await m.api()).plataforma.criarComunicado({ titulo: MARCA_B + " aviso", texto: MARCA_B, tipo: "info", fabricaId: fabricaB, fim: null });
    const comunicadoB = (await (await m.api()).plataforma.comunicados()).find(c => c.fabricaId === fabricaB)!.id;
    // Usuários e permissões da B: perfil e pessoa marcados (a varredura procura a marca nas respostas da A).
    const perfilB = await (await rb.n.api()).fabrica.usuarios.salvarPerfil({ nome: "Perfil " + MARCA_B.slice(0, 40), descricao: MARCA_B, carteira: 2, regras: { "area:comercial/vendas": true } });
    await (await rb.n.api()).fabrica.usuarios.criarPessoa({ nome: "Pessoa " + MARCA_B.slice(0, 60), usuario: "pessoa.marcada.b", email: "", setor: MARCA_B.slice(0, 40), perfilId: perfilB.id, excecoes: { "acao:verCusto": true } });
    // Filial da B marcada (só o Master cria); a varredura tenta usá-la a partir da A.
    const filialB = await (await m.api()).plataforma.salvarUnidade({ fabricaId: fabricaB, nome: "Filial " + MARCA_B.slice(0, 40), cidade: MARCA_B.slice(0, 40) });
    const daB = await naPlataforma(tx => tx.select({ id: usuarios.id }).from(usuarios).where(eq(usuarios.empresaId, fabricaB)));
    const histB = await naPlataforma(tx => tx.select({ id: historico.id }).from(historico).where(eq(historico.empresaId, fabricaB)));
    const perfisB = await naPlataforma(tx => tx.select({ id: perfis.id }).from(perfis).where(eq(perfis.empresaId, fabricaB)));
    numerosDaB = [fabricaB, filialB.id, chamadoB.id, comunicadoB, ...daB.map(u => u.id), ...histB.map(h => h.id), ...perfisB.map(p => p.id)];
  });
  afterAll(fecharBanco);

  it("o banco tranca sozinho: consulta SEM filtro na fábrica A só enxerga a A", async () => {
    const visto = await naEmpresa(fabricaA, async tx => ({
      empresas: await tx.select({ id: empresas.id }).from(empresas),
      usuarios: await tx.select({ e: usuarios.empresaId }).from(usuarios),
      historico: await tx.select({ e: historico.empresaId }).from(historico),
      perfis: await tx.select({ e: perfis.empresaId }).from(perfis),
      excecoes: await tx.select({ e: usuarioExcecoes.empresaId }).from(usuarioExcecoes),
      sessoes: await tx.select({ e: sessoes.empresaId }).from(sessoes),
      unidades: await tx.select({ e: unidades.empresaId }).from(unidades),
    }));
    expect(visto.unidades.length).toBeGreaterThan(0);
    expect(visto.unidades.every(u => u.e === fabricaA)).toBe(true);
    expect(visto.empresas.map(e => e.id)).toEqual([fabricaA]);
    expect(visto.usuarios.every(u => u.e === fabricaA)).toBe(true);
    expect(visto.perfis.length).toBeGreaterThan(0);
    expect(visto.perfis.every(p => p.e === fabricaA)).toBe(true);
    expect(visto.excecoes.every(x => x.e === fabricaA)).toBe(true);
    expect(visto.historico.every(h => h.e === fabricaA)).toBe(true);
    expect(visto.sessoes.every(s => s.e === fabricaA)).toBe(true);
  });

  it("o banco recusa gravar na fábrica B estando na A (mesmo que o programa erre)", async () => {
    await expect(
      naEmpresa(fabricaA, tx =>
        tx.insert(historico).values({ empresaId: fabricaB, usuarioNome: "x", tipo: "x", registroId: "1", acao: "Criou" }),
      ),
    ).rejects.toThrow();
    const alterados = await naEmpresa(fabricaA, async tx =>
      tx.update(usuarios).set({ nome: "invadido" }).where(eq(usuarios.empresaId, fabricaB)).returning({ id: usuarios.id }),
    );
    expect(alterados).toHaveLength(0);
  });

  it("tabelas da plataforma (contrato, mensalidades, sessões, erros…) não abrem para nenhuma fábrica", async () => {
    for (const tabela of TABELAS_DA_PLATAFORMA) {
      const [{ n }] = (await naEmpresa(fabricaA, tx => tx.execute(sql.raw(`select count(*)::int as n from "${tabela}"`)))) as unknown as { n: number }[];
      expect(n, tabela).toBe(0);
    }
  });

  it("o banco recusa ligar um dado a outra fábrica (mensagem no chamado da B gravada como da A)", async () => {
    const [cB] = await naPlataforma(tx => tx.select({ id: chamados.id }).from(chamados).where(eq(chamados.empresaId, fabricaB)));
    await expect(
      naPlataforma(tx => tx.insert(mensagensDeChamado).values({ empresaId: fabricaA, chamadoId: cB.id, autorNome: "x", texto: "x" })),
    ).rejects.toThrow();
  });

  it("a conferência ao vivo do centro de controle dá tudo certo, e acusa um dado plantado na fábrica errada", async () => {
    expect((await naPlataforma(conferirSeparacao)).tudoCerto).toBe(true);
    const [deB] = await naPlataforma(tx => tx.select({ id: usuarios.id }).from(usuarios).where(eq(usuarios.empresaId, fabricaB)));
    const [plantado] = await naPlataforma(tx =>
      tx.insert(historico).values({ empresaId: fabricaA, usuarioId: deB.id, usuarioNome: "x", tipo: "x", registroId: "1", acao: "Criou" }).returning({ id: historico.id }),
    );
    const r = await naPlataforma(conferirSeparacao);
    expect(r.tudoCerto).toBe(false);
    expect(r.itens.find(i => !i.ok)?.item).toMatch(/fábrica errada/);
    await naPlataforma(tx => tx.delete(historico).where(eq(historico.id, plantado.id)));
  });

  it("sem fábrica escolhida, o banco não mostra nenhuma linha de fábrica", async () => {
    const visto = await naEmpresa(null, tx => tx.select({ id: usuarios.id }).from(usuarios));
    expect(visto).toHaveLength(0);
  });

  it("varredura: TODAS as funções do servidor, logado na A, com números da B — nada da B vaza nem muda", async () => {
    const antes = await fotoDaFabricaB(fabricaB);
    const procedimentos = Object.entries(rotas._def.procedures as unknown as Record<string, { _def: { inputs: unknown[]; type: string } }>);
    expect(procedimentos.length).toBeGreaterThan(5);
    // Estas mexem na própria sessão de quem chama; são testadas à parte (entrada.db.test.ts).
    const daPropriaSessao = new Set(["entrada.sair", "entrada.entrar", "entrada.trocarSenha", "entrada.sairDoVerComo", "entrada.erroNaTela"]);
    let tentativas = 0;
    for (const [caminho, proc] of procedimentos) {
      if (daPropriaSessao.has(caminho)) continue;
      const entrada = proc._def.inputs[0] as z.ZodType | undefined;
      const json = entrada ? (z.toJSONSchema(entrada, { unrepresentable: "any" }) as Record<string, unknown>) : undefined;
      for (const numero of numerosDaB) {
        tentativas++;
        const api = (await a.api()) as unknown as Record<string, Record<string, (x: unknown) => Promise<unknown>>>;
        const [grupo, nome] = caminho.split(".");
        let resposta: string;
        try {
          resposta = JSON.stringify(await api[grupo][nome](exemplo(json, numero)));
        } catch (erro) {
          resposta = String(erro instanceof Error ? erro.message : erro);
        }
        expect(resposta, `${caminho} com número ${numero} mostrou dado da fábrica B`).not.toContain(MARCA_B);
        expect(resposta).not.toMatch(/admin\.b/);
        // Nenhuma resposta leva senha embaralhada nem a impressão digital de sessão.
        expect(resposta, `${caminho} devolveu senha embaralhada`).not.toMatch(/\$2[aby]\$\d\d\$/);
        expect(resposta, `${caminho} devolveu dado de sessão`).not.toMatch(/"digital"/);
      }
    }
    expect(await fotoDaFabricaB(fabricaB)).toEqual(antes);
    expect(tentativas).toBeGreaterThan(10);
  });

  it("todas as funções que não são de entrada exigem login", async () => {
    const anonimo = rotas.createCaller({ pessoa: null, ip: "1.1.1.1", aparelho: null, gravarCookie: () => {}, apagarCookie: () => {} });
    const api = anonimo as unknown as Record<string, Record<string, (x: unknown) => Promise<unknown>>>;
    const livres = new Set(["entrada.entrar", "entrada.eu", "entrada.erroNaTela"]);
    for (const caminho of Object.keys(rotas._def.procedures)) {
      if (livres.has(caminho)) continue;
      const [grupo, nome] = caminho.split(".");
      await expect(api[grupo][nome]({ id: fabricaB }), caminho).rejects.toThrow();
    }
  });
});
