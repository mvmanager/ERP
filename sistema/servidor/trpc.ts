import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { z } from "zod";
import type { Contexto } from "./contexto";
import { naEmpresa, naPlataforma, type Tx } from "./banco/conexao";
import { trancarNasUnidades } from "./unidades";
import { erroParaATela, MENSAGEM_ERRO_INTERNO, resumoParaORegistro } from "./erroSeguro";
import { anotarErro } from "./errosDoSistema";
import type { Pessoa } from "./sessao";

const t = initTRPC.context<Contexto>().create({
  transformer: superjson,
  // Erro de validação vai para a tela como frase em português, não o texto técnico do Zod.
  errorFormatter({ shape, error }) {
    if (error.code === "BAD_REQUEST" && error.cause instanceof z.ZodError) {
      const primeiro = error.cause.issues[0];
      return { ...shape, message: primeiro?.message || "Confira os campos e tente de novo." };
    }
    return shape;
  },
});

export const roteador = t.router;
export const juntarRoteadores = t.mergeRouters;

/**
 * Roda o resto do pedido dentro de uma transação: se a rota der erro, tudo o que ela gravou é desfeito
 * (tudo ou nada), mas o erro original segue para a tela.
 */
async function dentroDaTransacao<R extends { ok: boolean }>(
  abrir: (trabalho: (tx: Tx) => Promise<void>) => Promise<void>,
  trabalho: (tx: Tx) => Promise<R>,
): Promise<R> {
  let resultado: R | undefined;
  try {
    await abrir(async tx => {
      resultado = await trabalho(tx);
      if (!resultado.ok) throw new Error("desfazer");
    });
  } catch (erro) {
    if (resultado && !resultado.ok) return resultado;
    throw erro;
  }
  return resultado!;
}

/** Erro inesperado não vaza para a tela; acesso negado e erro de verdade ficam anotados. */
const semVazarErro = t.middleware(async ({ ctx, path, next }) => {
  const resultado = await next();
  if (resultado.ok) return resultado;
  const quem = ctx.pessoa;
  // No "ver como" quem tenta é o Master olhando a tela de outra pessoa: não conta como tentativa dela.
  if (resultado.error.code === "FORBIDDEN" && !quem?.verComo) {
    console.warn(`[acesso negado] ${path} · usuário ${quem?.id ?? "-"} · fábrica ${quem?.empresaId ?? "-"}`);
    await anotarErro("acesso_negado", path, "Tentou usar uma função sem permissão.", quem?.id ?? null, quem?.empresaId ?? null);
  }
  const naTela = erroParaATela(resultado.error, path);
  if (naTela.message === MENSAGEM_ERRO_INTERNO && resultado.error.cause && !(resultado.error.cause instanceof TRPCError)) {
    await anotarErro("erro", path, resumoParaORegistro(resultado.error.cause), quem?.id ?? null, quem?.empresaId ?? null);
  }
  throw naTela;
});

/** Sem login (só a entrada usa). */
export const publica = t.procedure.use(semVazarErro);

/** O que ainda dá para fazer com a senha provisória: trocar a senha, ver quem sou, sair. */
const LIBERADAS_COM_SENHA_PROVISORIA = new Set(["entrada.eu", "entrada.trocarSenha", "entrada.sair"]);

/** No "ver como" só dá para olhar: nenhuma gravação passa, venha de onde vier. */
/** Trocar a unidade do seletor não altera dado nenhum (só o que se vê): vale no "ver como". */
export const LIBERADAS_NO_VER_COMO = new Set(["entrada.sairDoVerComo", "entrada.sair", "entrada.trocarUnidade"]);

const exigeLogin = t.middleware(({ ctx, path, type, next }) => {
  if (!ctx.pessoa) throw new TRPCError({ code: "UNAUTHORIZED", message: "Sua sessão terminou. Entre de novo." });
  if (ctx.pessoa.verComo && type === "mutation" && !LIBERADAS_NO_VER_COMO.has(path)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Você está vendo o sistema como outra pessoa: só dá para olhar." });
  }
  if (ctx.pessoa.trocarSenha && !LIBERADAS_COM_SENHA_PROVISORIA.has(path)) {
    throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Troque a senha provisória para continuar." });
  }
  return next({ ctx: { ...ctx, pessoa: ctx.pessoa } });
});

/** Logado, sem precisar estar numa fábrica (entrada.eu, sair, trocar senha). */
export const logada = publica.use(exigeLogin);

export type NaFabrica = { pessoa: Pessoa & { empresaId: number }; tx: Tx };

/**
 * Logado e trabalhando numa fábrica: tudo roda numa transação (tudo ou nada) trancada naquela fábrica
 * pelo próprio banco (RLS). É a base de todas as telas das fábricas.
 */
export const naFabrica = logada.use(async ({ ctx, next }) => {
  const empresaId = ctx.pessoa.empresaId;
  if (empresaId === null) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Escolha uma fábrica para entrar." });
  const pessoa = { ...ctx.pessoa, empresaId };
  return dentroDaTransacao(
    trabalho =>
      naEmpresa(empresaId, async tx => {
        // Terceira tranca: o movimento por unidade só mostra as unidades que a pessoa vê (unidades.ts).
        await trancarNasUnidades(tx, pessoa);
        return trabalho(tx);
      }),
    tx => next({ ctx: { ...ctx, pessoa, tx } }),
  );
});

/** Administrador da fábrica (ou o Master dentro dela). */
export const adminDaFabrica = naFabrica.use(({ ctx, next }) => {
  if (ctx.pessoa.papel !== "admin" && ctx.pessoa.papel !== "master") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Só o administrador da fábrica pode fazer isto." });
  }
  return next();
});

/** Painel da plataforma: só o Master, no modo plataforma (enxerga todas as fábricas). */
export const doMaster = logada.use(async ({ ctx, next }) => {
  if (ctx.pessoa.papel !== "master") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Área só do administrador da plataforma." });
  }
  return dentroDaTransacao(naPlataforma, tx => next({ ctx: { ...ctx, tx } }));
});
