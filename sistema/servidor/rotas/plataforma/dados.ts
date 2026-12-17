import { TRPCError } from "@trpc/server";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { assinaturas, chamados, comunicados, comunicadosLidos, empresas, historico, mensagensDeChamado, sessoes, usuarios } from "../../banco/esquema";
import { doMaster, roteador } from "../../trpc";
import { anotarAcao } from "./comum";

const id = z.number().int().positive();

/**
 * LGPD (padrão de segurança, item 6): a fábrica é dona dos dados que cadastra; a plataforma entrega uma cópia
 * completa quando pedida e apaga tudo no fim do contrato. Senhas nunca saem (nem embaralhadas).
 */
export const rotasDeDados = roteador({
  baixarDados: doMaster.input(z.object({ fabricaId: id })).mutation(async ({ ctx, input }) => {
    const [fabrica] = await ctx.tx.select().from(empresas).where(eq(empresas.id, input.fabricaId));
    if (!fabrica) throw new TRPCError({ code: "NOT_FOUND", message: "Fábrica não encontrada." });
    const copia = {
      geradoEm: new Date().toISOString(),
      fabrica,
      usuarios: await ctx.tx
        .select({ id: usuarios.id, usuario: usuarios.usuario, nome: usuarios.nome, email: usuarios.email, papel: usuarios.papel, ativo: usuarios.ativo, criadoEm: usuarios.criadoEm })
        .from(usuarios)
        .where(eq(usuarios.empresaId, input.fabricaId)),
      historico: await ctx.tx.select().from(historico).where(eq(historico.empresaId, input.fabricaId)),
      chamados: await ctx.tx.select().from(chamados).where(eq(chamados.empresaId, input.fabricaId)),
      mensagensDeChamado: await ctx.tx.select().from(mensagensDeChamado).where(eq(mensagensDeChamado.empresaId, input.fabricaId)),
    };
    await anotarAcao(ctx.tx, ctx.pessoa, "Baixou os dados (LGPD)", fabrica.nome, fabrica.id);
    return copia;
  }),

  /**
   * Apaga TODOS os dados de uma fábrica que saiu: só com a fábrica desativada e digitando o nome dela.
   * Ficam só o cadastro da fábrica, o contrato e as mensalidades (obrigação da plataforma).
   */
  apagarDados: doMaster.input(z.object({ fabricaId: id, confirmacao: z.string().max(200) })).mutation(async ({ ctx, input }) => {
    const [fabrica] = await ctx.tx.select().from(empresas).where(eq(empresas.id, input.fabricaId));
    if (!fabrica) throw new TRPCError({ code: "NOT_FOUND", message: "Fábrica não encontrada." });
    if (fabrica.ativa) throw new TRPCError({ code: "BAD_REQUEST", message: "Desative a fábrica antes de apagar os dados." });
    if (input.confirmacao.trim() !== fabrica.nome) throw new TRPCError({ code: "BAD_REQUEST", message: "Digite a razão social exatamente como está para confirmar." });
    const contar = async <T>(p: Promise<T[]>) => (await p).length;
    const apagados = {
      mensagens: await contar(ctx.tx.delete(mensagensDeChamado).where(eq(mensagensDeChamado.empresaId, fabrica.id)).returning({ id: mensagensDeChamado.id })),
      chamados: await contar(ctx.tx.delete(chamados).where(eq(chamados.empresaId, fabrica.id)).returning({ id: chamados.id })),
      historico: await contar(ctx.tx.delete(historico).where(eq(historico.empresaId, fabrica.id)).returning({ id: historico.id })),
      lidos: await contar(ctx.tx.delete(comunicadosLidos).where(eq(comunicadosLidos.empresaId, fabrica.id)).returning({ id: comunicadosLidos.comunicadoId })),
      comunicados: await contar(ctx.tx.delete(comunicados).where(eq(comunicados.fabricaId, fabrica.id)).returning({ id: comunicados.id })),
      sessoes: await contar(
        ctx.tx.delete(sessoes).where(sql`${sessoes.usuarioId} in (select id from usuarios where empresa_id = ${fabrica.id})`).returning({ id: sessoes.id }),
      ),
      usuarios: await contar(ctx.tx.delete(usuarios).where(eq(usuarios.empresaId, fabrica.id)).returning({ id: usuarios.id })),
    };
    await ctx.tx
      .insert(assinaturas)
      .values({ fabricaId: fabrica.id, dadosApagadosEm: new Date() })
      .onConflictDoUpdate({ target: assinaturas.fabricaId, set: { dadosApagadosEm: new Date() } });
    await anotarAcao(ctx.tx, ctx.pessoa, "Apagou todos os dados (LGPD)", `${fabrica.nome}: ${JSON.stringify(apagados)}`, fabrica.id);
    return apagados;
  }),
});
