import { TRPCError } from "@trpc/server";
import { and, eq } from "drizzle-orm";
import { perfilPermissoes, perfis, usuarioExcecoes, usuarios } from "./banco/esquema";
import type { Tx } from "./banco/conexao";
import { FUNCIONALIDADES } from "../compartilhado/funcionalidades";
import { ACOES, acaoAutorizada, chaveValida, areaAutorizada, juntar, PERFIS_MODELO, regrasDoModelo, TODOS_SUBMODULOS, type Regras } from "../compartilhado/permissoes";
import type { Pessoa } from "./sessao";

/**
 * Conferência das permissões NO SERVIDOR (regra do ERP: não basta esconder o botão).
 * Administrador da fábrica e o Master dentro dela podem tudo; os outros seguem o perfil + as exceções.
 */
export type Permissoes = { tudo: boolean; regras: Regras; perfilNome: string | null };

async function regrasDoPerfil(tx: Tx, empresaId: number, perfilId: number): Promise<Regras> {
  const linhas = await tx
    .select({ chave: perfilPermissoes.chave, autoriza: perfilPermissoes.autoriza })
    .from(perfilPermissoes)
    .where(and(eq(perfilPermissoes.empresaId, empresaId), eq(perfilPermissoes.perfilId, perfilId)));
  return Object.fromEntries(linhas.filter(l => chaveValida(l.chave)).map(l => [l.chave, l.autoriza]));
}

export async function excecoesDe(tx: Tx, empresaId: number, usuarioId: number): Promise<Regras> {
  const linhas = await tx
    .select({ chave: usuarioExcecoes.chave, autoriza: usuarioExcecoes.autoriza })
    .from(usuarioExcecoes)
    .where(and(eq(usuarioExcecoes.empresaId, empresaId), eq(usuarioExcecoes.usuarioId, usuarioId)));
  return Object.fromEntries(linhas.filter(l => chaveValida(l.chave)).map(l => [l.chave, l.autoriza]));
}

export async function permissoesDe(tx: Tx, pessoa: Pick<Pessoa, "id" | "papel"> & { empresaId: number }): Promise<Permissoes> {
  if (pessoa.papel === "admin" || pessoa.papel === "master") return { tudo: true, regras: {}, perfilNome: null };
  const [u] = await tx
    .select({ perfilId: usuarios.perfilId, perfilNome: perfis.nome })
    .from(usuarios)
    .leftJoin(perfis, and(eq(perfis.id, usuarios.perfilId), eq(perfis.empresaId, usuarios.empresaId)))
    .where(and(eq(usuarios.id, pessoa.id), eq(usuarios.empresaId, pessoa.empresaId)));
  const base = u?.perfilId ? await regrasDoPerfil(tx, pessoa.empresaId, u.perfilId) : {};
  return { tudo: false, regras: juntar(base, await excecoesDe(tx, pessoa.empresaId, pessoa.id)), perfilNome: u?.perfilNome ?? null };
}

export const podeAcao = (p: Permissoes, chave: string) => p.tudo || acaoAutorizada(p.regras, chave);
export const podeArea = (p: Permissoes, area: string) => p.tudo || areaAutorizada(p.regras, area);

/** Recusa com a frase de sempre quando a pessoa não tem a ação (fica anotado como acesso negado). */
export async function exigirAcao(tx: Tx, pessoa: Pick<Pessoa, "id" | "papel"> & { empresaId: number }, chave: string) {
  const p = await permissoesDe(tx, pessoa);
  if (!podeAcao(p, chave)) {
    const nome = ACOES.find(a => a.chave === chave)?.nome ?? chave;
    throw new TRPCError({ code: "FORBIDDEN", message: `Você não tem autorização para: ${nome}.` });
  }
  return p;
}

/** Resumo para a tela esconder o que a pessoa não pode (o servidor confere de novo em cada função). */
export function resumoParaATela(p: Permissoes) {
  if (p.tudo) return { tudo: true, perfil: p.perfilNome, areas: [...TODOS_SUBMODULOS], acoes: ACOES.map(a => a.chave), funcsNegadas: [] as string[] };
  const areas = [...TODOS_SUBMODULOS].filter(a => areaAutorizada(p.regras, a));
  return {
    tudo: false,
    perfil: p.perfilNome,
    areas,
    acoes: ACOES.filter(a => acaoAutorizada(p.regras, a.chave)).map(a => a.chave),
    funcsNegadas: FUNCIONALIDADES.filter(f => areas.includes(f.area) && p.regras[`func:${f.chave}`] === false).map(f => f.chave),
  };
}

/** Toda fábrica começa com os 10 modelos (só cria os que faltam; pode rodar de novo sem duplicar). */
export async function garantirPerfisModelo(tx: Tx, empresaId: number) {
  const existentes = await tx.select({ modelo: perfis.modelo, nome: perfis.nome }).from(perfis).where(eq(perfis.empresaId, empresaId));
  if (existentes.length) return;
  for (const m of PERFIS_MODELO) {
    const [novo] = await tx
      .insert(perfis)
      .values({ empresaId, nome: m.nome, descricao: m.descricao, carteira: m.carteira, modelo: m.modelo })
      .returning({ id: perfis.id });
    const regras = Object.entries(regrasDoModelo(m));
    if (regras.length) await tx.insert(perfilPermissoes).values(regras.map(([chave, autoriza]) => ({ empresaId, perfilId: novo.id, chave, autoriza })));
  }
}
