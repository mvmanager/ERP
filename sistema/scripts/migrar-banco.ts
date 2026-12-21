/**
 * Aplica as mudanças do banco e a tranca (RLS). Roda sozinho na publicação de produção.
 * Usa DATABASE_URL_MIGRACAO (conexão direta, porta 5432) se existir; senão DATABASE_URL.
 */
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { comandosDaTranca } from "../servidor/banco/tranca";

export async function migrarBanco(endereco: string) {
  const cliente = postgres(endereco, { max: 1, prepare: false, onnotice: () => undefined });
  try {
    await migrate(drizzle(cliente), { migrationsFolder: new URL("../drizzle", import.meta.url).pathname });
    const tabelas = await cliente<{ nome: string; tem_empresa: boolean; tem_unidade: boolean }[]>`
      select t.table_name as nome,
             exists (select 1 from information_schema.columns c
                     where c.table_schema = 'public' and c.table_name = t.table_name and c.column_name = 'empresa_id') as tem_empresa,
             exists (select 1 from information_schema.columns c
                     where c.table_schema = 'public' and c.table_name = t.table_name and c.column_name = 'unidade_id') as tem_unidade
      from information_schema.tables t
      where t.table_schema = 'public' and t.table_type = 'BASE TABLE'
      order by 1`;
    const comandos = comandosDaTranca(tabelas.map(t => ({ nome: t.nome, temEmpresa: t.tem_empresa, temUnidade: t.tem_unidade })));
    await cliente.begin(async tx => {
      for (const comando of comandos) await tx.unsafe(comando);
    });
    return tabelas.length;
  } finally {
    await cliente.end({ timeout: 5 });
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const endereco = process.env.DATABASE_URL_MIGRACAO || process.env.DATABASE_URL;
  if (!endereco) {
    console.error("Sem DATABASE_URL: nada a migrar.");
    process.exit(1);
  }
  migrarBanco(endereco)
    .then(n => console.log(`Banco atualizado e trancado (${n} tabelas).`))
    .catch(erro => {
      console.error("Falha ao atualizar o banco:", erro instanceof Error ? erro.message : erro);
      process.exit(1);
    });
}
