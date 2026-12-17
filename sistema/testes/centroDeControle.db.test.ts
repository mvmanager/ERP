import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { fecharBanco, naPlataforma } from "../servidor/banco/conexao";
import { acoesDaPlataforma, errosDoSistema, historico, sessoes, usuarios } from "../servidor/banco/esquema";
import { criarMaster } from "../scripts/criar-master";
import { alarmeTocando } from "../servidor/rotas/plataforma/controle";
import { vencimentoDoMes } from "../servidor/rotas/plataforma/mensalidades";
import { prepararBancoDeTeste, temBancoDeTeste } from "./bancoDeTeste";
import { navegador, type Navegador } from "./ajudantes";
import { enviarAvisosPendentes, vigiarSituacoes } from "../servidor/avisos";
import { avisosAoDono } from "../servidor/banco/esquema";

describe("regras do centro de controle (sem banco)", () => {
  it("alarme toca nos limites combinados", () => {
    expect(alarmeTocando({ erradas: 19, maxPorUsuario: 9, negados: 19, maxPorPessoa: 9 })).toBe(false);
    expect(alarmeTocando({ erradas: 20, maxPorUsuario: 1, negados: 0, maxPorPessoa: 0 })).toBe(true);
    expect(alarmeTocando({ erradas: 10, maxPorUsuario: 10, negados: 0, maxPorPessoa: 0 })).toBe(true);
    expect(alarmeTocando({ erradas: 0, maxPorUsuario: 0, negados: 10, maxPorPessoa: 10 })).toBe(true);
  });
  it("vencimento do mês pelo dia do contrato (1 a 28)", () => {
    expect(vencimentoDoMes("2027-02", 10)).toBe("2027-02-10");
    expect(vencimentoDoMes("2027-02", 31)).toBe("2027-02-28");
  });
});

describe.skipIf(!temBancoDeTeste())("centro de controle do Master (banco de verdade)", () => {
  let m: Navegador;
  let fabrica = 0;
  let outra = 0;
  let carla: Navegador;
  let carlaId = 0;
  beforeAll(async () => {
    await prepararBancoDeTeste();
    await criarMaster("master", "Dono", "Plataforma-2026");
    m = await navegador("10.3.0.1").entrar("master", "Plataforma-2026");
    await (await m.api()).entrada.trocarSenha({ atual: "Plataforma-2026", nova: "Plataforma-2027" });
    const r = await (await m.api()).plataforma.criarFabrica({ nome: "Fábrica Um", admin: { nome: "Carla Admin", usuario: "carla", email: "" } });
    fabrica = r.id;
    carla = await navegador("10.3.0.2").entrar("carla", r.senhaProvisoria);
    await (await carla.api()).entrada.trocarSenha({ atual: r.senhaProvisoria, nova: "Senha-Forte-2026" });
    outra = (await (await m.api()).plataforma.criarFabrica({ nome: "Fábrica Dois", admin: { nome: "Davi", usuario: "davi", email: "" } })).id;
    carlaId = (await naPlataforma(tx => tx.select({ id: usuarios.id }).from(usuarios).where(eq(usuarios.usuario, "carla"))))[0].id;
  });
  afterAll(fecharBanco);

  it("resumo traz os números dos quadradinhos", async () => {
    const r = await (await m.api()).plataforma.resumo();
    expect(r.fabricas.total).toBe(2);
    expect(r.usuarios.ativos).toBe(2);
    expect(r.alarme.tocando).toBe(false);
  });

  it("ver como: mostra o sistema da pessoa, bloqueia qualquer gravação e fica registrado", async () => {
    await (await m.api()).plataforma.verComo({ usuarioId: carlaId });
    const eu = await (await m.api()).entrada.eu();
    expect(eu?.nome).toBe("Carla Admin");
    expect(eu?.verComo?.masterNome).toBe("Dono");
    expect(await (await m.api()).fabrica.historicoRecente()).toBeInstanceOf(Array);
    await expect((await m.api()).fabrica.abrirChamado({ titulo: "não pode", tipo: "ajuda", prioridade: "normal", texto: "x" })).rejects.toThrow(/só dá para olhar/);
    await expect((await m.api()).entrada.trocarSenha({ atual: "x", nova: "Outra-Senha-2026" })).rejects.toThrow(/só dá para olhar/);
    await expect((await m.api()).plataforma.fabricas()).rejects.toThrow();
    await (await m.api()).entrada.sairDoVerComo();
    expect((await (await m.api()).entrada.eu())?.papel).toBe("master");
    const acoes = await naPlataforma(tx => tx.select().from(acoesDaPlataforma));
    expect(acoes.some(a => a.acao === "Ver como")).toBe(true);
    const naFabrica = await naPlataforma(tx => tx.select().from(historico).where(eq(historico.empresaId, fabrica)));
    expect(naFabrica.some(h => h.tipo === "Acesso da plataforma")).toBe(true);
  });

  it("ver como vence sozinho", async () => {
    await (await m.api()).plataforma.verComo({ usuarioId: carlaId });
    await naPlataforma(tx => tx.update(sessoes).set({ verComoAte: new Date(Date.now() - 1000) }).where(eq(sessoes.ip, "10.3.0.1")));
    expect((await (await m.api()).entrada.eu())?.papel).toBe("master");
    await (await m.api()).plataforma.voltarAoPainel();
  });

  it("redefinir senha: provisória nova e a pessoa sai de todos os aparelhos", async () => {
    const r = await (await m.api()).plataforma.redefinirSenha({ usuarioId: carlaId });
    expect(r.senhaProvisoria).toHaveLength(12);
    expect(await (await carla.api()).entrada.eu()).toBeNull();
    carla = await navegador("10.3.0.3").entrar("carla", r.senhaProvisoria);
    await (await carla.api()).entrada.trocarSenha({ atual: r.senhaProvisoria, nova: "Senha-Forte-2027" });
  });

  it("limite de usuários do contrato vale ao criar usuário", async () => {
    await (await m.api()).plataforma.salvarAssinatura({
      fabricaId: fabrica, plano: "Completo", valorMensal: 1500, diaVencimento: 10, inicioContrato: null, limiteUsuarios: 2,
      contatoNome: null, contatoEmail: "", contatoTelefone: null, anotacoes: null,
    });
    await (await m.api()).plataforma.criarUsuario({ fabricaId: fabrica, nome: "Bia", usuario: "bia", email: "", papel: "usuario" });
    await expect((await m.api()).plataforma.criarUsuario({ fabricaId: fabrica, nome: "Caio", usuario: "caio", email: "", papel: "usuario" })).rejects.toThrow(/permite 2/);
  });

  it("mensalidades: gerar o mês não duplica e pagamento soma no recebido", async () => {
    const mes = new Date().toISOString().slice(0, 7);
    expect((await (await m.api()).plataforma.gerarDoMes({ competencia: mes })).criadas).toBe(1);
    expect((await (await m.api()).plataforma.gerarDoMes({ competencia: mes })).criadas).toBe(0);
    const [linha] = await (await m.api()).plataforma.mensalidades({ competencia: mes });
    await (await m.api()).plataforma.registrarPagamento({ id: linha.id, pagoEm: new Date().toISOString().slice(0, 10), forma: "PIX" });
    expect(Number((await (await m.api()).plataforma.resumo()).mensalidades.recebido)).toBe(1500);
  });

  it("chamado: a fábrica abre, o Master responde, só a fábrica dona vê", async () => {
    const c = await (await carla.api()).fabrica.abrirChamado({ titulo: "Dúvida no cadastro", tipo: "ajuda", prioridade: "alta", texto: "Como faço?" });
    expect(c.numero).toBe(1);
    await (await m.api()).plataforma.responderChamado({ id: c.id, texto: "Assim.", resolver: false });
    const visto = await (await carla.api()).fabrica.chamado({ id: c.id });
    expect(visto.mensagens.map(x => x.daPlataforma)).toEqual([false, true]);
    const davi = (await naPlataforma(tx => tx.select({ id: usuarios.id }).from(usuarios).where(eq(usuarios.usuario, "davi"))))[0].id;
    const r = await (await m.api()).plataforma.redefinirSenha({ usuarioId: davi });
    const d = await navegador("10.3.0.9").entrar("davi", r.senhaProvisoria);
    await (await d.api()).entrada.trocarSenha({ atual: r.senhaProvisoria, nova: "Senha-Forte-2026" });
    await expect((await d.api()).fabrica.chamado({ id: c.id })).rejects.toThrow(/não encontrado/);
    expect(await (await d.api()).fabrica.chamados()).toHaveLength(0);
  });

  it("comunicado só para uma fábrica não aparece na outra; fechado não volta", async () => {
    await (await m.api()).plataforma.criarComunicado({ titulo: "Só para a Um", texto: "Manutenção", tipo: "aviso", fabricaId: fabrica, fim: null });
    const daUm = await (await carla.api()).fabrica.comunicados();
    expect(daUm.map(c => c.titulo)).toContain("Só para a Um");
    const davi = await navegador("10.3.0.9").entrar("davi", "Senha-Forte-2026");
    expect((await (await davi.api()).fabrica.comunicados()).map(c => c.titulo)).not.toContain("Só para a Um");
    await (await carla.api()).fabrica.fecharComunicado({ id: daUm[0].id });
    expect(await (await carla.api()).fabrica.comunicados()).toHaveLength(0);
  });

  it("erro da tela é anotado sem números nem e-mails", async () => {
    await (await carla.api()).entrada.erroNaTela({ onde: "tela /m/comercial", mensagem: "TypeError: falhou para joao@x.com no pedido 123456" });
    const [e] = await naPlataforma(tx => tx.select().from(errosDoSistema).where(eq(errosDoSistema.tipo, "tela")));
    expect(e.resumo).not.toContain("joao@x.com");
    expect(e.resumo).not.toContain("123456");
    expect((await (await m.api()).plataforma.erros({ resolvidos: false })).length).toBeGreaterThan(0);
  });

  it("LGPD: cópia sem senha; apagar só com a fábrica desativada e o nome certo", async () => {
    const copia = await (await m.api()).plataforma.baixarDados({ fabricaId: outra });
    expect(JSON.stringify(copia)).not.toMatch(/senha_?hash|\$2[aby]\$/i);
    await expect((await m.api()).plataforma.apagarDados({ fabricaId: outra, confirmacao: "Fábrica Dois" })).rejects.toThrow(/Desative/);
    await (await m.api()).plataforma.ativarFabrica({ id: outra, ativa: false });
    await expect((await m.api()).plataforma.apagarDados({ fabricaId: outra, confirmacao: "Fábrica" })).rejects.toThrow(/exatamente/);
    const r = await (await m.api()).plataforma.apagarDados({ fabricaId: outra, confirmacao: "Fábrica Dois" });
    expect(r.usuarios).toBe(1);
    const sobrou = await naPlataforma(tx => tx.select().from(usuarios).where(eq(usuarios.empresaId, outra)));
    expect(sobrou).toHaveLength(0);
    // A outra fábrica continua intacta.
    expect((await (await carla.api()).entrada.eu())?.nome).toBe("Carla Admin");
  });

  it("avisos: chamado urgente, contrato perto do fim e mensalidade atrasada viram aviso, uma vez só", async () => {
    await (await carla.api()).fabrica.abrirChamado({ titulo: "Parou tudo", tipo: "erro", prioridade: "urgente", texto: "Não salva pedido" });
    const daqui20 = new Date(Date.now() + 20 * 86_400_000).toISOString().slice(0, 10);
    await (await m.api()).plataforma.salvarAssinatura({
      fabricaId: fabrica, plano: "Completo", valorMensal: 1500, diaVencimento: 10, inicioContrato: null, fimContrato: daqui20, limiteUsuarios: 5,
      contatoNome: null, contatoEmail: "", contatoTelefone: null, anotacoes: null,
    });
    await (await m.api()).plataforma.gerarDoMes({ competencia: "2020-01" });
    const criados = await vigiarSituacoes();
    expect(criados).toBeGreaterThanOrEqual(3);
    expect(await vigiarSituacoes()).toBe(0);
    const tipos = (await (await m.api()).plataforma.avisos()).lista.map(a => a.tipo);
    expect(tipos).toEqual(expect.arrayContaining(["chamado", "contrato", "mensalidade"]));
    expect((await (await m.api()).plataforma.resumo()).avisosNaoLidos).toBeGreaterThanOrEqual(3);
    await (await m.api()).plataforma.marcarAvisosLidos();
    expect((await (await m.api()).plataforma.resumo()).avisosNaoLidos).toBe(0);
  });

  it("e-mail: sem configuração fica só no painel; configurado, envia texto e marca enviado; falha tenta de novo", async () => {
    expect((await enviarAvisosPendentes({})).configurado).toBe(false);
    const env = { RESEND_API_KEY: "chave-de-teste", AVISOS_EMAIL: "dono@exemplo.com", AVISOS_REMETENTE: "avisos@exemplo.com" };
    const enviados: string[] = [];
    const falha = async () => new Response("erro", { status: 500 });
    await enviarAvisosPendentes(env, falha as typeof fetch);
    const [umComFalha] = await naPlataforma(tx => tx.select().from(avisosAoDono).limit(1));
    expect(umComFalha.tentativasDeEnvio).toBe(1);
    const certo = async (_u: unknown, i?: RequestInit) => { enviados.push(String(i?.body)); return new Response("{}", { status: 200 }); };
    const r = await enviarAvisosPendentes(env, certo as typeof fetch);
    expect(r.enviados).toBeGreaterThanOrEqual(3);
    expect(enviados.every(b => JSON.parse(b).text && !JSON.parse(b).html)).toBe(true);
    expect((await enviarAvisosPendentes(env, certo as typeof fetch)).enviados).toBe(0);
  });

  it("receita mês a mês traz 12 meses", async () => {
    const r = await (await m.api()).plataforma.receitaPorMes();
    expect(r).toHaveLength(12);
    expect(r[11].recebido).toBe(1500);
  });
});
