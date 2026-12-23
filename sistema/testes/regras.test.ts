import { describe, expect, it } from "vitest";
import { TRPCError } from "@trpc/server";
import { problemaNaSenha } from "../compartilhado/senha";
import { comandosDaTranca } from "../servidor/banco/tranca";
import { erroParaATela, MENSAGEM_ERRO_INTERNO, resumoParaORegistro } from "../servidor/erroSeguro";
import { esperaEmMinutos } from "../servidor/travaDeEntrada";
import { CABECALHOS_DE_SEGURANCA } from "../servidor/cabecalhos";
import { codigosDeSessao } from "../servidor/contexto";
import { senhaDaTarefaConfere } from "../servidor/app";
import { ACOES, PERFIS_MODELO } from "../compartilhado/permissoes";

describe("regras de segurança (sem banco)", () => {
  it("senha forte: 10+, letras e números, sem o usuário", () => {
    expect(problemaNaSenha("curta1")).not.toBeNull();
    expect(problemaNaSenha("somenteletras")).not.toBeNull();
    expect(problemaNaSenha("1234567890")).not.toBeNull();
    expect(problemaNaSenha("ana.admin2026x", "ana.admin")).not.toBeNull();
    expect(problemaNaSenha("Caixa-Forte-2026", "ana")).toBeNull();
  });

  it("tabela nova sem empresa_id e fora da lista da plataforma para a publicação", () => {
    expect(() => comandosDaTranca([{ nome: "clientes", temEmpresa: false }])).toThrow(/sem empresa_id/);
    const ok = comandosDaTranca([{ nome: "clientes", temEmpresa: true }]);
    expect(ok.join("\n")).toContain("empresa_id = nullif(current_setting('app.empresa', true), '')::int");
  });

  it("erro do banco não vai para a tela; dado digitado não vai para o registro", () => {
    const doBanco = Object.assign(new Error('insert into "usuarios" values ... params: Maria,maria@x.com'), { code: "XX000" });
    const tela = erroParaATela(new TRPCError({ code: "INTERNAL_SERVER_ERROR", cause: doBanco }));
    expect(tela.message).toBe(MENSAGEM_ERRO_INTERNO);
    expect(resumoParaORegistro(doBanco)).not.toContain("maria@x.com");
    const grande = Object.assign(new Error("value too long"), { code: "22001" });
    expect(erroParaATela(new TRPCError({ code: "INTERNAL_SERVER_ERROR", cause: grande })).code).toBe("BAD_REQUEST");
  });

  it("trava de entrada com espera crescente até 60 min", () => {
    expect(esperaEmMinutos(4)).toBe(0);
    expect(esperaEmMinutos(5)).toBe(1);
    expect(esperaEmMinutos(7)).toBe(4);
    expect(esperaEmMinutos(30)).toBe(60);
  });

  it("cabeçalhos de segurança: só os nossos scripts, sem moldura, HTTPS", () => {
    expect(CABECALHOS_DE_SEGURANCA["Content-Security-Policy"]).toContain("script-src 'self'");
    expect(CABECALHOS_DE_SEGURANCA["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(CABECALHOS_DE_SEGURANCA["Strict-Transport-Security"]).toContain("max-age=");
  });

  it("dois cookies de sessão são lidos como dois (e a sessão não vale)", () => {
    expect(codigosDeSessao("erp_sessao=abc; outro=1")).toEqual(["abc"]);
    expect(codigosDeSessao("erp_sessao=abc; erp_sessao=def")).toHaveLength(2);
  });

  it("tarefa agendada só com a senha certa (e senha curta nunca vale)", () => {
    const segredo = "segredo-de-tarefa-123456";
    expect(senhaDaTarefaConfere(`Bearer ${segredo}`, segredo)).toBe(true);
    expect(senhaDaTarefaConfere("Bearer outra", segredo)).toBe(false);
    expect(senhaDaTarefaConfere(undefined, segredo)).toBe(false);
    expect(senhaDaTarefaConfere("Bearer curta", "curta")).toBe(false);
  });
  it("cada ação especial tem chave única e os modelos só usam ações que existem", () => {
    const chaves = ACOES.map(a => a.chave);
    expect(chaves.length).toBe(new Set(chaves).size);
    const existe = new Set(chaves);
    for (const m of PERFIS_MODELO) {
      if (m.acoes === "*") continue;
      for (const k of m.acoes.split(" ").filter(Boolean)) expect(existe.has(k), `${m.nome}: ${k}`).toBe(true);
    }
  });
});
