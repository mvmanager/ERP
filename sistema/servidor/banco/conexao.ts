import { sql } from "drizzle-orm";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as esquema from "./esquema";
import { PAPEL_DO_SISTEMA } from "./tranca";

export type Banco = PostgresJsDatabase<typeof esquema>;
/** A transação de um pedido: já trancada na fábrica da pessoa (ou no modo plataforma). */
export type Tx = Parameters<Parameters<Banco["transaction"]>[0]>[0];

let banco: Banco | null = null;
let cliente: ReturnType<typeof postgres> | null = null;

/**
 * Opções aprendidas no mv-everton (17/12):
 * - prepare:false → compatível com o pooler do Supabase (modo transação).
 * - max_pipeline:1 → uma consulta por vez em cada conexão (o pooler trava com consultas em fila).
 * - query_timeout:25 → banco que não responde vira erro rápido, nunca tela "Carregando…" para sempre.
 * - idle_timeout/max_lifetime → conexão parada é fechada (a Vercel congela a função).
 */
export function abrirBanco(): Banco {
  if (banco) return banco;
  const endereco = process.env.DATABASE_URL;
  if (!endereco) throw new Error("DATABASE_URL não configurada.");
  cliente = postgres(endereco, {
    prepare: false,
    max: Number(process.env.DB_MAX_CONEXOES || 8),
    max_pipeline: 1,
    query_timeout: 25,
    idle_timeout: 20,
    connect_timeout: 10,
    max_lifetime: 60 * 30,
    onnotice: () => undefined,
  } as Parameters<typeof postgres>[1]);
  banco = drizzle(cliente, { schema: esquema });
  return banco;
}

/** Descarta as conexões guardadas (função da Vercel que ficou parada, ou fim dos testes). */
export async function fecharBanco() {
  const velho = cliente;
  cliente = null;
  banco = null;
  if (velho) await velho.end({ timeout: 0 }).catch(() => undefined);
}

/**
 * Todo acesso ao banco passa por aqui: uma transação (tudo ou nada) com o papel sem privilégios e a fábrica
 * da pessoa. Se `empresaId` for nulo e não for modo plataforma, o banco não mostra nenhuma linha de fábrica.
 */
export async function naEmpresa<T>(empresaId: number | null, trabalho: (tx: Tx) => Promise<T>): Promise<T> {
  return abrirBanco().transaction(async tx => {
    await tx.execute(sql.raw(`set local role ${PAPEL_DO_SISTEMA}`));
    await tx.execute(sql`select set_config('app.empresa', ${empresaId === null ? "" : String(empresaId)}, true)`);
    await tx.execute(sql`select set_config('app.plataforma', '', true)`);
    await tx.execute(sql`select set_config('app.unidades', '', true)`);
    return trabalho(tx);
  });
}

/**
 * Diz ao banco quais unidades (matriz/filiais) a pessoa vê nesta transação: "*" = todas da fábrica, ou a lista.
 * Sem chamar, nenhuma linha de movimento por unidade aparece (terceira tranca, tranca.ts).
 */
export async function definirUnidades(tx: Tx, quais: "*" | number[]) {
  const valor = quais === "*" ? "*" : quais.filter(n => Number.isInteger(n)).join(",");
  await tx.execute(sql`select set_config('app.unidades', ${valor}, true)`);
}

/**
 * Modo plataforma: enxerga todas as fábricas. Só para entrada (login), sessão e painel do Master;
 * cada uso é contado no teste `testes/modoPlataforma.test.ts`.
 */
export async function naPlataforma<T>(trabalho: (tx: Tx) => Promise<T>): Promise<T> {
  return abrirBanco().transaction(async tx => {
    await tx.execute(sql.raw(`set local role ${PAPEL_DO_SISTEMA}`));
    await tx.execute(sql`select set_config('app.empresa', '', true)`);
    await tx.execute(sql`select set_config('app.plataforma', 'sim', true)`);
    return trabalho(tx);
  });
}
