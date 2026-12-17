import { TRPCError } from "@trpc/server";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { LIMITES } from "../../compartilhado/limites";
import { FORMATO_DE_USUARIO } from "../../compartilhado/senha";
import { empresas, errosDoSistema, sessoes, usuarios } from "../banco/esquema";
import { registrar } from "../historico";
import { embaralharSenha, senhaProvisoria } from "../senha";
import { doMaster, roteador } from "../trpc";

/** Nomes reservados da plataforma: nenhuma fábrica pode usar. */
const NOMES_RESERVADOS = ["demonstração", "demonstracao", "plataforma", "master"];

const somenteNumeros = (s: string) => s.replace(/\D/g, "");

/** Painel do Master (dono da plataforma): fábricas assinantes, entrar numa fábrica, erros recentes. */
export const rotasDaPlataforma = roteador({
  fabricas: doMaster.query(async ({ ctx }) => {
    return ctx.tx
      .select({
        id: empresas.id,
        nome: empresas.nome,
        nomeFantasia: empresas.nomeFantasia,
        cnpj: empresas.cnpj,
        ativa: empresas.ativa,
        criadaEm: empresas.criadaEm,
        usuarios: sql<number>`(select count(*)::int from usuarios u where u.empresa_id = ${empresas}.id)`,
      })
      .from(empresas)
      .orderBy(empresas.nome);
  }),

  criarFabrica: doMaster
    .input(
      z.object({
        nome: z.string().trim().min(2, "Digite o nome da fábrica.").max(LIMITES.empresaNome, "Nome longo demais."),
        nomeFantasia: z.string().trim().max(LIMITES.empresaNome, "Nome fantasia longo demais.").optional(),
        cnpj: z.string().trim().max(18, "CNPJ inválido.").optional(),
        admin: z.object({
          nome: z.string().trim().min(2, "Digite o nome do administrador.").max(LIMITES.nome, "Nome longo demais."),
          usuario: z
            .string()
            .trim()
            .toLowerCase()
            .regex(FORMATO_DE_USUARIO, "Usuário: 3 a 60 letras minúsculas, números, ponto, hífen ou sublinhado."),
          email: z.email("E-mail inválido.").max(LIMITES.email).optional().or(z.literal("")),
        }),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      if (NOMES_RESERVADOS.includes(input.nome.toLowerCase())) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Esse nome é reservado. Escolha outro." });
      }
      const cnpj = input.cnpj ? somenteNumeros(input.cnpj) : null;
      if (cnpj && cnpj.length !== 14) throw new TRPCError({ code: "BAD_REQUEST", message: "CNPJ precisa ter 14 números." });
      const [mesmoNome] = await ctx.tx
        .select({ id: empresas.id })
        .from(empresas)
        .where(eq(sql`lower(${empresas.nome})`, input.nome.toLowerCase()));
      if (mesmoNome) throw new TRPCError({ code: "BAD_REQUEST", message: "Já existe uma fábrica com esse nome." });
      const [mesmoUsuario] = await ctx.tx
        .select({ id: usuarios.id })
        .from(usuarios)
        .where(eq(sql`lower(${usuarios.usuario})`, input.admin.usuario));
      if (mesmoUsuario) throw new TRPCError({ code: "BAD_REQUEST", message: "Esse nome de usuário já está em uso. Escolha outro." });

      const [fabrica] = await ctx.tx
        .insert(empresas)
        .values({ nome: input.nome, nomeFantasia: input.nomeFantasia || null, cnpj })
        .returning({ id: empresas.id });
      const senha = senhaProvisoria();
      const [admin] = await ctx.tx
        .insert(usuarios)
        .values({
          empresaId: fabrica.id,
          usuario: input.admin.usuario,
          nome: input.admin.nome,
          email: input.admin.email || null,
          papel: "admin",
          senhaHash: await embaralharSenha(senha),
          trocarSenha: true,
        })
        .returning({ id: usuarios.id });
      const quem = { empresaId: fabrica.id, usuarioId: ctx.pessoa.id, usuarioNome: `${ctx.pessoa.nome} (plataforma)` };
      await registrar(ctx.tx, quem, "Fábrica", { id: fabrica.id, nome: input.nome }, "Criou", [], "Painel da plataforma");
      await registrar(ctx.tx, quem, "Usuário", { id: admin.id, nome: input.admin.nome }, "Criou", [["Perfil", null, "Administrador"]], "Painel da plataforma");
      // A senha provisória aparece só agora, uma vez; no banco fica só embaralhada.
      return { id: fabrica.id, usuario: input.admin.usuario, senhaProvisoria: senha };
    }),

  ativarFabrica: doMaster
    .input(z.object({ id: z.number().int().positive(), ativa: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      const [antes] = await ctx.tx.select().from(empresas).where(eq(empresas.id, input.id));
      if (!antes) throw new TRPCError({ code: "NOT_FOUND", message: "Fábrica não encontrada." });
      await ctx.tx.update(empresas).set({ ativa: input.ativa, atualizadaEm: new Date() }).where(eq(empresas.id, input.id));
      // Fábrica desativada: todos os aparelhos dela saem.
      if (!input.ativa) {
        await ctx.tx
          .update(sessoes)
          .set({ encerradaEm: new Date() })
          .where(and(eq(sessoes.empresaId, input.id), isNull(sessoes.encerradaEm), sql`${sessoes.usuarioId} <> ${ctx.pessoa.id}`));
      }
      await registrar(
        ctx.tx,
        { empresaId: input.id, usuarioId: ctx.pessoa.id, usuarioNome: `${ctx.pessoa.nome} (plataforma)` },
        "Fábrica",
        { id: input.id, nome: antes.nome },
        "Alterou",
        [["Situação", antes.ativa ? "Ativa" : "Inativa", input.ativa ? "Ativa" : "Inativa"]],
        "Painel da plataforma",
      );
      return { ok: true };
    }),

  /** O Master entra numa fábrica (para suporte). Fica registrado no histórico da fábrica. */
  entrarNaFabrica: doMaster.input(z.object({ id: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
    const [fabrica] = await ctx.tx.select({ id: empresas.id, nome: empresas.nome }).from(empresas).where(eq(empresas.id, input.id));
    if (!fabrica) throw new TRPCError({ code: "NOT_FOUND", message: "Fábrica não encontrada." });
    await ctx.tx.update(sessoes).set({ empresaId: fabrica.id }).where(eq(sessoes.id, ctx.pessoa.sessaoId));
    await registrar(
      ctx.tx,
      { empresaId: fabrica.id, usuarioId: ctx.pessoa.id, usuarioNome: `${ctx.pessoa.nome} (plataforma)` },
      "Acesso da plataforma",
      { id: fabrica.id, nome: fabrica.nome },
      "Entrou",
      [],
      "Painel da plataforma",
    );
    return { ok: true };
  }),

  voltarAoPainel: doMaster.mutation(async ({ ctx }) => {
    await ctx.tx.update(sessoes).set({ empresaId: null }).where(eq(sessoes.id, ctx.pessoa.sessaoId));
    return { ok: true };
  }),

  errosRecentes: doMaster.query(async ({ ctx }) => {
    return ctx.tx
      .select({
        id: errosDoSistema.id,
        tipo: errosDoSistema.tipo,
        onde: errosDoSistema.onde,
        resumo: errosDoSistema.resumo,
        quantidade: errosDoSistema.quantidade,
        ultimaVez: errosDoSistema.ultimaVez,
        empresa: empresas.nome,
        pessoa: usuarios.nome,
      })
      .from(errosDoSistema)
      .leftJoin(empresas, eq(empresas.id, errosDoSistema.empresaId))
      .leftJoin(usuarios, eq(usuarios.id, errosDoSistema.usuarioId))
      .where(eq(errosDoSistema.resolvido, false))
      .orderBy(desc(errosDoSistema.ultimaVez))
      .limit(200);
  }),

  resolverErro: doMaster.input(z.object({ id: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
    await ctx.tx.update(errosDoSistema).set({ resolvido: true }).where(eq(errosDoSistema.id, input.id));
    return { ok: true };
  }),
});
