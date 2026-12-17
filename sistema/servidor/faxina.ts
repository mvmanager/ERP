import { and, isNotNull, lt, or } from "drizzle-orm";
import { errosDoSistema, sessoes, tentativasDeEntrada } from "./banco/esquema";
import { naPlataforma } from "./banco/conexao";
import { SESSAO_PARADA_CAI_EM_MS } from "./sessao";

const DIA = 24 * 3600_000;

/**
 * Prazos de guarda (LGPD, padrão item 6), rodado 1x por dia pelo agendador da Vercel:
 * sessões encerradas/paradas 30 dias, tentativas de entrada 12 meses, erros 90 dias.
 */
export async function faxinaDiaria(agora = Date.now()) {
  return naPlataforma(async tx => {
    const s = await tx
      .delete(sessoes)
      .where(
        or(
          and(isNotNull(sessoes.encerradaEm), lt(sessoes.encerradaEm, new Date(agora - 30 * DIA))),
          lt(sessoes.ultimoUso, new Date(agora - SESSAO_PARADA_CAI_EM_MS - 30 * DIA)),
        ),
      )
      .returning({ id: sessoes.id });
    const t = await tx.delete(tentativasDeEntrada).where(lt(tentativasDeEntrada.quando, new Date(agora - 365 * DIA))).returning({ id: tentativasDeEntrada.id });
    const e = await tx.delete(errosDoSistema).where(lt(errosDoSistema.ultimaVez, new Date(agora - 90 * DIA))).returning({ id: errosDoSistema.id });
    return { sessoes: s.length, tentativas: t.length, erros: e.length };
  });
}
