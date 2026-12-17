import express from "express";
import compression from "compression";
import path from "node:path";
import { sql } from "drizzle-orm";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { abrirBanco } from "./banco/conexao";
import { cabecalhosDeSeguranca } from "./cabecalhos";
import { criarContexto } from "./contexto";
import { rotas } from "./rotas";
import { timingSafeEqual } from "node:crypto";
import { faxinaDiaria } from "./faxina";
import { enviarAvisosPendentes, vigiarSituacoes } from "./avisos";

/** Tarefas agendadas só com a senha própria (CRON_SECRET), comparada com segurança. */
export function senhaDaTarefaConfere(cabecalho: string | undefined, segredo = process.env.CRON_SECRET) {
  if (!segredo || segredo.length < 16 || !cabecalho) return false;
  const a = Buffer.from(cabecalho);
  const b = Buffer.from(`Bearer ${segredo}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function criarApp(opcoes: { pastaDaTela?: string } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", true);
  app.use(cabecalhosDeSeguranca);
  app.use(compression());
  app.use(express.json({ limit: "1mb" }));

  /** Vigia de saúde: site + banco, sem detalhe e sem cache (monitor externo chama a cada 5 min). */
  app.get("/api/saude", async (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      await abrirBanco().execute(sql`select 1`);
      res.json({ ok: true });
    } catch {
      res.status(503).json({ ok: false });
    }
  });

  app.get("/api/tarefas/faxina", async (req, res) => {
    if (!senhaDaTarefaConfere(req.headers.authorization)) return res.status(401).json({ erro: "Não autorizado." });
    try {
      res.json({ ok: true, apagados: await faxinaDiaria() });
    } catch (erro) {
      console.error("[faxina]", erro instanceof Error ? erro.name : "erro");
      res.status(500).json({ ok: false });
    }
  });

  /** A cada 5 min: transforma situações (chamado urgente, alarme, contrato, atraso) em avisos e envia por e-mail. */
  app.get("/api/tarefas/avisos", async (req, res) => {
    if (!senhaDaTarefaConfere(req.headers.authorization)) return res.status(401).json({ erro: "Não autorizado." });
    try {
      const criados = await vigiarSituacoes();
      res.json({ ok: true, criados, ...(await enviarAvisosPendentes()) });
    } catch (erro) {
      console.error("[avisos]", erro instanceof Error ? erro.name : "erro");
      res.status(500).json({ ok: false });
    }
  });

  app.use("/api/trpc", createExpressMiddleware({ router: rotas, createContext: criarContexto }));

  // Endereço de API que não existe: frase curta em JSON, nunca a página técnica do servidor.
  app.use("/api", (_req, res) => res.status(404).json({ erro: "Endereço não encontrado." }));

  if (opcoes.pastaDaTela) {
    const pasta = opcoes.pastaDaTela;
    app.use(express.static(pasta, { index: false, maxAge: "1y", immutable: true }));
    app.get("*", (_req, res) => {
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(path.join(pasta, "index.html"));
    });
  }

  // Qualquer erro que escape: frase curta, detalhe só no registro do servidor.
  app.use((erro: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error("[erro do servidor]", erro instanceof Error ? erro.name + ": " + erro.message.split(/\bparams:/)[0] : "desconhecido");
    if (!res.headersSent) res.status(500).json({ erro: "Não foi possível concluir agora." });
  });

  return app;
}
