import postgres from "postgres";
import { migrarBanco } from "../scripts/migrar-banco";
import { fecharBanco } from "../servidor/banco/conexao";

/**
 * Banco de teste: SÓ aceita banco local. Endereço do Supabase (ou qualquer outro) é recusado antes de
 * qualquer comando — estes testes apagam tudo (padrão, item 11).
 */
export function enderecoDeTesteSeguro(): string | null {
  const endereco = process.env.TEST_DATABASE_URL;
  if (!endereco) return null;
  const host = new URL(endereco).hostname;
  if (!["localhost", "127.0.0.1", "::1", "postgres"].includes(host)) {
    throw new Error(`TEST_DATABASE_URL precisa ser um banco local (recebido: ${host}).`);
  }
  return endereco;
}

export const temBancoDeTeste = () => Boolean(process.env.TEST_DATABASE_URL);

/** Zera o banco de teste e aplica todas as mudanças + a tranca, igual à publicação. */
export async function prepararBancoDeTeste() {
  const endereco = enderecoDeTesteSeguro();
  if (!endereco) throw new Error("Sem TEST_DATABASE_URL.");
  await fecharBanco();
  const c = postgres(endereco, { max: 1, onnotice: () => undefined });
  await c.unsafe("drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public;");
  await c.end();
  await migrarBanco(endereco);
  process.env.DATABASE_URL = endereco;
}
