import { createHash, randomBytes } from "node:crypto";
import { and, eq, isNull, ne, sql } from "drizzle-orm";
import { empresas, sessoes, usuarios } from "./banco/esquema";
import { naPlataforma, type Tx } from "./banco/conexao";

/** Sessão parada há 7 dias cai sozinha (padrão de segurança, item 1). */
export const SESSAO_PARADA_CAI_EM_MS = 7 * 24 * 3600_000;
/** "Visto por último" é gravado no máximo a cada 5 minutos (menos escrita no banco). */
const ATUALIZA_USO_A_CADA_MS = 5 * 60_000;

/**
 * Cookie de sessão com prefixo `__Host-` em produção: só HTTPS, caminho "/", sem domínio — ninguém
 * consegue "plantar" um segundo cookie de sessão por um subdomínio ou caminho (aprendido no mv-everton).
 */
export const nomeDoCookie = () => (process.env.NODE_ENV === "production" ? "__Host-erp_sessao" : "erp_sessao");

export const digitalDoCodigo = (codigo: string) => createHash("sha256").update(codigo).digest("hex");

export type Pessoa = {
  sessaoId: number;
  id: number;
  usuario: string;
  nome: string;
  papel: "master" | "admin" | "usuario";
  /** Fábrica em que a pessoa está trabalhando agora (para o Master: a que ele entrou, ou nenhuma). */
  empresaId: number | null;
  empresaNome: string | null;
  trocarSenha: boolean;
  /**
   * Preenchido quando alguém está "vendo o sistema como" esta pessoa (só leitura, vence sozinho): o Master, ou o
   * administrador da própria fábrica (porAdmin), que só pode ver pessoas da fábrica dele.
   */
  verComo: { masterId: number; masterNome: string; ate: Date; porAdmin: boolean } | null;
  /** Unidade escolhida no seletor da barra (vazio = todas as que a pessoa vê). Conferida em `unidades.ts`. */
  unidadeAtual: number | null;
};

export async function abrirSessao(
  tx: Tx,
  usuarioId: number,
  empresaId: number | null,
  aparelho: string | null,
  ip: string | null,
) {
  const codigo = randomBytes(32).toString("base64url");
  await tx.insert(sessoes).values({
    usuarioId,
    empresaId,
    digital: digitalDoCodigo(codigo),
    aparelho: aparelho?.slice(0, 200) ?? null,
    ip: ip?.slice(0, 64) ?? null,
  });
  return codigo;
}

/** Quem está usando: lê a sessão pelo cookie. Cookie repetido (dois de sessão) não vale. */
export async function pessoaDaSessao(codigos: string[]): Promise<Pessoa | null> {
  if (codigos.length !== 1 || !codigos[0] || codigos[0].length > 100) return null;
  const digital = digitalDoCodigo(codigos[0]);
  return naPlataforma(async tx => {
    const [linha] = await tx
      .select({
        sessaoId: sessoes.id,
        ultimoUso: sessoes.ultimoUso,
        empresaId: sessoes.empresaId,
        id: usuarios.id,
        usuario: usuarios.usuario,
        nome: usuarios.nome,
        papel: usuarios.papel,
        ativo: usuarios.ativo,
        trocarSenha: usuarios.trocarSenha,
        empresaNome: sql<string | null>`coalesce(${empresas.nomeFantasia}, ${empresas.nome})`,
        empresaAtiva: empresas.ativa,
        verComoUsuarioId: sessoes.verComoUsuarioId,
        verComoAte: sessoes.verComoAte,
        unidadeAtual: sessoes.unidadeAtual,
      })
      .from(sessoes)
      .innerJoin(usuarios, eq(usuarios.id, sessoes.usuarioId))
      .leftJoin(empresas, eq(empresas.id, sessoes.empresaId))
      .where(and(eq(sessoes.digital, digital), isNull(sessoes.encerradaEm)))
      .limit(1);
    if (!linha || !linha.ativo) return null;
    const agora = Date.now();
    if (agora - linha.ultimoUso.getTime() > SESSAO_PARADA_CAI_EM_MS) {
      await tx.update(sessoes).set({ encerradaEm: new Date() }).where(eq(sessoes.id, linha.sessaoId));
      return null;
    }
    // Fábrica desativada: ninguém dela entra (o Master continua, mas sai dela).
    if (linha.empresaId !== null && linha.empresaAtiva === false && linha.papel !== "master") return null;
    if (agora - linha.ultimoUso.getTime() > ATUALIZA_USO_A_CADA_MS) {
      await tx.update(sessoes).set({ ultimoUso: new Date() }).where(eq(sessoes.id, linha.sessaoId));
    }
    // "Ver como": o Master (ou o administrador, só dentro da fábrica dele) enxerga como a outra pessoa até o prazo vencer.
    if ((linha.papel === "master" || linha.papel === "admin") && linha.verComoUsuarioId && linha.verComoAte && linha.verComoAte.getTime() > agora) {
      const [alvo] = await tx
        .select({
          id: usuarios.id,
          usuario: usuarios.usuario,
          nome: usuarios.nome,
          papel: usuarios.papel,
          empresaId: usuarios.empresaId,
          empresaNome: sql<string | null>`coalesce(${empresas.nomeFantasia}, ${empresas.nome})`,
        })
        .from(usuarios)
        .leftJoin(empresas, eq(empresas.id, usuarios.empresaId))
        .where(eq(usuarios.id, linha.verComoUsuarioId));
      const permitido = alvo && alvo.papel !== "master" && (linha.papel === "master" || (alvo.empresaId === linha.empresaId && alvo.id !== linha.id));
      if (alvo && permitido) {
        return {
          sessaoId: linha.sessaoId,
          id: alvo.id,
          usuario: alvo.usuario,
          nome: alvo.nome,
          papel: alvo.papel as Pessoa["papel"],
          empresaId: alvo.empresaId,
          empresaNome: alvo.empresaNome,
          trocarSenha: false,
          verComo: { masterId: linha.id, masterNome: linha.nome, ate: linha.verComoAte, porAdmin: linha.papel === "admin" },
          unidadeAtual: linha.unidadeAtual,
        };
      }
    }
    return {
      sessaoId: linha.sessaoId,
      id: linha.id,
      usuario: linha.usuario,
      nome: linha.nome,
      papel: linha.papel as Pessoa["papel"],
      empresaId: linha.empresaId,
      empresaNome: linha.empresaNome,
      trocarSenha: linha.trocarSenha,
      verComo: null,
      unidadeAtual: linha.unidadeAtual,
    };
  });
}

export async function encerrarSessao(tx: Tx, sessaoId: number) {
  await tx.update(sessoes).set({ encerradaEm: new Date() }).where(eq(sessoes.id, sessaoId));
}

/** Trocar a senha derruba os outros aparelhos (fica só o atual). */
export async function encerrarOutrasSessoes(tx: Tx, usuarioId: number, manter: number | null) {
  const filtro = manter === null ? eq(sessoes.usuarioId, usuarioId) : and(eq(sessoes.usuarioId, usuarioId), ne(sessoes.id, manter));
  await tx.update(sessoes).set({ encerradaEm: new Date() }).where(and(filtro, isNull(sessoes.encerradaEm)));
}
