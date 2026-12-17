import { TRPCError } from "@trpc/server";

/**
 * Erro inesperado (do banco, do armazenamento, de uma biblioteca) não pode chegar à tela como
 * veio: a mensagem do banco traz o comando inteiro, com nomes de tabelas, colunas e valores.
 * Aqui ele vira uma frase em português; o detalhe fica só no registro do servidor.
 */
export const MENSAGEM_ERRO_INTERNO = "Não foi possível concluir agora. Tente de novo; se continuar, abra um chamado.";

type ComCodigo = { code?: unknown; errno?: unknown; cause?: unknown };

/** Procura o código do banco na corrente de causas (PostgreSQL usa 5 letras/números). */
function codigoDoBanco(erro: unknown): string | null {
  let atual: unknown = erro;
  for (let volta = 0; atual && typeof atual === "object" && volta < 6; volta += 1) {
    const { code, errno, cause } = atual as ComCodigo;
    if (typeof code === "string" && /^[0-9A-Z]{5}$/.test(code)) return code;
    if (typeof errno === "number") return String(errno);
    atual = cause;
  }
  return null;
}

/** O que o banco recusou por culpa do que foi digitado vira aviso de formulário, não erro do sistema. */
const AVISO_POR_CODIGO: Record<string, string> = {
  "22001": "Algum campo passou do tamanho permitido. Encurte o texto e tente de novo.",
  "22003": "Algum número ficou grande demais. Confira os valores e tente de novo.",
  "22007": "Alguma data ficou inválida. Confira as datas e tente de novo.",
  "22008": "Alguma data ficou inválida. Confira as datas e tente de novo.",
  "22P02": "Algum campo está num formato que o sistema não aceita. Confira e tente de novo.",
  "23505": "Já existe um cadastro com esse dado. Confira e tente de novo.",
  "23503": "Este cadastro está ligado a outro e não pode ser alterado assim.",
  "42501": "Você não tem acesso a este cadastro.",
};

/**
 * O registro do servidor guarda o que ajuda a consertar (tipo, código, comando, onde no código),
 * mas NUNCA os valores enviados: o banco os coloca depois de "params:" e ali vão nomes, e-mails,
 * telefones dos clientes. Dado pessoal não fica espalhado em registro (LGPD).
 */
export function resumoParaORegistro(erro: unknown): string {
  const partes: string[] = [];
  let atual: unknown = erro;
  for (let volta = 0; atual && volta < 6; volta += 1) {
    if (typeof atual !== "object") { partes.push(String(atual).split(/\bparams:/)[0].trim().slice(0, 500)); break; }
    const { name, message, code, errno, stack, cause } = atual as { name?: unknown; message?: unknown; code?: unknown; errno?: unknown; stack?: unknown; cause?: unknown };
    const texto = String(message ?? "").split(/\bparams:/)[0].trim().slice(0, 500);
    const codigo = code ?? errno;
    const onde = typeof stack === "string" ? stack.split("\n").map(linha => linha.trim()).filter(linha => linha.startsWith("at ")).slice(0, 3).join(" | ") : "";
    partes.push(`${String(name ?? "Erro")}${codigo !== undefined ? ` [${String(codigo)}]` : ""}: ${texto}${onde ? ` (${onde})` : ""}`);
    atual = cause;
  }
  return partes.join(" ← causa: ");
}

/**
 * Recebe o erro que a rota produziu e devolve o que pode ir para a tela.
 * Erros lançados de propósito (TRPCError criado pelo próprio sistema, sem causa) passam como estão.
 */
export function erroParaATela(erro: TRPCError, caminho = ""): TRPCError {
  if (erro.code !== "INTERNAL_SERVER_ERROR" || !erro.cause || erro.cause instanceof TRPCError) return erro;
  const codigo = codigoDoBanco(erro.cause);
  const aviso = codigo ? AVISO_POR_CODIGO[codigo] : undefined;
  if (aviso) return new TRPCError({ code: "BAD_REQUEST", message: aviso });
  console.error(`[erro interno] ${caminho}`, resumoParaORegistro(erro.cause));
  return new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: MENSAGEM_ERRO_INTERNO });
}
