import { historico } from "./banco/esquema";
import type { Tx } from "./banco/conexao";

export type Mudanca = [campo: string, antes: string | null, depois: string | null];

/**
 * Histórico de cada cadastro (regra do ERP): toda tela que cria ou altera um cadastro chama isto,
 * dentro da mesma transação da gravação — se a gravação desfaz, o histórico desfaz junto.
 */
export async function registrar(
  tx: Tx,
  quem: { empresaId: number; usuarioId: number; usuarioNome: string },
  tipo: string,
  registro: { id: string | number; nome?: string | null },
  acao: "Criou" | "Alterou" | "Excluiu" | "Entrou",
  mudancas: Mudanca[] = [],
  onde?: string,
) {
  await tx.insert(historico).values({
    empresaId: quem.empresaId,
    usuarioId: quem.usuarioId,
    usuarioNome: quem.usuarioNome,
    tipo,
    registroId: String(registro.id),
    registroNome: registro.nome ?? null,
    acao,
    mudancas: mudancas.map(([c, a, d]) => [c, a === null ? null : String(a), d === null ? null : String(d)]),
    onde: onde ?? null,
  });
}

/** Compara antes e depois e devolve só os campos que mudaram (para o histórico). */
export function oQueMudou<T extends Record<string, unknown>>(
  antes: T,
  depois: Partial<T>,
  rotulos: Partial<Record<keyof T, string>>,
): Mudanca[] {
  const lista: Mudanca[] = [];
  for (const chave of Object.keys(depois) as (keyof T)[]) {
    if (!(chave in rotulos)) continue;
    const a = antes[chave] ?? null;
    const d = depois[chave] ?? null;
    if (String(a) !== String(d)) lista.push([rotulos[chave]!, a === null ? null : String(a), d === null ? null : String(d)]);
  }
  return lista;
}
