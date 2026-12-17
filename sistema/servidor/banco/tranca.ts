/**
 * A segunda tranca: RLS (Row Level Security) no próprio PostgreSQL.
 *
 * O sistema entra no banco com o papel `erp_app`, que NÃO é dono das tabelas, e antes de cada pedido diz
 * de qual fábrica é a pessoa (`app.empresa`). O banco então só deixa ler e gravar linhas daquela fábrica,
 * mesmo que alguma consulta do programa esqueça o filtro. O "modo plataforma" (`app.plataforma = 'sim'`)
 * só é ligado em pontos contados: entrada (login), sessão e painel do Master.
 *
 * Roda a cada publicação, depois das mudanças do banco. Tabela nova sem `empresa_id` e fora da lista
 * da plataforma faz a publicação parar: alguém precisa decidir de quem ela é.
 */

export const PAPEL_DO_SISTEMA = "erp_app";

/**
 * Tabelas que não pertencem a uma fábrica: só abrem no modo plataforma — MESMO que tenham uma coluna
 * `empresa_id` (ex.: erros e sessões guardam a fábrica para o Master filtrar, mas a fábrica não os vê).
 */
export const TABELAS_DA_PLATAFORMA = [
  "sessoes",
  "tentativas_de_entrada",
  "erros_do_sistema",
  "assinaturas",
  "mensalidades",
  "acoes_da_plataforma",
  "comunicados",
  "ajustes_da_plataforma",
  "avisos_ao_dono",
  "versoes",
] as const;

/** Tabelas com regra própria (escritas à mão abaixo). */
const TABELAS_ESPECIAIS = ["empresas"] as const;

const EMPRESA_ATUAL = "nullif(current_setting('app.empresa', true), '')::int";
const MODO_PLATAFORMA = "coalesce(current_setting('app.plataforma', true), '') = 'sim'";

export function comandosDaTranca(tabelas: { nome: string; temEmpresa: boolean }[]): string[] {
  const semDono = tabelas.filter(
    t =>
      !t.temEmpresa &&
      !(TABELAS_DA_PLATAFORMA as readonly string[]).includes(t.nome) &&
      !(TABELAS_ESPECIAIS as readonly string[]).includes(t.nome),
  );
  if (semDono.length) {
    throw new Error(
      `Tabela sem empresa_id e fora da lista da plataforma: ${semDono.map(t => t.nome).join(", ")}. ` +
        "Toda tabela de dados precisa da fábrica dona (padrão de segurança, item 2).",
    );
  }

  const c: string[] = [
    `do $$ begin
       if not exists (select 1 from pg_roles where rolname = '${PAPEL_DO_SISTEMA}') then
         create role ${PAPEL_DO_SISTEMA} nologin nobypassrls;
       end if;
     end $$`,
    `grant ${PAPEL_DO_SISTEMA} to current_user`,
    `grant usage on schema public to ${PAPEL_DO_SISTEMA}`,
    `grant select, insert, update, delete on all tables in schema public to ${PAPEL_DO_SISTEMA}`,
    `grant usage, select on all sequences in schema public to ${PAPEL_DO_SISTEMA}`,
    // Tabela de controle das mudanças do banco: o sistema não mexe nela.
    `do $$ begin
       if exists (select 1 from information_schema.tables where table_schema = 'drizzle') then
         execute 'revoke all on all tables in schema drizzle from ${PAPEL_DO_SISTEMA}';
       end if;
     end $$`,
    // No Supabase existem papéis públicos (anon/authenticated) usados pela API automática: aqui não abrem nada.
    `do $$ declare papel text; begin
       foreach papel in array array['anon', 'authenticated'] loop
         if exists (select 1 from pg_roles where rolname = papel) then
           execute format('revoke all on all tables in schema public from %I', papel);
           execute format('revoke all on all sequences in schema public from %I', papel);
           execute format('revoke all on all functions in schema public from %I', papel);
         end if;
       end loop;
     end $$`,
  ];

  for (const { nome, temEmpresa } of tabelas) {
    c.push(`alter table public."${nome}" enable row level security`);
    c.push(`drop policy if exists tranca on public."${nome}"`);
    let regra: string;
    if (nome === "empresas") regra = `id = ${EMPRESA_ATUAL} or ${MODO_PLATAFORMA}`;
    else if ((TABELAS_DA_PLATAFORMA as readonly string[]).includes(nome)) regra = MODO_PLATAFORMA;
    else if (temEmpresa) regra = `empresa_id = ${EMPRESA_ATUAL} or ${MODO_PLATAFORMA}`;
    else regra = MODO_PLATAFORMA;
    c.push(
      `create policy tranca on public."${nome}" for all to ${PAPEL_DO_SISTEMA} using (${regra}) with check (${regra})`,
    );
  }
  return c;
}
