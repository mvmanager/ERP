import { permissoesDe, resumoParaATela } from "../permissoes";
import { TRPCError } from "@trpc/server";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { LIMITES } from "../../compartilhado/limites";
import { problemaNaSenha } from "../../compartilhado/senha";
import { naEmpresa, naPlataforma } from "../banco/conexao";
import { exigirUnidade, unidadesDe } from "../unidades";
import { registrar } from "../historico";
import { acoesDaPlataforma, empresas, sessoes, usuarios } from "../banco/esquema";
import { anotarErro } from "../errosDoSistema";
import { conferirSenha, embaralharSenha, gastarOMesmoTempo } from "../senha";
import { abrirSessao, encerrarOutrasSessoes, encerrarSessao } from "../sessao";
import { anotarTentativa, situacaoDaTrava } from "../travaDeEntrada";
import { logada, publica, roteador } from "../trpc";

/** Sempre a mesma frase: não revela se o usuário existe (padrão de segurança, item 1). */
export const ERRO_DE_ENTRADA = "Usuário ou senha inválidos.";

export const rotasDeEntrada = roteador({
  entrar: publica
    .input(
      z.object({
        usuario: z.string().trim().min(1, "Digite o usuário.").max(LIMITES.usuario, ERRO_DE_ENTRADA),
        senha: z.string().min(1, "Digite a senha.").max(LIMITES.senha, ERRO_DE_ENTRADA),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const usuario = input.usuario.toLowerCase();
      // 1) Confere (modo plataforma: ainda não se sabe de qual fábrica é a pessoa).
      const resultado = await naPlataforma(async tx => {
        const trava = await situacaoDaTrava(tx, usuario, ctx.ip);
        if (trava.ipTravado) return { tipo: "travado" as const, minutos: 15 };
        if (trava.liberaEm) return { tipo: "travado" as const, minutos: Math.ceil((trava.liberaEm.getTime() - Date.now()) / 60_000) };
        const [pessoa] = await tx
          .select({
            id: usuarios.id,
            senhaHash: usuarios.senhaHash,
            ativo: usuarios.ativo,
            empresaId: usuarios.empresaId,
            empresaAtiva: empresas.ativa,
          })
          .from(usuarios)
          .leftJoin(empresas, eq(empresas.id, usuarios.empresaId))
          .where(eq(sql`lower(${usuarios.usuario})`, usuario))
          .limit(1);
        if (!pessoa) {
          await gastarOMesmoTempo(input.senha);
          return { tipo: "errado" as const };
        }
        const confere = await conferirSenha(input.senha, pessoa.senhaHash);
        if (!confere || !pessoa.ativo || pessoa.empresaAtiva === false) return { tipo: "errado" as const };
        const codigo = await abrirSessao(tx, pessoa.id, pessoa.empresaId, ctx.aparelho, ctx.ip);
        await anotarTentativa(tx, usuario, ctx.ip, true);
        return { tipo: "certo" as const, codigo };
      });
      // 2) Tentativa errada fica anotada numa gravação à parte (o erro desfaria a primeira).
      if (resultado.tipo === "errado") {
        await naPlataforma(tx => anotarTentativa(tx, usuario, ctx.ip, false));
        throw new TRPCError({ code: "UNAUTHORIZED", message: ERRO_DE_ENTRADA });
      }
      if (resultado.tipo === "travado") {
        throw new TRPCError({
          code: "TOO_MANY_REQUESTS",
          message: `Muitas tentativas erradas. Tente de novo em ${Math.max(1, resultado.minutos)} minuto(s).`,
        });
      }
      ctx.gravarCookie(resultado.codigo);
      return { ok: true };
    }),

  eu: publica.query(async ({ ctx }) => {
    const p = ctx.pessoa;
    if (!p) return null;
    // O que a pessoa pode acessar, para a tela esconder o resto (o servidor confere de novo em cada função).
    const empresaId = p.empresaId;
    const naFabrica =
      empresaId === null || p.trocarSenha
        ? null
        : await naEmpresa(empresaId, async tx => ({
            permissoes: resumoParaATela(await permissoesDe(tx, { ...p, empresaId })),
            unidades: await unidadesDe(tx, { ...p, empresaId }),
          }));
    const unidades = naFabrica?.unidades.lista ?? [];
    return {
      permissoes: naFabrica?.permissoes ?? null,
      // Matriz e filiais que a pessoa vê, e a escolhida no seletor da barra (vazio = todas as dela).
      unidades,
      unidadeAtual: p.unidadeAtual !== null && unidades.some(u => u.id === p.unidadeAtual) ? p.unidadeAtual : null,
      id: p.id,
      usuario: p.usuario,
      nome: p.nome,
      papel: p.papel,
      empresaId: p.empresaId,
      empresaNome: p.empresaNome,
      trocarSenha: p.trocarSenha,
      verComo: p.verComo ? { masterNome: p.verComo.masterNome, ate: p.verComo.ate, porAdmin: p.verComo.porAdmin } : null,
    };
  }),

  /** Seletor de unidade da barra: escolhe a matriz/filial em que vai trabalhar (vazio = todas as que vê). */
  trocarUnidade: logada.input(z.object({ unidadeId: z.number().int().positive().nullable() })).mutation(async ({ ctx, input }) => {
    const empresaId = ctx.pessoa.empresaId;
    if (empresaId === null) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Escolha uma fábrica para entrar." });
    if (input.unidadeId !== null) {
      const unidadeId = input.unidadeId;
      await naEmpresa(empresaId, tx => exigirUnidade(tx, { ...ctx.pessoa, empresaId }, unidadeId));
    }
    await naPlataforma(tx => tx.update(sessoes).set({ unidadeAtual: input.unidadeId }).where(eq(sessoes.id, ctx.pessoa.sessaoId)));
    return { ok: true };
  }),

  sairDoVerComo: logada.mutation(async ({ ctx }) => {
    if (!ctx.pessoa.verComo) return { ok: true };
    const master = ctx.pessoa.verComo;
    if (master.porAdmin && ctx.pessoa.empresaId !== null) {
      // Administrador da fábrica: volta para ele mesmo, continua na fábrica e fica no histórico dela.
      const empresaId = ctx.pessoa.empresaId;
      await naPlataforma(tx => tx.update(sessoes).set({ verComoUsuarioId: null, verComoAte: null }).where(eq(sessoes.id, ctx.pessoa.sessaoId)));
      await naEmpresa(empresaId, tx =>
        registrar(tx, { empresaId, usuarioId: master.masterId, usuarioNome: master.masterNome }, "Usuário", { id: ctx.pessoa.id, nome: ctx.pessoa.nome }, "Entrou", [["Ver o sistema como", "ligado", "desligado"]], "Usuários do sistema"),
      );
      return { ok: true };
    }
    await naPlataforma(async tx => {
      await tx.update(sessoes).set({ verComoUsuarioId: null, verComoAte: null, empresaId: null }).where(eq(sessoes.id, ctx.pessoa.sessaoId));
      await tx.insert(acoesDaPlataforma).values({
        usuarioId: master.masterId,
        usuarioNome: master.masterNome,
        acao: "Saiu do ver como",
        detalhe: `${ctx.pessoa.nome} (${ctx.pessoa.usuario})`,
        fabricaId: ctx.pessoa.empresaId,
      });
    });
    return { ok: true };
  }),

  /**
   * Erro que aconteceu na tela da pessoa (quebra de tela, falha de programa): vai para "Erros" do Master.
   * Só o tipo do erro e onde; nada do que foi digitado. Com teto por minuto (ver errosDoSistema.ts).
   */
  erroNaTela: publica
    .input(z.object({ onde: z.string().max(120), mensagem: z.string().max(300) }))
    .mutation(async ({ ctx, input }) => {
      await anotarErro("tela", input.onde, input.mensagem.replace(/\S+@\S+/g, "[e-mail]").replace(/\d{4,}/g, "[número]"), ctx.pessoa?.id ?? null, ctx.pessoa?.empresaId ?? null);
      return { ok: true };
    }),

  sair: logada.mutation(async ({ ctx }) => {
    await naPlataforma(tx => encerrarSessao(tx, ctx.pessoa.sessaoId));
    ctx.apagarCookie();
    return { ok: true };
  }),

  trocarSenha: logada
    .input(
      z.object({
        atual: z.string().min(1, "Digite a senha atual.").max(LIMITES.senha),
        nova: z.string().max(LIMITES.senha, "Senha longa demais."),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const problema = problemaNaSenha(input.nova, ctx.pessoa.usuario);
      if (problema) throw new TRPCError({ code: "BAD_REQUEST", message: problema });
      if (input.nova === input.atual) throw new TRPCError({ code: "BAD_REQUEST", message: "A senha nova precisa ser diferente da atual." });
      // A própria conta da pessoa (o Master não tem fábrica): modo plataforma, só a linha dela.
      await naPlataforma(async tx => {
        const [eu] = await tx.select({ senhaHash: usuarios.senhaHash }).from(usuarios).where(eq(usuarios.id, ctx.pessoa.id));
        if (!eu || !(await conferirSenha(input.atual, eu.senhaHash))) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "A senha atual não confere." });
        }
        await tx
          .update(usuarios)
          .set({ senhaHash: await embaralharSenha(input.nova), trocarSenha: false, senhaAlteradaEm: new Date(), atualizadoEm: new Date() })
          .where(eq(usuarios.id, ctx.pessoa.id));
        // Senha nova derruba os outros aparelhos.
        await encerrarOutrasSessoes(tx, ctx.pessoa.id, ctx.pessoa.sessaoId);
      });
      return { ok: true };
    }),
});
