import { TRPCError } from "@trpc/server";
import { and, asc, desc, eq, notInArray, sql } from "drizzle-orm";
import { z } from "zod";
import { naPlataforma } from "../banco/conexao";
import { chamados, comunicados, comunicadosLidos, historico, mensagensDeChamado } from "../banco/esquema";
import { registrar } from "../historico";
import { adminDaFabrica, naFabrica, roteador } from "../trpc";
import { filtroDeComunicadosAtivos } from "./plataforma/atendimento";
import { rotasDeUsuarios } from "./usuariosDaFabrica";

const id = z.number().int().positive();

/** Coisas da fábrica em que a pessoa está. Toda consulta aqui já vem trancada na fábrica pelo banco. */
export const rotasDaFabrica = roteador({
  /** Suporte › Usuários e permissões. */
  usuarios: rotasDeUsuarios,

  /** Últimas alterações de cadastro (prévia do Painel de controle de Suporte). */
  historicoRecente: adminDaFabrica.query(async ({ ctx }) => {
    return ctx.tx
      .select({
        id: historico.id,
        quando: historico.quando,
        usuarioNome: historico.usuarioNome,
        tipo: historico.tipo,
        registroNome: historico.registroNome,
        acao: historico.acao,
        mudancas: historico.mudancas,
        onde: historico.onde,
      })
      .from(historico)
      // Filtro no programa E tranca no banco (as duas, sempre).
      .where(eq(historico.empresaId, ctx.pessoa.empresaId))
      .orderBy(desc(historico.quando))
      .limit(100);
  }),

  /** Comunicados da plataforma que valem agora para esta fábrica e que a pessoa ainda não fechou. */
  comunicados: naFabrica.query(async ({ ctx }) => {
    const lidos = await ctx.tx
      .select({ id: comunicadosLidos.comunicadoId })
      .from(comunicadosLidos)
      .where(and(eq(comunicadosLidos.empresaId, ctx.pessoa.empresaId), eq(comunicadosLidos.usuarioId, ctx.pessoa.id)));
    const jaLidos = lidos.map(l => l.id);
    // Comunicados são da plataforma: leitura no modo plataforma, filtrada para esta fábrica (uso contado).
    return naPlataforma(tx =>
      tx
        .select({ id: comunicados.id, titulo: comunicados.titulo, texto: comunicados.texto, tipo: comunicados.tipo })
        .from(comunicados)
        .where(and(filtroDeComunicadosAtivos(ctx.pessoa.empresaId), jaLidos.length ? notInArray(comunicados.id, jaLidos) : undefined))
        .orderBy(desc(comunicados.inicio))
        .limit(5),
    );
  }),

  fecharComunicado: naFabrica.input(z.object({ id })).mutation(async ({ ctx, input }) => {
    const [vale] = await naPlataforma(tx => tx.select({ id: comunicados.id }).from(comunicados).where(and(eq(comunicados.id, input.id), filtroDeComunicadosAtivos(ctx.pessoa.empresaId))));
    if (!vale) throw new TRPCError({ code: "NOT_FOUND", message: "Comunicado não encontrado." });
    await ctx.tx
      .insert(comunicadosLidos)
      .values({ empresaId: ctx.pessoa.empresaId, usuarioId: ctx.pessoa.id, comunicadoId: input.id })
      .onConflictDoNothing();
    return { ok: true };
  }),

  /** Suporte › Chamados: cada pessoa vê os seus; o administrador vê os da fábrica toda. */
  chamados: naFabrica.query(async ({ ctx }) => {
    const minha = eq(chamados.empresaId, ctx.pessoa.empresaId);
    const filtro = ctx.pessoa.papel === "usuario" ? and(minha, eq(chamados.abertoPor, ctx.pessoa.id)) : minha;
    return ctx.tx
      .select({
        id: chamados.id,
        numero: chamados.numero,
        titulo: chamados.titulo,
        tipo: chamados.tipo,
        prioridade: chamados.prioridade,
        situacao: chamados.situacao,
        abertoPor: chamados.abertoPorNome,
        atualizadoEm: chamados.atualizadoEm,
      })
      .from(chamados)
      .where(filtro)
      .orderBy(desc(chamados.atualizadoEm))
      .limit(300);
  }),

  chamado: naFabrica.input(z.object({ id })).query(async ({ ctx, input }) => {
    const [c] = await ctx.tx.select().from(chamados).where(and(eq(chamados.id, input.id), eq(chamados.empresaId, ctx.pessoa.empresaId)));
    if (!c || (ctx.pessoa.papel === "usuario" && c.abertoPor !== ctx.pessoa.id)) throw new TRPCError({ code: "NOT_FOUND", message: "Chamado não encontrado." });
    const mensagens = await ctx.tx
      .select()
      .from(mensagensDeChamado)
      .where(and(eq(mensagensDeChamado.chamadoId, c.id), eq(mensagensDeChamado.empresaId, ctx.pessoa.empresaId)))
      .orderBy(asc(mensagensDeChamado.quando));
    return { ...c, mensagens };
  }),

  abrirChamado: naFabrica
    .input(
      z.object({
        titulo: z.string().trim().min(3, "Diga em poucas palavras o que aconteceu.").max(120, "Título longo demais."),
        tipo: z.enum(["ajuda", "erro", "melhoria"]),
        prioridade: z.enum(["normal", "alta", "urgente"]),
        texto: z.string().trim().min(3, "Descreva o chamado.").max(4000, "Texto longo demais."),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [{ proximo }] = await ctx.tx
        .select({ proximo: sql<number>`coalesce(max(${chamados.numero}), 0)::int + 1` })
        .from(chamados)
        .where(eq(chamados.empresaId, ctx.pessoa.empresaId));
      const [c] = await ctx.tx
        .insert(chamados)
        .values({
          empresaId: ctx.pessoa.empresaId,
          numero: proximo,
          abertoPor: ctx.pessoa.id,
          abertoPorNome: ctx.pessoa.nome,
          titulo: input.titulo,
          tipo: input.tipo,
          prioridade: input.prioridade,
        })
        .returning({ id: chamados.id });
      await ctx.tx.insert(mensagensDeChamado).values({ empresaId: ctx.pessoa.empresaId, chamadoId: c.id, autorNome: ctx.pessoa.nome, texto: input.texto });
      await registrar(ctx.tx, { empresaId: ctx.pessoa.empresaId, usuarioId: ctx.pessoa.id, usuarioNome: ctx.pessoa.nome }, "Chamado", { id: c.id, nome: `#${proximo} ${input.titulo}` }, "Criou", [], "Suporte › Chamados");
      return { id: c.id, numero: proximo };
    }),

  responderChamado: naFabrica
    .input(z.object({ id, texto: z.string().trim().min(1, "Escreva a mensagem.").max(4000, "Texto longo demais.") }))
    .mutation(async ({ ctx, input }) => {
      const [c] = await ctx.tx.select().from(chamados).where(and(eq(chamados.id, input.id), eq(chamados.empresaId, ctx.pessoa.empresaId)));
      if (!c || (ctx.pessoa.papel === "usuario" && c.abertoPor !== ctx.pessoa.id)) throw new TRPCError({ code: "NOT_FOUND", message: "Chamado não encontrado." });
      await ctx.tx.insert(mensagensDeChamado).values({ empresaId: ctx.pessoa.empresaId, chamadoId: c.id, autorNome: ctx.pessoa.nome, texto: input.texto });
      await ctx.tx.update(chamados).set({ situacao: c.situacao === "resolvido" ? "aberto" : c.situacao, atualizadoEm: new Date() }).where(eq(chamados.id, c.id));
      return { ok: true };
    }),
});
