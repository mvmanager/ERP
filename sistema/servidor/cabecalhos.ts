import type { NextFunction, Request, Response } from "express";

/**
 * Cabeçalhos de segurança em todas as respostas (padrão, item 3): só os nossos arquivos rodam (CSP),
 * ninguém coloca o sistema dentro de outro site, o navegador não "adivinha" tipos e só usa HTTPS.
 */
export const POLITICA_DE_CONTEUDO = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

export const CABECALHOS_DE_SEGURANCA: Record<string, string> = {
  "Content-Security-Policy": POLITICA_DE_CONTEUDO,
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Cross-Origin-Opener-Policy": "same-origin",
};

export function cabecalhosDeSeguranca(_req: Request, res: Response, next: NextFunction) {
  res.removeHeader("X-Powered-By");
  for (const [nome, valor] of Object.entries(CABECALHOS_DE_SEGURANCA)) res.setHeader(nome, valor);
  next();
}
