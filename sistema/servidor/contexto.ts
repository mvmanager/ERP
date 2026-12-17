import type { Request, Response } from "express";
import { nomeDoCookie, pessoaDaSessao, type Pessoa } from "./sessao";

export type Contexto = {
  pessoa: Pessoa | null;
  ip: string | null;
  aparelho: string | null;
  gravarCookie: (codigo: string) => void;
  apagarCookie: () => void;
};

/** Todos os cookies com o nome da sessão (mais de um = tentativa de "plantar" sessão: não vale). */
export function codigosDeSessao(cabecalho: string | undefined): string[] {
  if (!cabecalho) return [];
  const nome = nomeDoCookie();
  return cabecalho
    .split(";")
    .map(parte => parte.trim())
    .filter(parte => parte.startsWith(`${nome}=`))
    .map(parte => {
      try {
        return decodeURIComponent(parte.slice(nome.length + 1));
      } catch {
        return "";
      }
    });
}

export async function criarContexto({ req, res }: { req: Request; res: Response }): Promise<Contexto> {
  const producao = process.env.NODE_ENV === "production";
  const opcoes = { httpOnly: true, secure: producao, sameSite: "lax" as const, path: "/" };
  return {
    pessoa: await pessoaDaSessao(codigosDeSessao(req.headers.cookie)),
    ip: (req.headers["x-forwarded-for"]?.toString().split(",")[0].trim() || req.socket.remoteAddress) ?? null,
    aparelho: req.headers["user-agent"]?.toString() ?? null,
    // Sem prazo no cookie: a validade é conferida no banco (7 dias parada).
    gravarCookie: codigo => res.cookie(nomeDoCookie(), codigo, { ...opcoes, maxAge: 400 * 24 * 3600_000 }),
    apagarCookie: () => res.clearCookie(nomeDoCookie(), opcoes),
  };
}
