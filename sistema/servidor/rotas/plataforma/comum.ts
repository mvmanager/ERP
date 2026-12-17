import type { Tx } from "../../banco/conexao";
import { acoesDaPlataforma } from "../../banco/esquema";
import { registrar } from "../../historico";
import type { Pessoa } from "../../sessao";

/** Anota o que o Master fez (aparece em Segurança › Seus acessos e no Registro de ações). */
export async function anotarAcao(tx: Tx, pessoa: Pessoa, acao: string, detalhe: string | null, fabricaId: number | null) {
  await tx.insert(acoesDaPlataforma).values({
    usuarioId: pessoa.id,
    usuarioNome: pessoa.nome,
    acao,
    detalhe: detalhe?.slice(0, 500) ?? null,
    fabricaId,
  });
}

/** O que o Master faz dentro de uma fábrica também fica no histórico DA fábrica (ela pode ver). */
export async function anotarNaFabrica(
  tx: Tx,
  pessoa: Pessoa,
  fabricaId: number,
  tipo: string,
  registro: { id: string | number; nome?: string | null },
  acao: "Criou" | "Alterou" | "Excluiu" | "Entrou",
  mudancas: [string, string | null, string | null][] = [],
) {
  await registrar(tx, { empresaId: fabricaId, usuarioId: pessoa.id, usuarioNome: `${pessoa.nome} (plataforma)` }, tipo, registro, acao, mudancas, "Centro de controle");
}

export const somenteNumeros = (s: string) => s.replace(/\D/g, "");
export const hojeISO = (d = new Date()) => d.toISOString().slice(0, 10);
export const DIA_MS = 24 * 3600_000;
