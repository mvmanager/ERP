import { and, eq, gte, sql } from "drizzle-orm";
import { errosDoSistema } from "./banco/esquema";
import { naPlataforma } from "./banco/conexao";

/** Teto: no máximo 60 anotações novas por minuto (um robô não enche o banco). */
const TETO_POR_MINUTO = 60;

/**
 * Anota um erro inesperado ou um acesso negado para "Erros recentes" do Master.
 * Iguais (mesmo tipo, lugar e resumo, ainda não resolvidos, nas últimas 24 h) só somam na contagem.
 * Nunca guarda o que foi digitado: só onde e o tipo de erro. Se a anotação falhar, o pedido segue.
 */
export async function anotarErro(
  tipo: "erro" | "acesso_negado" | "tela",
  onde: string,
  resumo: string,
  usuarioId: number | null,
  empresaId: number | null,
) {
  try {
    await naPlataforma(async tx => {
      const umDiaAtras = new Date(Date.now() - 24 * 3600_000);
      const [igual] = await tx
        .select({ id: errosDoSistema.id })
        .from(errosDoSistema)
        .where(
          and(
            eq(errosDoSistema.tipo, tipo),
            eq(errosDoSistema.onde, onde.slice(0, 120)),
            eq(errosDoSistema.resumo, resumo.slice(0, 2000)),
            eq(errosDoSistema.resolvido, false),
            gte(errosDoSistema.ultimaVez, umDiaAtras),
          ),
        )
        .limit(1);
      if (igual) {
        await tx
          .update(errosDoSistema)
          .set({ quantidade: sql`${errosDoSistema.quantidade} + 1`, ultimaVez: new Date(), usuarioId, empresaId })
          .where(eq(errosDoSistema.id, igual.id));
        return;
      }
      const [{ n }] = await tx
        .select({ n: sql<number>`count(*)::int` })
        .from(errosDoSistema)
        .where(gte(errosDoSistema.primeiraVez, new Date(Date.now() - 60_000)));
      if (n >= TETO_POR_MINUTO) return;
      await tx.insert(errosDoSistema).values({
        tipo,
        onde: onde.slice(0, 120),
        resumo: resumo.slice(0, 2000),
        usuarioId,
        empresaId,
      });
    });
  } catch (erro) {
    console.error("[erros do sistema] não foi possível anotar:", erro instanceof Error ? erro.message : erro);
  }
}
