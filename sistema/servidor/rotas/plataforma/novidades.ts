import { desc, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { avisosAoDono, empresas, mensalidades, versoes } from "../../banco/esquema";
import { emailConfigurado } from "../../avisos";
import { doMaster, roteador } from "../../trpc";
import { anotarAcao } from "./comum";

/** Avisos ao dono, receita mês a mês e versões publicadas. */
export const rotasDeNovidades = roteador({
  avisos: doMaster.query(async ({ ctx }) => {
    const lista = await ctx.tx
      .select({
        id: avisosAoDono.id,
        tipo: avisosAoDono.tipo,
        titulo: avisosAoDono.titulo,
        texto: avisosAoDono.texto,
        link: avisosAoDono.link,
        criadoEm: avisosAoDono.criadoEm,
        enviadoEm: avisosAoDono.enviadoEm,
        lidoEm: avisosAoDono.lidoEm,
        fabrica: sql<string | null>`(select coalesce(e.nome_fantasia, e.nome) from empresas e where e.id = ${avisosAoDono.fabricaId})`,
      })
      .from(avisosAoDono)
      .orderBy(desc(avisosAoDono.criadoEm))
      .limit(100);
    const destino = process.env.AVISOS_EMAIL ?? "";
    // O endereço aparece só pela metade na tela (ex.: jo***@gmail.com).
    const mascarado = destino ? destino.replace(/^(.{2}).*(@.*)$/, "$1***$2") : null;
    return { lista, email: { configurado: emailConfigurado(), destino: mascarado } };
  }),

  marcarAvisosLidos: doMaster.mutation(async ({ ctx }) => {
    await ctx.tx.update(avisosAoDono).set({ lidoEm: new Date() }).where(isNull(avisosAoDono.lidoEm));
    return { ok: true };
  }),

  /** Receita dos últimos 12 meses: previsto (mensalidades lançadas) e recebido (pagas). */
  receitaPorMes: doMaster.query(async ({ ctx }) => {
    const meses: string[] = [];
    const d = new Date();
    for (let i = 11; i >= 0; i--) {
      const m = new Date(d.getFullYear(), d.getMonth() - i, 1);
      meses.push(`${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}`);
    }
    const linhas = await ctx.tx
      .select({
        competencia: mensalidades.competencia,
        previsto: sql<string>`sum(${mensalidades.valor})::text`,
        recebido: sql<string>`coalesce(sum(${mensalidades.valor}) filter (where ${mensalidades.pagoEm} is not null), 0)::text`,
        fabricas: sql<number>`count(distinct ${mensalidades.fabricaId})::int`,
      })
      .from(mensalidades)
      .innerJoin(empresas, eq(empresas.id, mensalidades.fabricaId))
      .where(sql`${mensalidades.competencia} >= ${meses[0]}`)
      .groupBy(mensalidades.competencia);
    const porMes = new Map(linhas.map(l => [l.competencia, l]));
    return meses.map(m => ({
      competencia: m,
      previsto: Number(porMes.get(m)?.previsto ?? 0),
      recebido: Number(porMes.get(m)?.recebido ?? 0),
      fabricas: porMes.get(m)?.fabricas ?? 0,
    }));
  }),

  versoes: doMaster.query(async ({ ctx }) => ctx.tx.select().from(versoes).orderBy(desc(versoes.publicadaEm)).limit(100)),

  /** "O que mudou" em linguagem de negócio, escrito pelo dono para cada versão. */
  anotarVersao: doMaster
    .input(z.object({ id: z.number().int().positive(), notas: z.string().trim().max(2000, "Texto longo demais.") }))
    .mutation(async ({ ctx, input }) => {
      const [v] = await ctx.tx.update(versoes).set({ notas: input.notas || null }).where(eq(versoes.id, input.id)).returning({ versao: versoes.versao });
      if (v) await anotarAcao(ctx.tx, ctx.pessoa, "Anotou versão", v.versao, null);
      return { ok: true };
    }),
});
