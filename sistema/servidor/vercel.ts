// Ponto de entrada na Vercel: a API inteira vira uma função (região São Paulo, gru1).
// As páginas são servidas pela própria Vercel, sem passar por aqui.
import type { IncomingMessage, ServerResponse } from "node:http";
import { fecharBanco } from "./banco/conexao";
import { criarApp } from "./app";

const app = criarApp();
let emAndamento = 0;
let ultimoFim = 0;
/** Sem pedido há mais que isso, a função pode ter sido congelada: as conexões do banco são renovadas. */
const PARADA_MAXIMA_MS = 3_000;

// Nada roda "por trás" depois da resposta: a Vercel congela a função assim que ela responde.
export default async function tratar(req: IncomingMessage, res: ServerResponse) {
  if (emAndamento === 0 && ultimoFim && Date.now() - ultimoFim > PARADA_MAXIMA_MS) await fecharBanco();
  emAndamento++;
  let terminou = false;
  const fim = () => {
    if (terminou) return;
    terminou = true;
    emAndamento--;
    ultimoFim = Date.now();
  };
  res.on("finish", fim);
  res.on("close", fim);
  return app(req as never, res as never);
}
