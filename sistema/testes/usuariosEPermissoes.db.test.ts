import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { acaoAutorizada, areaAutorizada, funcAutorizada, juntar, PERFIS_MODELO, regrasDoModelo } from "../compartilhado/permissoes";
import { FUNCIONALIDADES } from "../compartilhado/funcionalidades";
import { fecharBanco } from "../servidor/banco/conexao";
import { criarMaster } from "../scripts/criar-master";
import { prepararBancoDeTeste, temBancoDeTeste } from "./bancoDeTeste";
import { navegador, type Navegador } from "./ajudantes";

describe("regras de permissão (sem banco)", () => {
  const rep = regrasDoModelo(PERFIS_MODELO.find(m => m.modelo === "rext")!);
  it("submódulo não autorizado bloqueia tudo de lá, inclusive a ação liberada por exceção", () => {
    const comExcecao = juntar(rep, { "acao:aprovarPedidos": true });
    expect(areaAutorizada(comExcecao, "comercial/vendas")).toBe(false);
    expect(acaoAutorizada(comExcecao, "aprovarPedidos")).toBe(false);
    expect(acaoAutorizada(juntar(comExcecao, { "area:comercial/vendas": true }), "aprovarPedidos")).toBe(true);
  });
  it("o Suporte é só do Master: nenhum tipo de usuário de fábrica tem o Suporte, e só o Administrador cria usuários", () => {
    expect(PERFIS_MODELO.map(m => m.nome)).toEqual(["Administrador", "Comercial", "Representante externo", "Supervisor de vendas", "PCP", "Projeto e Desenvolvimento", "Diretoria", "Industrial", "Financeiro"]);
    for (const m of PERFIS_MODELO) {
      const r = regrasDoModelo(m);
      expect(Object.keys(r).some(k => k.includes("suporte"))).toBe(false);
      expect(acaoAutorizada(r, "gerirUsuarios")).toBe(m.modelo === "adm");
    }
  });
  it("funcionalidade vale 'autoriza' até alguém tirar; ação especial só vale se autorizada", () => {
    const f = FUNCIONALIDADES.find(x => x.area === "comercial/representantes")!;
    expect(funcAutorizada(rep, f.chave)).toBe(true);
    expect(funcAutorizada(juntar(rep, { [`func:${f.chave}`]: false }), f.chave)).toBe(false);
    expect(acaoAutorizada(rep, "solicitarOrcamento")).toBe(true);
    expect(acaoAutorizada(rep, "verCusto")).toBe(false);
  });
});

describe.skipIf(!temBancoDeTeste())("Usuários e permissões (banco de verdade)", () => {
  let m: Navegador, ana: Navegador, bruno: Navegador;
  let perfilRep = 0, perfilCons = 0, brunoId = 0, pessoaDeB = 0;

  async function fabricaComAdmin(nome: string, usuario: string, ip: string) {
    const r = await (await m.api()).plataforma.criarFabrica({ nome, admin: { nome: `Admin ${nome}`, usuario, email: "" } });
    const n = await navegador(ip).entrar(usuario, r.senhaProvisoria);
    await (await n.api()).entrada.trocarSenha({ atual: r.senhaProvisoria, nova: "Senha-Forte-2026" });
    return n;
  }

  beforeAll(async () => {
    await prepararBancoDeTeste();
    await criarMaster("master", "Dono", "Plataforma-2026");
    m = await navegador("10.7.0.1").entrar("master", "Plataforma-2026");
    await (await m.api()).entrada.trocarSenha({ atual: "Plataforma-2026", nova: "Plataforma-2027" });
    ana = await fabricaComAdmin("Indústria Exemplo", "ana", "10.7.0.2");
    const outra = await fabricaComAdmin("Caixas Modelo", "otavio", "10.7.0.3");
    const perfisB = await (await outra.api()).fabrica.usuarios.perfis();
    pessoaDeB = (await (await outra.api()).fabrica.usuarios.criarPessoa({ nome: "Pessoa da B", usuario: "pessoa.b", perfilId: perfisB[0].id, excecoes: {} })).id;
  });
  afterAll(fecharBanco);

  it("toda fábrica começa com os 9 tipos de usuário", async () => {
    const lista = await (await ana.api()).fabrica.usuarios.perfis();
    expect(lista.map(p => p.nome)).toEqual(PERFIS_MODELO.map(p => p.nome));
    perfilRep = lista.find(p => p.modelo === "rext")!.id;
    perfilCons = lista.find(p => p.modelo === "ind")!.id;
  });

  it("cria pessoa com perfil e exceção; ela entra e vê só o que o perfil deixa", async () => {
    const r = await (await ana.api()).fabrica.usuarios.criarPessoa({
      nome: "Bruno Representante",
      usuario: "bruno",
      perfilId: perfilRep,
      setor: "Representante",
      excecoes: { "acao:registrarAceite": false },
    });
    brunoId = r.id;
    bruno = await navegador("10.7.0.4").entrar("bruno", r.senhaProvisoria);
    await (await bruno.api()).entrada.trocarSenha({ atual: r.senhaProvisoria, nova: "Senha-Rep-2026x" });
    const eu = await (await bruno.api()).entrada.eu();
    expect(eu?.permissoes?.tudo).toBe(false);
    expect(eu?.permissoes?.areas).toEqual(["comercial/representantes"]);
    expect(eu?.permissoes?.acoes).toEqual(["solicitarOrcamento"]);
  });

  it("a lista de perfis conta certo quantas pessoas usam cada um", async () => {
    const lista = await (await ana.api()).fabrica.usuarios.perfis();
    expect(lista.find(p => p.modelo === "rext")!.pessoas).toBe(1);
    expect(lista.find(p => p.modelo === "fin")!.pessoas).toBe(0);
  });

  it("quem não tem 'Criar usuários e mudar permissões' é recusado pelo servidor", async () => {
    await expect((await bruno.api()).fabrica.usuarios.pessoas({ situacao: "todos" })).rejects.toThrow(/não tem autorização/);
    await expect((await bruno.api()).fabrica.usuarios.salvarPerfil({ nome: "Hack", carteira: 2, regras: { "acao:gerirUsuarios": true } })).rejects.toThrow(/não tem autorização/);
  });

  it("a exceção vence o perfil e o servidor passa a aceitar", async () => {
    const ficha = await (await ana.api()).fabrica.usuarios.pessoa({ id: brunoId });
    await (await ana.api()).fabrica.usuarios.salvarPessoa({
      id: brunoId,
      nome: ficha.nome,
      perfilId: perfilRep,
      setor: ficha.setor ?? "",
      excecoes: { ...ficha.excecoes, "area:usuarios-do-sistema/usuarios": true, "acao:gerirUsuarios": true },
    });
    const lista = await (await bruno.api()).fabrica.usuarios.pessoas({ situacao: "todos" });
    expect(lista.linhas.map(l => l.usuario)).toContain("bruno");
    // Volta ao normal (a própria pessoa não pode mexer nas permissões dela).
    await (await ana.api()).fabrica.usuarios.salvarPessoa({ id: brunoId, nome: ficha.nome, perfilId: perfilRep, excecoes: { "acao:registrarAceite": false } });
    const historico = (await (await ana.api()).fabrica.usuarios.pessoa({ id: brunoId })).historico;
    expect(historico.length).toBeGreaterThanOrEqual(3);
  });

  it("permissão que não existe no catálogo é recusada", async () => {
    await expect((await ana.api()).fabrica.usuarios.salvarPerfil({ nome: "Estranho", carteira: 2, regras: { "acao:apagarTudo": true } })).rejects.toThrow(/Permissão desconhecida/);
  });

  it("perfil em uso não pode ser apagado; perfil sem ninguém pode", async () => {
    await expect((await ana.api()).fabrica.usuarios.apagarPerfil({ id: perfilRep })).rejects.toThrow(/em uso/);
    const novo = await (await ana.api()).fabrica.usuarios.salvarPerfil({ nome: "Temporário", carteira: 0, regras: { "area:comercial/vendas": true } });
    await (await ana.api()).fabrica.usuarios.apagarPerfil({ id: novo.id });
  });

  it("não alcança pessoa nem perfil de outra fábrica", async () => {
    await expect((await ana.api()).fabrica.usuarios.pessoa({ id: pessoaDeB })).rejects.toThrow(/não encontrada/);
    await expect((await ana.api()).fabrica.usuarios.redefinirSenha({ id: pessoaDeB })).rejects.toThrow(/não encontrada/);
    await expect((await ana.api()).fabrica.usuarios.salvarPessoa({ id: brunoId, nome: "Bruno", perfilId: 999999, excecoes: {} })).rejects.toThrow(/não encontrado/);
  });

  it("administrador vê o sistema como a pessoa: só olhar, e volta para ele mesmo na fábrica", async () => {
    await (await ana.api()).fabrica.usuarios.verComo({ id: brunoId });
    const eu = await (await ana.api()).entrada.eu();
    expect(eu?.nome).toBe("Bruno Representante");
    expect(eu?.verComo?.porAdmin).toBe(true);
    expect(eu?.permissoes?.areas).toEqual(["comercial/representantes"]);
    await expect((await ana.api()).fabrica.usuarios.pessoas({ situacao: "todos" })).rejects.toThrow();
    await (await ana.api()).entrada.sairDoVerComo();
    const volta = await (await ana.api()).entrada.eu();
    expect(volta?.usuario).toBe("ana");
    expect(volta?.empresaNome).toBe("Indústria Exemplo");
  });

  it("a Ajuda funciona para quem não tem permissão nenhuma (o chamado vai para o Master)", async () => {
    const c = await (await bruno.api()).fabrica.abrirChamado({ titulo: "Preciso de ajuda", tipo: "ajuda", prioridade: "normal", texto: "Não acho a tela." });
    expect(c.id).toBeGreaterThan(0);
    const chamados = await (await m.api()).plataforma.chamados({});
    expect(chamados.some(x => x.titulo === "Preciso de ajuda")).toBe(true);
  });

  it("desativar derruba a pessoa; ninguém desativa a si mesmo", async () => {
    await (await ana.api()).fabrica.usuarios.ativar({ id: brunoId, ativo: false });
    expect(await (await bruno.api()).entrada.eu()).toBeNull();
    const anaId = (await (await ana.api()).entrada.eu())!.id;
    await expect((await ana.api()).fabrica.usuarios.ativar({ id: anaId, ativo: false })).rejects.toThrow(/próprio/);
    void perfilCons;
  });
});
