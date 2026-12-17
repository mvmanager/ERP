import { TRPCError } from "@trpc/server";
import { and, desc, eq, isNotNull, sql } from "drizzle-orm";
import { z } from "zod";
import { assinaturas, empresas, mensalidades } from "../../banco/esquema";
import { doMaster, roteador } from "../../trpc";
import { anotarAcao, hojeISO } from "./comum";

const competencia = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Mês inválido (use AAAA-MM).");
const data = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.");

/** Vencimento do mês: o dia do contrato (1 a 28) naquele mês. */
export function vencimentoDoMes(comp: string, dia: number) {
  return `${comp}-${String(Math.min(Math.max(dia, 1), 28)).padStart(2, "0")}`;
}

/** Mensalidades: o que cada fábrica paga à plataforma. */
export const rotasDeMensalidades = roteador({
  mensalidades: doMaster.input(z.object({ competencia: competencia.optional() })).query(async ({ ctx, input }) => {
    const hoje = hojeISO();
    const filtro = input.competencia ? eq(mensalidades.competencia, input.competencia) : undefined;
    const linhas = await ctx.tx
      .select({
        id: mensalidades.id,
        fabricaId: mensalidades.fabricaId,
        fabrica: sql<string>`coalesce(${empresas.nomeFantasia}, ${empresas.nome})`,
        competencia: mensalidades.competencia,
        valor: mensalidades.valor,
        vencimento: mensalidades.vencimento,
        pagoEm: mensalidades.pagoEm,
        forma: mensalidades.forma,
        observacao: mensalidades.observacao,
      })
      .from(mensalidades)
      .innerJoin(empresas, eq(empresas.id, mensalidades.fabricaId))
      .where(filtro)
      .orderBy(desc(mensalidades.competencia), empresas.nome)
      .limit(1000);
    return linhas.map(l => ({ ...l, atrasada: !l.pagoEm && l.vencimento < hoje }));
  }),

  /** Cria as mensalidades do mês para todas as fábricas ativas com valor no contrato (não duplica). */
  gerarDoMes: doMaster.input(z.object({ competencia })).mutation(async ({ ctx, input }) => {
    const contratos = await ctx.tx
      .select({ fabricaId: assinaturas.fabricaId, valor: assinaturas.valorMensal, dia: assinaturas.diaVencimento })
      .from(assinaturas)
      .innerJoin(empresas, eq(empresas.id, assinaturas.fabricaId))
      .where(and(eq(empresas.ativa, true), isNotNull(assinaturas.valorMensal)));
    if (!contratos.length) throw new TRPCError({ code: "BAD_REQUEST", message: "Nenhuma fábrica ativa com valor de mensalidade no contrato." });
    const novas = await ctx.tx
      .insert(mensalidades)
      .values(
        contratos.map(c => ({
          fabricaId: c.fabricaId,
          competencia: input.competencia,
          valor: c.valor!,
          vencimento: vencimentoDoMes(input.competencia, c.dia ?? 10),
        })),
      )
      .onConflictDoNothing({ target: [mensalidades.fabricaId, mensalidades.competencia] })
      .returning({ id: mensalidades.id });
    await anotarAcao(ctx.tx, ctx.pessoa, "Gerou mensalidades", `${input.competencia}: ${novas.length}`, null);
    return { criadas: novas.length };
  }),

  registrarPagamento: doMaster
    .input(z.object({ id: z.number().int().positive(), pagoEm: data.nullable(), forma: z.string().trim().max(30).optional().nullable(), observacao: z.string().trim().max(300).optional().nullable() }))
    .mutation(async ({ ctx, input }) => {
      const [m] = await ctx.tx
        .update(mensalidades)
        .set({ pagoEm: input.pagoEm, forma: input.pagoEm ? input.forma || null : null, observacao: input.observacao || null })
        .where(eq(mensalidades.id, input.id))
        .returning({ fabricaId: mensalidades.fabricaId, competencia: mensalidades.competencia });
      if (!m) throw new TRPCError({ code: "NOT_FOUND", message: "Mensalidade não encontrada." });
      await anotarAcao(ctx.tx, ctx.pessoa, input.pagoEm ? "Registrou pagamento" : "Desfez pagamento", m.competencia, m.fabricaId);
      return { ok: true };
    }),
});
