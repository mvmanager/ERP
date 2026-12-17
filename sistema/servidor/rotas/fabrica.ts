import { desc, eq } from "drizzle-orm";
import { historico } from "../banco/esquema";
import { adminDaFabrica, roteador } from "../trpc";

/** Coisas da fábrica em que a pessoa está. Toda consulta aqui já vem trancada na fábrica pelo banco. */
export const rotasDaFabrica = roteador({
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
});
