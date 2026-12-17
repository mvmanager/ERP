import { TRPCError } from "@trpc/server";
import { and, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { LIMITES } from "../../../compartilhado/limites";
import { FORMATO_DE_USUARIO } from "../../../compartilhado/senha";
import { assinaturas, empresas, sessoes, usuarios } from "../../banco/esquema";
import { embaralharSenha, senhaProvisoria } from "../../senha";
import { doMaster, roteador } from "../../trpc";
import type { Tx } from "../../banco/conexao";
import { anotarAcao, anotarNaFabrica } from "./comum";

const id = z.number().int().positive();
/** "Ver o sistema como" dura no máximo 1 hora e depois volta sozinho. */
export const VER_COMO_MINUTOS = 60;

/** Busca uma pessoa de fábrica (nunca o Master) com a fábrica dela. */
async function pessoaDeFabrica(tx: Tx, usuarioId: number) {
  const [p] = await tx
    .select({ id: usuarios.id, nome: usuarios.nome, usuario: usuarios.usuario, papel: usuarios.papel, ativo: usuarios.ativo, empresaId: usuarios.empresaId, fabrica: empresas.nome })
    .from(usuarios)
    .innerJoin(empresas, eq(empresas.id, usuarios.empresaId))
    .where(eq(usuarios.id, usuarioId));
  if (!p || p.papel === "master" || p.empresaId === null) throw new TRPCError({ code: "NOT_FOUND", message: "Pessoa não encontrada." });
  return p as typeof p & { empresaId: number };
}

/** Suporte direto: criar usuário, redefinir senha, desconectar, ativar/desativar e "ver como". */
export const rotasDePessoas = roteador({
  criarUsuario: doMaster
    .input(
      z.object({
        fabricaId: id,
        nome: z.string().trim().min(2, "Digite o nome.").max(LIMITES.nome, "Nome longo demais."),
        usuario: z.string().trim().toLowerCase().regex(FORMATO_DE_USUARIO, "Usuário: 3 a 60 letras minúsculas, números, ponto, hífen ou sublinhado."),
        email: z.email("E-mail inválido.").max(LIMITES.email).optional().or(z.literal("")),
        papel: z.enum(["admin", "usuario"]),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [fabrica] = await ctx.tx
        .select({ nome: empresas.nome, limite: assinaturas.limiteUsuarios })
        .from(empresas)
        .leftJoin(assinaturas, eq(assinaturas.fabricaId, empresas.id))
        .where(eq(empresas.id, input.fabricaId));
      if (!fabrica) throw new TRPCError({ code: "NOT_FOUND", message: "Fábrica não encontrada." });
      const [{ n }] = await ctx.tx
        .select({ n: sql<number>`count(*)::int` })
        .from(usuarios)
        .where(and(eq(usuarios.empresaId, input.fabricaId), eq(usuarios.ativo, true)));
      if (fabrica.limite && n >= fabrica.limite) {
        throw new TRPCError({ code: "BAD_REQUEST", message: `O contrato desta fábrica permite ${fabrica.limite} usuários ativos.` });
      }
      const [mesmo] = await ctx.tx.select({ id: usuarios.id }).from(usuarios).where(eq(sql`lower(${usuarios.usuario})`, input.usuario));
      if (mesmo) throw new TRPCError({ code: "BAD_REQUEST", message: "Esse nome de usuário já está em uso. Escolha outro." });
      const senha = senhaProvisoria();
      const [novo] = await ctx.tx
        .insert(usuarios)
        .values({
          empresaId: input.fabricaId,
          nome: input.nome,
          usuario: input.usuario,
          email: input.email || null,
          papel: input.papel,
          senhaHash: await embaralharSenha(senha),
          trocarSenha: true,
        })
        .returning({ id: usuarios.id });
      await anotarNaFabrica(ctx.tx, ctx.pessoa, input.fabricaId, "Usuário", { id: novo.id, nome: input.nome }, "Criou", [
        ["Perfil", null, input.papel === "admin" ? "Administrador" : "Usuário"],
      ]);
      await anotarAcao(ctx.tx, ctx.pessoa, "Criou usuário", `${input.nome} (${input.usuario})`, input.fabricaId);
      return { usuario: input.usuario, senhaProvisoria: senha };
    }),

  /** Senha provisória nova (aparece uma vez), troca obrigatória e todos os aparelhos da pessoa saem. */
  redefinirSenha: doMaster.input(z.object({ usuarioId: id })).mutation(async ({ ctx, input }) => {
    const p = await pessoaDeFabrica(ctx.tx, input.usuarioId);
    const senha = senhaProvisoria();
    await ctx.tx
      .update(usuarios)
      .set({ senhaHash: await embaralharSenha(senha), trocarSenha: true, senhaAlteradaEm: new Date(), atualizadoEm: new Date() })
      .where(eq(usuarios.id, p.id));
    await ctx.tx.update(sessoes).set({ encerradaEm: new Date() }).where(and(eq(sessoes.usuarioId, p.id), isNull(sessoes.encerradaEm)));
    await anotarNaFabrica(ctx.tx, ctx.pessoa, p.empresaId, "Usuário", { id: p.id, nome: p.nome }, "Alterou", [["Senha", null, "Redefinida pela plataforma"]]);
    await anotarAcao(ctx.tx, ctx.pessoa, "Redefiniu senha", `${p.nome} (${p.usuario})`, p.empresaId);
    return { usuario: p.usuario, senhaProvisoria: senha };
  }),

  desconectarPessoa: doMaster.input(z.object({ usuarioId: id })).mutation(async ({ ctx, input }) => {
    const p = await pessoaDeFabrica(ctx.tx, input.usuarioId);
    const fechadas = await ctx.tx
      .update(sessoes)
      .set({ encerradaEm: new Date() })
      .where(and(eq(sessoes.usuarioId, p.id), isNull(sessoes.encerradaEm)))
      .returning({ id: sessoes.id });
    await anotarAcao(ctx.tx, ctx.pessoa, "Desconectou aparelhos", `${p.nome}: ${fechadas.length}`, p.empresaId);
    return { aparelhos: fechadas.length };
  }),

  desconectarFabrica: doMaster.input(z.object({ fabricaId: id })).mutation(async ({ ctx, input }) => {
    const fechadas = await ctx.tx
      .update(sessoes)
      .set({ encerradaEm: new Date() })
      .where(and(isNull(sessoes.encerradaEm), sql`${sessoes.usuarioId} in (select id from usuarios where empresa_id = ${input.fabricaId})`))
      .returning({ id: sessoes.id });
    await anotarAcao(ctx.tx, ctx.pessoa, "Desconectou a fábrica toda", `${fechadas.length} aparelho(s)`, input.fabricaId);
    return { aparelhos: fechadas.length };
  }),

  ativarPessoa: doMaster.input(z.object({ usuarioId: id, ativo: z.boolean() })).mutation(async ({ ctx, input }) => {
    const p = await pessoaDeFabrica(ctx.tx, input.usuarioId);
    await ctx.tx.update(usuarios).set({ ativo: input.ativo, atualizadoEm: new Date() }).where(eq(usuarios.id, p.id));
    if (!input.ativo) await ctx.tx.update(sessoes).set({ encerradaEm: new Date() }).where(and(eq(sessoes.usuarioId, p.id), isNull(sessoes.encerradaEm)));
    await anotarNaFabrica(ctx.tx, ctx.pessoa, p.empresaId, "Usuário", { id: p.id, nome: p.nome }, "Alterou", [
      ["Situação", p.ativo ? "Ativo" : "Inativo", input.ativo ? "Ativo" : "Inativo"],
    ]);
    await anotarAcao(ctx.tx, ctx.pessoa, input.ativo ? "Reativou usuário" : "Desativou usuário", `${p.nome} (${p.usuario})`, p.empresaId);
    return { ok: true };
  }),

  /** "Ver o sistema como" a pessoa: só leitura, vence em 1 h, registrado na plataforma e na fábrica. */
  verComo: doMaster.input(z.object({ usuarioId: id })).mutation(async ({ ctx, input }) => {
    const p = await pessoaDeFabrica(ctx.tx, input.usuarioId);
    const ate = new Date(Date.now() + VER_COMO_MINUTOS * 60_000);
    await ctx.tx.update(sessoes).set({ verComoUsuarioId: p.id, verComoAte: ate, empresaId: p.empresaId }).where(eq(sessoes.id, ctx.pessoa.sessaoId));
    await anotarNaFabrica(ctx.tx, ctx.pessoa, p.empresaId, "Acesso da plataforma", { id: p.id, nome: p.nome }, "Entrou", [["Ver como", null, "Só leitura, 1 hora"]]);
    await anotarAcao(ctx.tx, ctx.pessoa, "Ver como", `${p.nome} (${p.usuario})`, p.empresaId);
    return { ate };
  }),
});
