import { TRPCError } from "@trpc/server";
import { and, asc, desc, eq, gte, isNull, lte, or, sql } from "drizzle-orm";
import { z } from "zod";
import { chamados, comunicados, empresas, mensagensDeChamado } from "../../banco/esquema";
import { doMaster, roteador } from "../../trpc";
import { anotarAcao } from "./comum";

const id = z.number().int().positive();

/** Chamados das fábricas (o Master responde) e comunicados da plataforma. */
export const rotasDeAtendimento = roteador({
  chamados: doMaster.input(z.object({ situacao: z.enum(["abertos", "resolvidos", "todos"]).default("abertos") })).query(async ({ ctx, input }) => {
    const filtro =
      input.situacao === "abertos" ? sql`${chamados.situacao} <> 'resolvido'` : input.situacao === "resolvidos" ? eq(chamados.situacao, "resolvido") : undefined;
    return ctx.tx
      .select({
        id: chamados.id,
        numero: chamados.numero,
        fabrica: sql<string>`coalesce(${empresas.nomeFantasia}, ${empresas.nome})`,
        titulo: chamados.titulo,
        tipo: chamados.tipo,
        prioridade: chamados.prioridade,
        situacao: chamados.situacao,
        abertoPor: chamados.abertoPorNome,
        criadoEm: chamados.criadoEm,
        atualizadoEm: chamados.atualizadoEm,
        mensagens: sql<number>`(select count(*)::int from mensagens_de_chamado m where m.chamado_id = ${chamados}.id)`,
      })
      .from(chamados)
      .innerJoin(empresas, eq(empresas.id, chamados.empresaId))
      .where(filtro)
      .orderBy(sql`case ${chamados.prioridade} when 'urgente' then 0 when 'alta' then 1 else 2 end`, desc(chamados.atualizadoEm))
      .limit(300);
  }),

  chamado: doMaster.input(z.object({ id })).query(async ({ ctx, input }) => {
    const [c] = await ctx.tx
      .select({ chamado: chamados, fabrica: sql<string>`coalesce(${empresas.nomeFantasia}, ${empresas.nome})` })
      .from(chamados)
      .innerJoin(empresas, eq(empresas.id, chamados.empresaId))
      .where(eq(chamados.id, input.id));
    if (!c) throw new TRPCError({ code: "NOT_FOUND", message: "Chamado não encontrado." });
    const mensagens = await ctx.tx.select().from(mensagensDeChamado).where(eq(mensagensDeChamado.chamadoId, input.id)).orderBy(asc(mensagensDeChamado.quando));
    return { ...c.chamado, fabrica: c.fabrica, mensagens };
  }),

  responderChamado: doMaster
    .input(z.object({ id, texto: z.string().trim().min(1, "Escreva a resposta.").max(4000, "Resposta longa demais."), resolver: z.boolean().default(false) }))
    .mutation(async ({ ctx, input }) => {
      const [c] = await ctx.tx.select().from(chamados).where(eq(chamados.id, input.id));
      if (!c) throw new TRPCError({ code: "NOT_FOUND", message: "Chamado não encontrado." });
      await ctx.tx.insert(mensagensDeChamado).values({
        empresaId: c.empresaId,
        chamadoId: c.id,
        autorNome: "Suporte da plataforma",
        daPlataforma: true,
        texto: input.texto,
      });
      await ctx.tx
        .update(chamados)
        .set({ situacao: input.resolver ? "resolvido" : "em_andamento", atualizadoEm: new Date() })
        .where(eq(chamados.id, c.id));
      await anotarAcao(ctx.tx, ctx.pessoa, input.resolver ? "Resolveu chamado" : "Respondeu chamado", `#${c.numero} ${c.titulo}`, c.empresaId);
      return { ok: true };
    }),

  mudarSituacaoDoChamado: doMaster.input(z.object({ id, situacao: z.enum(["aberto", "em_andamento", "resolvido"]) })).mutation(async ({ ctx, input }) => {
    const [c] = await ctx.tx.update(chamados).set({ situacao: input.situacao, atualizadoEm: new Date() }).where(eq(chamados.id, input.id)).returning();
    if (!c) throw new TRPCError({ code: "NOT_FOUND", message: "Chamado não encontrado." });
    await anotarAcao(ctx.tx, ctx.pessoa, "Mudou situação do chamado", `#${c.numero} → ${input.situacao}`, c.empresaId);
    return { ok: true };
  }),

  comunicados: doMaster.query(async ({ ctx }) => {
    const agora = new Date();
    const lista = await ctx.tx
      .select({
        id: comunicados.id,
        titulo: comunicados.titulo,
        texto: comunicados.texto,
        tipo: comunicados.tipo,
        fabricaId: comunicados.fabricaId,
        fabrica: sql<string | null>`(select coalesce(e.nome_fantasia, e.nome) from empresas e where e.id = ${comunicados.fabricaId})`,
        inicio: comunicados.inicio,
        fim: comunicados.fim,
        criadoPor: comunicados.criadoPor,
        lidos: sql<number>`(select count(*)::int from comunicados_lidos l where l.comunicado_id = ${comunicados}.id)`,
      })
      .from(comunicados)
      .orderBy(desc(comunicados.criadoEm))
      .limit(200);
    return lista.map(c => ({ ...c, ativo: c.inicio <= agora && (!c.fim || c.fim >= agora) }));
  }),

  criarComunicado: doMaster
    .input(
      z.object({
        titulo: z.string().trim().min(2, "Digite o título.").max(120, "Título longo demais."),
        texto: z.string().trim().min(2, "Escreva o comunicado.").max(2000, "Texto longo demais."),
        tipo: z.enum(["info", "aviso", "urgente"]),
        fabricaId: id.nullable(),
        fim: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.").nullable(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      if (input.fabricaId) {
        const [f] = await ctx.tx.select({ id: empresas.id }).from(empresas).where(eq(empresas.id, input.fabricaId));
        if (!f) throw new TRPCError({ code: "NOT_FOUND", message: "Fábrica não encontrada." });
      }
      await ctx.tx.insert(comunicados).values({
        titulo: input.titulo,
        texto: input.texto,
        tipo: input.tipo,
        fabricaId: input.fabricaId,
        fim: input.fim ? new Date(input.fim + "T23:59:59") : null,
        criadoPor: ctx.pessoa.nome,
      });
      await anotarAcao(ctx.tx, ctx.pessoa, "Publicou comunicado", input.titulo, input.fabricaId);
      return { ok: true };
    }),

  encerrarComunicado: doMaster.input(z.object({ id })).mutation(async ({ ctx, input }) => {
    await ctx.tx.update(comunicados).set({ fim: new Date() }).where(eq(comunicados.id, input.id));
    await anotarAcao(ctx.tx, ctx.pessoa, "Encerrou comunicado", String(input.id), null);
    return { ok: true };
  }),
});

/** Comunicados que valem agora para uma fábrica (usado pela tela das fábricas). */
export function filtroDeComunicadosAtivos(fabricaId: number) {
  const agora = new Date();
  return and(
    or(isNull(comunicados.fabricaId), eq(comunicados.fabricaId, fabricaId)),
    lte(comunicados.inicio, agora),
    or(isNull(comunicados.fim), gte(comunicados.fim, agora)),
  );
}
