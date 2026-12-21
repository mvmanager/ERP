import { TRPCError } from "@trpc/server";
import { and, asc, eq } from "drizzle-orm";
import { unidades, usuarioUnidades, usuarios } from "./banco/esquema";
import { definirUnidades, type Tx } from "./banco/conexao";
import type { Pessoa } from "./sessao";

/**
 * Unidades (matriz e filiais) — decisão do usuário, 21/12/2026:
 * - o Master cadastra as unidades na ficha da fábrica;
 * - o administrador da fábrica decide, em cada usuário, quais unidades ele vê (todas ou uma a uma);
 * - cadastros são da fábrica inteira; o movimento terá `unidade_id` e a terceira tranca do banco.
 */

export type UnidadeResumo = { id: number; nome: string; matriz: boolean };

type QuemVe = Pick<Pessoa, "id" | "papel"> & { empresaId: number };

/** As unidades ativas que a pessoa vê (administrador e Master: todas). `todas` = vê inclusive as futuras. */
export async function unidadesDe(tx: Tx, pessoa: QuemVe): Promise<{ todas: boolean; lista: UnidadeResumo[] }> {
  const ativas = await tx
    .select({ id: unidades.id, nome: unidades.nome, matriz: unidades.matriz })
    .from(unidades)
    .where(and(eq(unidades.empresaId, pessoa.empresaId), eq(unidades.ativa, true)))
    .orderBy(asc(unidades.id));
  if (pessoa.papel === "admin" || pessoa.papel === "master") return { todas: true, lista: ordenar(ativas) };
  const [eu] = await tx.select({ todas: usuarios.todasUnidades }).from(usuarios).where(eq(usuarios.id, pessoa.id));
  if (!eu || eu.todas) return { todas: true, lista: ordenar(ativas) };
  const minhas = new Set(
    (await tx.select({ id: usuarioUnidades.unidadeId }).from(usuarioUnidades).where(eq(usuarioUnidades.usuarioId, pessoa.id))).map(
      l => l.id,
    ),
  );
  return { todas: false, lista: ordenar(ativas.filter(u => minhas.has(u.id))) };
}

const ordenar = (l: UnidadeResumo[]) => [...l].sort((a, b) => Number(b.matriz) - Number(a.matriz) || a.nome.localeCompare(b.nome, "pt-BR"));

/**
 * Liga a terceira tranca para esta transação: só a unidade escolhida no seletor (se a pessoa a vê),
 * senão todas as que ela vê. Devolve o que valeu, para a tela.
 */
export async function trancarNasUnidades(tx: Tx, pessoa: QuemVe & { unidadeAtual: number | null }) {
  const vistas = await unidadesDe(tx, pessoa);
  const escolhida = pessoa.unidadeAtual !== null && vistas.lista.some(u => u.id === pessoa.unidadeAtual) ? pessoa.unidadeAtual : null;
  if (escolhida !== null) await definirUnidades(tx, [escolhida]);
  else if (vistas.todas) await definirUnidades(tx, "*");
  else await definirUnidades(tx, vistas.lista.map(u => u.id));
  return { ...vistas, atual: escolhida };
}

/** A pessoa só pode escolher/usar uma unidade que ela vê. */
export async function exigirUnidade(tx: Tx, pessoa: QuemVe, unidadeId: number) {
  const { lista } = await unidadesDe(tx, pessoa);
  if (!lista.some(u => u.id === unidadeId)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Você não tem acesso a esta unidade." });
  }
}
