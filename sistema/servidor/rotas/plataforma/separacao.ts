import { sql } from "drizzle-orm";
import type { Tx } from "../../banco/conexao";
import { PAPEL_DO_SISTEMA, TABELAS_DA_PLATAFORMA } from "../../banco/tranca";
import { doMaster, roteador } from "../../trpc";

export type Conferencia = { item: string; ok: boolean; detalhe: string };

const linhas = async <T>(tx: Tx, consulta: ReturnType<typeof sql>) => (await tx.execute(consulta)) as unknown as T[];

/**
 * Conferência da separação entre assinantes, feita ao vivo no banco de verdade:
 * se alguma linha der vermelho, alguém mexeu na tranca ou um dado ficou ligado à fábrica errada.
 */
export async function conferirSeparacao(tx: Tx) {
  const itens: Conferencia[] = [];
  const add = (item: string, ok: boolean, detalhe: string) => itens.push({ item, ok, detalhe });

  const tabelas = await linhas<{ nome: string; rls: boolean; regra: string | null; tem_empresa: boolean }>(
    tx,
    sql`select c.relname as nome, c.relrowsecurity as rls,
          (select string_agg(pg_get_expr(p.polqual, p.polrelid), ' ') from pg_policy p where p.polrelid = c.oid) as regra,
          exists (select 1 from information_schema.columns k where k.table_schema = 'public' and k.table_name = c.relname and k.column_name = 'empresa_id') as tem_empresa
        from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind = 'r' order by 1`,
  );
  const semTranca = tabelas.filter(t => !t.rls || !t.regra);
  add("Toda tabela tem a tranca do banco ligada", !semTranca.length, semTranca.length ? `Sem tranca: ${semTranca.map(t => t.nome).join(", ")}` : `${tabelas.length} tabelas trancadas`);

  const plataforma = tabelas.filter(t => (TABELAS_DA_PLATAFORMA as readonly string[]).includes(t.nome));
  const plataformaAberta = plataforma.filter(t => (t.regra ?? "").includes("app.empresa"));
  add("Tabelas da plataforma não abrem para nenhuma fábrica", !plataformaAberta.length, plataformaAberta.length ? `Abertas: ${plataformaAberta.map(t => t.nome).join(", ")}` : `${plataforma.length} tabelas só da plataforma (contrato, mensalidades, sessões, erros…)`);

  const daFabrica = tabelas.filter(t => t.tem_empresa && !(TABELAS_DA_PLATAFORMA as readonly string[]).includes(t.nome));
  const semFiltro = daFabrica.filter(t => !(t.regra ?? "").includes("empresa_id = "));
  add("Tabelas das fábricas filtram pela fábrica", !semFiltro.length, semFiltro.length ? `Sem filtro: ${semFiltro.map(t => t.nome).join(", ")}` : `${daFabrica.length} tabelas com dados das fábricas`);

  const [papel] = await linhas<{ superusuario: boolean; ignora: boolean }>(tx, sql.raw(`select rolsuper as superusuario, rolbypassrls as ignora from pg_roles where rolname = '${PAPEL_DO_SISTEMA}'`));
  add("O sistema entra no banco sem poderes especiais", !!papel && !papel.superusuario && !papel.ignora, papel ? "Papel do sistema não é administrador e não passa por cima da tranca" : "Papel do sistema não encontrado");

  const publicos = await linhas<{ papel: string; tabelas: number }>(
    tx,
    sql`select r.rolname as papel, count(*)::int as tabelas from pg_roles r cross join pg_class c join pg_namespace n on n.oid = c.relnamespace
        where r.rolname in ('anon', 'authenticated') and n.nspname = 'public' and c.relkind = 'r' and has_table_privilege(r.oid, c.oid, 'SELECT') group by 1`,
  );
  add("Acesso público do Supabase fechado", !publicos.length, publicos.length ? publicos.map(p => `${p.papel} lê ${p.tabelas} tabela(s)`).join("; ") : "Nenhum papel público lê as tabelas");

  const [cruzados] = await linhas<{ mensagens: number; lidos: number; historico: number; semFabrica: number }>(
    tx,
    sql`select
      (select count(*)::int from mensagens_de_chamado m join chamados c on c.id = m.chamado_id where c.empresa_id <> m.empresa_id) as mensagens,
      (select count(*)::int from comunicados_lidos l join usuarios u on u.id = l.usuario_id where u.empresa_id is distinct from l.empresa_id) as lidos,
      (select count(*)::int from historico h join usuarios u on u.id = h.usuario_id where u.empresa_id is not null and u.empresa_id <> h.empresa_id) as historico,
      (select count(*)::int from usuarios where empresa_id is null and papel <> 'master') as "semFabrica"`,
  );
  const totalCruzado = cruzados.mensagens + cruzados.lidos + cruzados.historico;
  add("Nenhum dado ligado à fábrica errada", totalCruzado === 0, totalCruzado ? `Mensagens ${cruzados.mensagens}, leituras ${cruzados.lidos}, histórico ${cruzados.historico}` : "Chamados, mensagens, leituras e histórico conferidos");
  add("Toda pessoa pertence a uma fábrica (menos você)", cruzados.semFabrica === 0, cruzados.semFabrica ? `${cruzados.semFabrica} usuário(s) sem fábrica` : "Nenhum usuário solto");

  const porFabrica = await linhas<{ fabrica: string; usuarios: number; historico: number; chamados: number }>(
    tx,
    sql`select coalesce(e.nome_fantasia, e.nome) as fabrica,
          (select count(*)::int from usuarios u where u.empresa_id = e.id) as usuarios,
          (select count(*)::int from historico h where h.empresa_id = e.id) as historico,
          (select count(*)::int from chamados c where c.empresa_id = e.id) as chamados
        from empresas e order by 1`,
  );
  return { itens, tudoCerto: itens.every(i => i.ok), porFabrica, conferidoEm: new Date() };
}

export const rotasDeSeparacao = roteador({
  conferenciaDeSeparacao: doMaster.query(({ ctx }) => conferirSeparacao(ctx.tx)),
});
