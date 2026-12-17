import { and, eq, gt, sql } from "drizzle-orm";
import { tentativasDeEntrada } from "./banco/esquema";
import type { Tx } from "./banco/conexao";

/**
 * Trava de tentativas guardada no banco (na Vercel cada pedido pode cair num servidor diferente,
 * então guardar na memória não trava nada). Conta as erradas desde o último acerto, nos últimos 15 min.
 */
export const JANELA_MS = 15 * 60_000;
export const ERRADAS_ATE_TRAVAR = 5;
export const ERRADAS_POR_IP_ATE_TRAVAR = 30;

/** Espera crescente: 5 erradas → 1 min, 6 → 2, 7 → 4 … até 60 min. */
export function esperaEmMinutos(erradas: number): number {
  if (erradas < ERRADAS_ATE_TRAVAR) return 0;
  return Math.min(60, 2 ** (erradas - ERRADAS_ATE_TRAVAR));
}

export async function situacaoDaTrava(tx: Tx, usuario: string, ip: string | null) {
  const desde = new Date(Date.now() - JANELA_MS);
  const ultimas = await tx
    .select({ deuCerto: tentativasDeEntrada.deuCerto, quando: tentativasDeEntrada.quando })
    .from(tentativasDeEntrada)
    .where(and(eq(tentativasDeEntrada.usuarioDigitado, usuario), gt(tentativasDeEntrada.quando, desde)))
    .orderBy(sql`${tentativasDeEntrada.quando} desc`)
    .limit(50);
  let erradas = 0;
  for (const t of ultimas) {
    if (t.deuCerto) break;
    erradas++;
  }
  let liberaEm: Date | null = null;
  const minutos = esperaEmMinutos(erradas);
  if (minutos > 0 && ultimas[0]) {
    const fim = ultimas[0].quando.getTime() + minutos * 60_000;
    if (fim > Date.now()) liberaEm = new Date(fim);
  }
  let ipTravado = false;
  if (ip) {
    const [{ n }] = await tx
      .select({ n: sql<number>`count(*)::int` })
      .from(tentativasDeEntrada)
      .where(and(eq(tentativasDeEntrada.ip, ip), eq(tentativasDeEntrada.deuCerto, false), gt(tentativasDeEntrada.quando, desde)));
    ipTravado = n >= ERRADAS_POR_IP_ATE_TRAVAR;
  }
  return { liberaEm, ipTravado };
}

export async function anotarTentativa(tx: Tx, usuario: string, ip: string | null, deuCerto: boolean) {
  await tx.insert(tentativasDeEntrada).values({ usuarioDigitado: usuario.slice(0, 60), ip: ip?.slice(0, 64) ?? null, deuCerto });
}
