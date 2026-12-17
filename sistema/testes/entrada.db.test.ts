import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq, sql } from "drizzle-orm";
import { fecharBanco, naPlataforma } from "../servidor/banco/conexao";
import { sessoes, tentativasDeEntrada, usuarios } from "../servidor/banco/esquema";
import { criarMaster } from "../scripts/criar-master";
import { prepararBancoDeTeste, temBancoDeTeste } from "./bancoDeTeste";
import { navegador } from "./ajudantes";
import { ERRO_DE_ENTRADA } from "../servidor/rotas/entrada";
import { SESSAO_PARADA_CAI_EM_MS } from "../servidor/sessao";

const SENHA_MASTER = "Plataforma-2026";

describe.skipIf(!temBancoDeTeste())("entrada (login) com banco de verdade", () => {
  let senhaDoAdmin = "";
  beforeAll(async () => {
    await prepararBancoDeTeste();
    await criarMaster("master", "Dono da plataforma", SENHA_MASTER);
    const m = await navegador("10.9.9.9").entrar("master", SENHA_MASTER);
    await (await m.api()).entrada.trocarSenha({ atual: SENHA_MASTER, nova: "Plataforma-2027" });
    const criada = await (await m.api()).plataforma.criarFabrica({
      nome: "Fábrica Teste",
      admin: { nome: "Ana Admin", usuario: "ana.admin", email: "" },
    });
    senhaDoAdmin = criada.senhaProvisoria;
  });
  afterAll(fecharBanco);

  it("senha errada e usuário inexistente dão a mesma frase", async () => {
    const n = navegador("10.1.0.1");
    await expect(n.entrar("ana.admin", "errada-123456")).rejects.toThrow(ERRO_DE_ENTRADA);
    await expect(n.entrar("ninguem.existe", "errada-123456")).rejects.toThrow(ERRO_DE_ENTRADA);
  });

  it("senha provisória obriga a trocar antes de qualquer coisa", async () => {
    const n = await navegador("10.1.0.2").entrar("ana.admin", senhaDoAdmin);
    const eu = await (await n.api()).entrada.eu();
    expect(eu?.trocarSenha).toBe(true);
    await expect((await n.api()).fabrica.historicoRecente()).rejects.toThrow(/senha provisória/);
    await expect((await n.api()).entrada.trocarSenha({ atual: senhaDoAdmin, nova: "curta1" })).rejects.toThrow(/10 caracteres/);
    await (await n.api()).entrada.trocarSenha({ atual: senhaDoAdmin, nova: "Nova-Senha-2026" });
    expect(await (await n.api()).fabrica.historicoRecente()).toBeInstanceOf(Array);
    senhaDoAdmin = "Nova-Senha-2026";
  });

  it("guarda só a impressão digital da sessão, nunca o código do cookie", async () => {
    const n = await navegador("10.1.0.3").entrar("ana.admin", senhaDoAdmin);
    const guardadas = await naPlataforma(tx => tx.select({ digital: sessoes.digital }).from(sessoes));
    expect(guardadas.some(s => s.digital === n.codigo)).toBe(false);
  });

  it("trocar a senha derruba os outros aparelhos", async () => {
    const celular = await navegador("10.1.0.4").entrar("ana.admin", senhaDoAdmin);
    const computador = await navegador("10.1.0.5").entrar("ana.admin", senhaDoAdmin);
    await (await computador.api()).entrada.trocarSenha({ atual: senhaDoAdmin, nova: "Outra-Senha-2026" });
    senhaDoAdmin = "Outra-Senha-2026";
    expect(await (await celular.api()).entrada.eu()).toBeNull();
    expect(await (await computador.api()).entrada.eu()).not.toBeNull();
  });

  it("dois cookies de sessão juntos não valem (truque de plantar sessão)", async () => {
    const { pessoaDaSessao } = await import("../servidor/sessao");
    const a = await navegador("10.1.0.6").entrar("ana.admin", senhaDoAdmin);
    expect(await pessoaDaSessao([a.codigo!])).not.toBeNull();
    expect(await pessoaDaSessao([a.codigo!, a.codigo!])).toBeNull();
  });

  it("sessão parada há mais de 7 dias cai sozinha", async () => {
    const n = await navegador("10.1.0.7").entrar("ana.admin", senhaDoAdmin);
    await naPlataforma(tx =>
      tx.update(sessoes).set({ ultimoUso: new Date(Date.now() - SESSAO_PARADA_CAI_EM_MS - 60_000) }).where(sql`${sessoes.ip} = '10.1.0.7'`),
    );
    expect(await (await n.api()).entrada.eu()).toBeNull();
  });

  it("5 senhas erradas travam o usuário (guardado no banco), mesmo com a senha certa depois", async () => {
    const n = navegador("10.1.0.8");
    for (let i = 0; i < 5; i++) await expect(n.entrar("ana.admin", "errada-" + i + "abc")).rejects.toThrow(ERRO_DE_ENTRADA);
    await expect(n.entrar("ana.admin", senhaDoAdmin)).rejects.toThrow(/Muitas tentativas/);
    const anotadas = await naPlataforma(tx =>
      tx.select().from(tentativasDeEntrada).where(eq(tentativasDeEntrada.usuarioDigitado, "ana.admin")),
    );
    expect(anotadas.filter(t => !t.deuCerto).length).toBeGreaterThanOrEqual(5);
  });

  it("senha guardada embaralhada (bcrypt custo 12)", async () => {
    const [u] = await naPlataforma(tx => tx.select({ h: usuarios.senhaHash }).from(usuarios).where(eq(usuarios.usuario, "ana.admin")));
    expect(u.h).toMatch(/^\$2[aby]\$12\$/);
  });

  it("painel conta os usuários de cada fábrica", async () => {
    const m = await navegador("10.1.0.10").entrar("master", "Plataforma-2027");
    const lista = await (await m.api()).plataforma.fabricas();
    expect(lista.find(f => f.nome === "Fábrica Teste")?.usuarios).toBe(1);
  });

  it("faxina diária apaga só o que passou do prazo", async () => {
    const { faxinaDiaria } = await import("../servidor/faxina");
    const antes = await naPlataforma(tx => tx.select({ id: tentativasDeEntrada.id }).from(tentativasDeEntrada));
    const r = await faxinaDiaria();
    expect(r.tentativas).toBe(0);
    const depois = await naPlataforma(tx => tx.select({ id: tentativasDeEntrada.id }).from(tentativasDeEntrada));
    expect(depois.length).toBe(antes.length);
  });

  it("usuário de fábrica não entra no painel da plataforma", async () => {
    await naPlataforma(tx => tx.delete(tentativasDeEntrada));
    const n = await navegador("10.1.0.9").entrar("ana.admin", senhaDoAdmin);
    await expect((await n.api()).plataforma.fabricas()).rejects.toThrow(/só do administrador da plataforma/);
  });
});
