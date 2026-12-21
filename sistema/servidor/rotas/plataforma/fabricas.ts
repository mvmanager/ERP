import { garantirPerfisModelo } from "../../permissoes";
import { TRPCError } from "@trpc/server";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { LIMITES } from "../../../compartilhado/limites";
import { FORMATO_DE_USUARIO } from "../../../compartilhado/senha";
import { assinaturas, chamados, empresas, historico, mensalidades, sessoes, unidades, usuarios } from "../../banco/esquema";
import { embaralharSenha, senhaProvisoria } from "../../senha";
import { doMaster, roteador } from "../../trpc";
import { anotarAcao, anotarNaFabrica, hojeISO, somenteNumeros } from "./comum";

/** Nomes reservados da plataforma: nenhuma fábrica pode usar. */
const NOMES_RESERVADOS = ["demonstração", "demonstracao", "plataforma", "master"];

const id = z.number().int().positive();
const textoOpcional = (max: number) => z.string().trim().max(max, "Texto longo demais.").optional().nullable();

const dadosDaFabrica = z.object({
  nome: z.string().trim().min(2, "Digite o nome da fábrica.").max(LIMITES.empresaNome, "Nome longo demais."),
  nomeFantasia: textoOpcional(LIMITES.empresaNome),
  cnpj: z.string().trim().max(18, "CNPJ inválido.").optional().nullable(),
});

function cnpjLimpo(cnpj: string | null | undefined) {
  const n = cnpj ? somenteNumeros(cnpj) : "";
  if (n && n.length !== 14) throw new TRPCError({ code: "BAD_REQUEST", message: "CNPJ precisa ter 14 números." });
  return n || null;
}

/** Fábricas (os clientes da plataforma): uso, contrato e situação. */
export const rotasDeFabricas = roteador({
  fabricas: doMaster.query(async ({ ctx }) => {
    const hoje = hojeISO();
    return ctx.tx
      .select({
        id: empresas.id,
        nome: empresas.nome,
        nomeFantasia: empresas.nomeFantasia,
        cnpj: empresas.cnpj,
        ativa: empresas.ativa,
        criadaEm: empresas.criadaEm,
        plano: assinaturas.plano,
        valorMensal: assinaturas.valorMensal,
        diaVencimento: assinaturas.diaVencimento,
        fimContrato: assinaturas.fimContrato,
        limiteUsuarios: assinaturas.limiteUsuarios,
        dadosApagadosEm: assinaturas.dadosApagadosEm,
        usuarios: sql<number>`(select count(*)::int from usuarios u where u.empresa_id = ${empresas}.id and u.ativo)`,
        unidades: sql<number>`(select count(*)::int from unidades un where un.empresa_id = ${empresas}.id and un.ativa)`,
        conectadosAgora: sql<number>`(select count(distinct s.usuario_id)::int from sessoes s join usuarios u on u.id = s.usuario_id
          where u.empresa_id = ${empresas}.id and s.encerrada_em is null and s.ultimo_uso > now() - interval '15 minutes')`,
        entraramHoje: sql<number>`(select count(distinct s.usuario_id)::int from sessoes s join usuarios u on u.id = s.usuario_id
          where u.empresa_id = ${empresas}.id and s.ultimo_uso >= date_trunc('day', now()))`,
        ultimoAcesso: sql<Date | null>`(select max(s.ultimo_uso) from sessoes s join usuarios u on u.id = s.usuario_id where u.empresa_id = ${empresas}.id)`,
        alteracoes7Dias: sql<number>`(select count(*)::int from historico h where h.empresa_id = ${empresas}.id and h.quando > now() - interval '7 days')`,
        chamadosAbertos: sql<number>`(select count(*)::int from chamados c where c.empresa_id = ${empresas}.id and c.situacao <> 'resolvido')`,
        mensalidadesAtrasadas: sql<number>`(select count(*)::int from mensalidades m where m.fabrica_id = ${empresas}.id and m.pago_em is null and m.vencimento < ${hoje})`,
      })
      .from(empresas)
      .leftJoin(assinaturas, eq(assinaturas.fabricaId, empresas.id))
      .orderBy(empresas.nome);
  }),

  /** Ficha completa de uma fábrica para o Master. */
  fabrica: doMaster.input(z.object({ id })).query(async ({ ctx, input }) => {
    const [fabrica] = await ctx.tx.select().from(empresas).where(eq(empresas.id, input.id));
    if (!fabrica) throw new TRPCError({ code: "NOT_FOUND", message: "Fábrica não encontrada." });
    const [assinatura] = await ctx.tx.select().from(assinaturas).where(eq(assinaturas.fabricaId, input.id));
    const pessoas = await ctx.tx
      .select({
        id: usuarios.id,
        nome: usuarios.nome,
        usuario: usuarios.usuario,
        email: usuarios.email,
        papel: usuarios.papel,
        ativo: usuarios.ativo,
        trocarSenha: usuarios.trocarSenha,
        criadoEm: usuarios.criadoEm,
        ultimoAcesso: sql<Date | null>`(select max(s.ultimo_uso) from sessoes s where s.usuario_id = ${usuarios}.id)`,
        aparelhos: sql<number>`(select count(*)::int from sessoes s where s.usuario_id = ${usuarios}.id and s.encerrada_em is null and s.ultimo_uso > now() - interval '7 days')`,
      })
      .from(usuarios)
      .where(eq(usuarios.empresaId, input.id))
      .orderBy(usuarios.nome);
    const ultimas = await ctx.tx
      .select()
      .from(historico)
      .where(eq(historico.empresaId, input.id))
      .orderBy(desc(historico.quando))
      .limit(30);
    const contas = await ctx.tx
      .select()
      .from(mensalidades)
      .where(eq(mensalidades.fabricaId, input.id))
      .orderBy(desc(mensalidades.competencia))
      .limit(12);
    const abertos = await ctx.tx
      .select({ id: chamados.id, numero: chamados.numero, titulo: chamados.titulo, situacao: chamados.situacao, atualizadoEm: chamados.atualizadoEm })
      .from(chamados)
      .where(and(eq(chamados.empresaId, input.id), sql`${chamados.situacao} <> 'resolvido'`))
      .orderBy(desc(chamados.atualizadoEm));
    const lojas = await ctx.tx
      .select()
      .from(unidades)
      .where(eq(unidades.empresaId, input.id))
      .orderBy(desc(unidades.matriz), unidades.nome);
    return { fabrica, assinatura: assinatura ?? null, pessoas, ultimas, contas, chamados: abertos, unidades: lojas };
  }),

  criarFabrica: doMaster
    .input(
      dadosDaFabrica.extend({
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
      const cnpj = cnpjLimpo(input.cnpj);
      const [mesmoNome] = await ctx.tx.select({ id: empresas.id }).from(empresas).where(eq(sql`lower(${empresas.nome})`, input.nome.toLowerCase()));
      if (mesmoNome) throw new TRPCError({ code: "BAD_REQUEST", message: "Já existe uma fábrica com esse nome." });
      const [mesmoUsuario] = await ctx.tx.select({ id: usuarios.id }).from(usuarios).where(eq(sql`lower(${usuarios.usuario})`, input.admin.usuario));
      if (mesmoUsuario) throw new TRPCError({ code: "BAD_REQUEST", message: "Esse nome de usuário já está em uso. Escolha outro." });

      const [fabrica] = await ctx.tx
        .insert(empresas)
        .values({ nome: input.nome, nomeFantasia: input.nomeFantasia || null, cnpj })
        .returning({ id: empresas.id });
      await ctx.tx.insert(assinaturas).values({ fabricaId: fabrica.id, inicioContrato: hojeISO() });
      // Toda fábrica nasce com a matriz (com o CNPJ da fábrica); as filiais o Master acrescenta depois.
      await ctx.tx.insert(unidades).values({ empresaId: fabrica.id, nome: "Matriz", cnpj, matriz: true });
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
      await anotarNaFabrica(ctx.tx, ctx.pessoa, fabrica.id, "Fábrica", { id: fabrica.id, nome: input.nome }, "Criou");
      await anotarNaFabrica(ctx.tx, ctx.pessoa, fabrica.id, "Usuário", { id: admin.id, nome: input.admin.nome }, "Criou", [["Perfil", null, "Administrador"]]);
      await anotarAcao(ctx.tx, ctx.pessoa, "Criou fábrica", input.nome, fabrica.id);
      // A senha provisória aparece só agora, uma vez; no banco fica só embaralhada.
      // Toda fábrica nova já começa com os 10 perfis-modelo de Usuários e permissões.
      await garantirPerfisModelo(ctx.tx, fabrica.id);
      return { id: fabrica.id, usuario: input.admin.usuario, senhaProvisoria: senha };
    }),

  editarFabrica: doMaster.input(dadosDaFabrica.extend({ id })).mutation(async ({ ctx, input }) => {
    const [antes] = await ctx.tx.select().from(empresas).where(eq(empresas.id, input.id));
    if (!antes) throw new TRPCError({ code: "NOT_FOUND", message: "Fábrica não encontrada." });
    const cnpj = cnpjLimpo(input.cnpj);
    const depois = { nome: input.nome, nomeFantasia: input.nomeFantasia || null, cnpj };
    await ctx.tx.update(empresas).set({ ...depois, atualizadaEm: new Date() }).where(eq(empresas.id, input.id));
    const mudancas: [string, string | null, string | null][] = [];
    if (antes.nome !== depois.nome) mudancas.push(["Razão social", antes.nome, depois.nome]);
    if (antes.nomeFantasia !== depois.nomeFantasia) mudancas.push(["Nome fantasia", antes.nomeFantasia, depois.nomeFantasia]);
    if (antes.cnpj !== depois.cnpj) mudancas.push(["CNPJ", antes.cnpj, depois.cnpj]);
    if (mudancas.length) await anotarNaFabrica(ctx.tx, ctx.pessoa, input.id, "Fábrica", { id: input.id, nome: input.nome }, "Alterou", mudancas);
    return { ok: true };
  }),

  /** Contrato com a plataforma (só o Master vê): plano, valor, vencimento, limite, contato e anotações. */
  salvarAssinatura: doMaster
    .input(
      z.object({
        fabricaId: id,
        plano: textoOpcional(60),
        valorMensal: z.number().min(0, "Valor inválido.").max(9_999_999, "Valor alto demais.").nullable(),
        diaVencimento: z.number().int().min(1, "Dia de 1 a 28.").max(28, "Dia de 1 a 28.").nullable(),
        inicioContrato: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.").nullable(),
        fimContrato: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.").nullable().optional(),
        limiteUsuarios: z.number().int().min(1).max(100_000).nullable(),
        contatoNome: textoOpcional(120),
        contatoEmail: z.email("E-mail inválido.").max(160).nullable().or(z.literal("")),
        contatoTelefone: textoOpcional(30),
        anotacoes: textoOpcional(4000),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [existe] = await ctx.tx.select({ id: empresas.id, nome: empresas.nome }).from(empresas).where(eq(empresas.id, input.fabricaId));
      if (!existe) throw new TRPCError({ code: "NOT_FOUND", message: "Fábrica não encontrada." });
      const valores = {
        plano: input.plano || null,
        valorMensal: input.valorMensal === null ? null : input.valorMensal.toFixed(2),
        diaVencimento: input.diaVencimento,
        inicioContrato: input.inicioContrato,
        fimContrato: input.fimContrato ?? null,
        limiteUsuarios: input.limiteUsuarios,
        contatoNome: input.contatoNome || null,
        contatoEmail: input.contatoEmail || null,
        contatoTelefone: input.contatoTelefone || null,
        anotacoes: input.anotacoes || null,
        atualizadaEm: new Date(),
      };
      await ctx.tx
        .insert(assinaturas)
        .values({ fabricaId: input.fabricaId, ...valores })
        .onConflictDoUpdate({ target: assinaturas.fabricaId, set: valores });
      await anotarAcao(ctx.tx, ctx.pessoa, "Alterou contrato", existe.nome, input.fabricaId);
      return { ok: true };
    }),

  ativarFabrica: doMaster.input(z.object({ id, ativa: z.boolean() })).mutation(async ({ ctx, input }) => {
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
    await anotarNaFabrica(ctx.tx, ctx.pessoa, input.id, "Fábrica", { id: input.id, nome: antes.nome }, "Alterou", [
      ["Situação", antes.ativa ? "Ativa" : "Inativa", input.ativa ? "Ativa" : "Inativa"],
    ]);
    await anotarAcao(ctx.tx, ctx.pessoa, input.ativa ? "Reativou fábrica" : "Desativou fábrica", antes.nome, input.id);
    return { ok: true };
  }),

  /** O Master entra numa fábrica (para suporte). Fica registrado no histórico da fábrica. */
  entrarNaFabrica: doMaster.input(z.object({ id })).mutation(async ({ ctx, input }) => {
    const [fabrica] = await ctx.tx.select({ id: empresas.id, nome: empresas.nome }).from(empresas).where(eq(empresas.id, input.id));
    if (!fabrica) throw new TRPCError({ code: "NOT_FOUND", message: "Fábrica não encontrada." });
    await ctx.tx.update(sessoes).set({ empresaId: fabrica.id, verComoUsuarioId: null, verComoAte: null, unidadeAtual: null }).where(eq(sessoes.id, ctx.pessoa.sessaoId));
    await anotarNaFabrica(ctx.tx, ctx.pessoa, fabrica.id, "Acesso da plataforma", { id: fabrica.id, nome: fabrica.nome }, "Entrou");
    await anotarAcao(ctx.tx, ctx.pessoa, "Entrou na fábrica", fabrica.nome, fabrica.id);
    return { ok: true };
  }),

  /**
   * Unidades da fábrica (matriz e filiais): só o Master cria e edita (decisão de 21/12). CNPJ único no sistema.
   * A matriz não pode ser desativada nem deixar de ser matriz.
   */
  salvarUnidade: doMaster
    .input(
      z.object({
        fabricaId: id,
        id: id.optional(),
        nome: z.string().trim().min(2, "Digite o nome da unidade.").max(LIMITES.unidadeNome, "Nome longo demais."),
        cnpj: z.string().trim().max(18, "CNPJ inválido.").optional().nullable(),
        cidade: textoOpcional(LIMITES.cidade),
        uf: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, "UF com 2 letras.").optional().nullable().or(z.literal("")),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [fabrica] = await ctx.tx.select({ id: empresas.id, nome: empresas.nome }).from(empresas).where(eq(empresas.id, input.fabricaId));
      if (!fabrica) throw new TRPCError({ code: "NOT_FOUND", message: "Fábrica não encontrada." });
      const cnpj = cnpjLimpo(input.cnpj);
      if (cnpj) {
        const [outra] = await ctx.tx.select({ id: unidades.id }).from(unidades).where(eq(unidades.cnpj, cnpj));
        if (outra && outra.id !== input.id) throw new TRPCError({ code: "BAD_REQUEST", message: "Esse CNPJ já está cadastrado em outra unidade." });
      }
      const [mesmoNome] = await ctx.tx
        .select({ id: unidades.id })
        .from(unidades)
        .where(and(eq(unidades.empresaId, input.fabricaId), eq(sql`lower(${unidades.nome})`, input.nome.toLowerCase())));
      if (mesmoNome && mesmoNome.id !== input.id) throw new TRPCError({ code: "BAD_REQUEST", message: "Já existe uma unidade com esse nome nesta fábrica." });
      const dados = { nome: input.nome, cnpj, cidade: input.cidade || null, uf: input.uf || null };
      if (input.id) {
        const [antes] = await ctx.tx.select().from(unidades).where(and(eq(unidades.id, input.id), eq(unidades.empresaId, input.fabricaId)));
        if (!antes) throw new TRPCError({ code: "NOT_FOUND", message: "Unidade não encontrada." });
        await ctx.tx.update(unidades).set({ ...dados, atualizadaEm: new Date() }).where(eq(unidades.id, antes.id));
        const mud: [string, string | null, string | null][] = [];
        if (antes.nome !== dados.nome) mud.push(["Nome", antes.nome, dados.nome]);
        if (antes.cnpj !== dados.cnpj) mud.push(["CNPJ", antes.cnpj, dados.cnpj]);
        if (antes.cidade !== dados.cidade) mud.push(["Cidade", antes.cidade, dados.cidade]);
        if (antes.uf !== dados.uf) mud.push(["UF", antes.uf, dados.uf]);
        if (mud.length) await anotarNaFabrica(ctx.tx, ctx.pessoa, fabrica.id, "Unidade", { id: antes.id, nome: dados.nome }, "Alterou", mud);
        await anotarAcao(ctx.tx, ctx.pessoa, "Alterou unidade", `${fabrica.nome} · ${dados.nome}`, fabrica.id);
        return { id: antes.id };
      }
      const [nova] = await ctx.tx
        .insert(unidades)
        .values({ empresaId: fabrica.id, ...dados, matriz: false })
        .returning({ id: unidades.id });
      await anotarNaFabrica(ctx.tx, ctx.pessoa, fabrica.id, "Unidade", { id: nova.id, nome: dados.nome }, "Criou", [["CNPJ", null, dados.cnpj]]);
      await anotarAcao(ctx.tx, ctx.pessoa, "Criou unidade", `${fabrica.nome} · ${dados.nome}`, fabrica.id);
      return { id: nova.id };
    }),

  ativarUnidade: doMaster.input(z.object({ fabricaId: id, id, ativa: z.boolean() })).mutation(async ({ ctx, input }) => {
    const [antes] = await ctx.tx.select().from(unidades).where(and(eq(unidades.id, input.id), eq(unidades.empresaId, input.fabricaId)));
    if (!antes) throw new TRPCError({ code: "NOT_FOUND", message: "Unidade não encontrada." });
    if (!input.ativa && antes.matriz) throw new TRPCError({ code: "BAD_REQUEST", message: "A matriz não pode ser desativada." });
    await ctx.tx.update(unidades).set({ ativa: input.ativa, atualizadaEm: new Date() }).where(eq(unidades.id, antes.id));
    await anotarNaFabrica(ctx.tx, ctx.pessoa, input.fabricaId, "Unidade", { id: antes.id, nome: antes.nome }, "Alterou", [
      ["Situação", antes.ativa ? "Ativa" : "Inativa", input.ativa ? "Ativa" : "Inativa"],
    ]);
    await anotarAcao(ctx.tx, ctx.pessoa, input.ativa ? "Reativou unidade" : "Desativou unidade", antes.nome, input.fabricaId);
    return { ok: true };
  }),

  voltarAoPainel: doMaster.mutation(async ({ ctx }) => {
    await ctx.tx.update(sessoes).set({ empresaId: null, verComoUsuarioId: null, verComoAte: null, unidadeAtual: null }).where(eq(sessoes.id, ctx.pessoa.sessaoId));
    return { ok: true };
  }),
});
