import { TRPCError } from "@trpc/server";
import { and, asc, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { z } from "zod";
import { LIMITES } from "../../compartilhado/limites";
import { CARTEIRAS, chaveValida, nomeDaChave } from "../../compartilhado/permissoes";
import { FORMATO_DE_USUARIO } from "../../compartilhado/senha";
import { naPlataforma, type Tx } from "../banco/conexao";
import { assinaturas, historico, perfilPermissoes, perfis, sessoes, unidades, usuarioExcecoes, usuarioUnidades, usuarios } from "../banco/esquema";
import { registrar, type Mudanca } from "../historico";
import { excecoesDe, exigirAcao, garantirPerfisModelo } from "../permissoes";
import { embaralharSenha, senhaProvisoria } from "../senha";
import { encerrarOutrasSessoes } from "../sessao";
import { naFabrica, roteador, type NaFabrica } from "../trpc";

/**
 * Usuários do sistema (antes Suporte › Usuários e permissões; o Suporte ficou só do Master, 20/12/2026). Tudo aqui exige a ação
 * "Criar usuários e mudar permissões" (o administrador da fábrica tem). Toda leitura e gravação fica
 * presa à fábrica da pessoa (filtro no programa + tranca no banco) e toda mudança vai para o histórico.
 */
const id = z.number().int().positive();
const ONDE = "Usuários do sistema";
/** "Ver o sistema como" do administrador dura no máximo 1 hora e só deixa olhar. */
export const VER_COMO_ADMIN_MINUTOS = 60;
const regrasEntrada = z
  .record(z.string().max(200), z.boolean())
  .refine(r => Object.keys(r).length <= 1000, "Permissões demais.")
  .refine(r => Object.keys(r).every(chaveValida), "Permissão desconhecida.");

const gerir = naFabrica.use(async ({ ctx, next }) => {
  await exigirAcao(ctx.tx, ctx.pessoa, "gerirUsuarios");
  return next();
});

const quem = (ctx: NaFabrica) => ({ empresaId: ctx.pessoa.empresaId, usuarioId: ctx.pessoa.verComo?.masterId ?? ctx.pessoa.id, usuarioNome: ctx.pessoa.nome });

async function perfilDaFabrica(tx: Tx, empresaId: number, perfilId: number) {
  const [p] = await tx.select().from(perfis).where(and(eq(perfis.id, perfilId), eq(perfis.empresaId, empresaId)));
  if (!p) throw new TRPCError({ code: "NOT_FOUND", message: "Perfil não encontrado." });
  return p;
}

async function pessoaDaFabrica(tx: Tx, empresaId: number, usuarioId: number) {
  const [u] = await tx.select().from(usuarios).where(and(eq(usuarios.id, usuarioId), eq(usuarios.empresaId, empresaId)));
  if (!u || u.papel === "master") throw new TRPCError({ code: "NOT_FOUND", message: "Pessoa não encontrada." });
  return u;
}

/** Troca o conjunto de regras (perfil ou exceções) e devolve o que mudou, para o histórico. */
function diferencas(antes: Record<string, boolean>, depois: Record<string, boolean>): Mudanca[] {
  const chaves = new Set([...Object.keys(antes), ...Object.keys(depois)]);
  const txt = (v: boolean | undefined) => (v === undefined ? null : v ? "Autoriza" : "Não autoriza");
  return [...chaves].filter(k => antes[k] !== depois[k]).slice(0, 60).map(k => [nomeDaChave(k), txt(antes[k]), txt(depois[k])]);
}

const dadosDaPessoa = z.object({
  nome: z.string().trim().min(2, "Digite o nome.").max(LIMITES.nome, "Nome longo demais."),
  email: z.email("E-mail inválido.").max(LIMITES.email).optional().or(z.literal("")),
  setor: z.string().trim().max(LIMITES.setor, "Setor longo demais.").optional().or(z.literal("")),
  celular: z.string().trim().max(LIMITES.celular, "Celular longo demais.").optional().or(z.literal("")),
  perfilId: id.nullable(),
  excecoes: regrasEntrada,
  /** Unidades (matriz/filiais) que a pessoa vê: todas (inclusive as futuras) ou só as marcadas. */
  todasUnidades: z.boolean().default(true),
  unidades: z.array(id).max(500).default([]),
});

/** Nomes das unidades que a pessoa vê, para o histórico ("Todas" ou a lista). */
async function textoDasUnidades(tx: Tx, empresaId: number, todas: boolean, ids: number[]) {
  if (todas) return "Todas";
  if (!ids.length) return "Nenhuma";
  const l = await tx.select({ nome: unidades.nome }).from(unidades).where(and(eq(unidades.empresaId, empresaId), inArray(unidades.id, ids)));
  return l.map(u => u.nome).sort().join(", ");
}

async function unidadesDaPessoa(tx: Tx, empresaId: number, usuarioId: number) {
  return (
    await tx
      .select({ id: usuarioUnidades.unidadeId })
      .from(usuarioUnidades)
      .where(and(eq(usuarioUnidades.empresaId, empresaId), eq(usuarioUnidades.usuarioId, usuarioId)))
  ).map(l => l.id);
}

/** Grava as unidades da pessoa. Cada uma precisa ser desta fábrica (o banco também confere pela ligação composta). */
async function gravarUnidades(tx: Tx, empresaId: number, usuarioId: number, todas: boolean, ids: number[]) {
  const unicas = [...new Set(ids)];
  if (!todas) {
    if (!unicas.length) throw new TRPCError({ code: "BAD_REQUEST", message: "Marque pelo menos uma unidade (ou escolha Todas)." });
    const daqui = await tx.select({ id: unidades.id }).from(unidades).where(and(eq(unidades.empresaId, empresaId), inArray(unidades.id, unicas)));
    if (daqui.length !== unicas.length) throw new TRPCError({ code: "NOT_FOUND", message: "Unidade não encontrada." });
  }
  await tx.update(usuarios).set({ todasUnidades: todas }).where(and(eq(usuarios.id, usuarioId), eq(usuarios.empresaId, empresaId)));
  await tx.delete(usuarioUnidades).where(and(eq(usuarioUnidades.empresaId, empresaId), eq(usuarioUnidades.usuarioId, usuarioId)));
  if (!todas) await tx.insert(usuarioUnidades).values(unicas.map(unidadeId => ({ empresaId, usuarioId, unidadeId })));
}

export const rotasDeUsuarios = roteador({
  /** Unidades da fábrica (matriz e filiais), para escolher o que cada pessoa vê. Quem cadastra é o Master. */
  unidades: gerir.query(({ ctx }) =>
    ctx.tx
      .select({ id: unidades.id, nome: unidades.nome, cnpj: unidades.cnpj, cidade: unidades.cidade, uf: unidades.uf, matriz: unidades.matriz, ativa: unidades.ativa })
      .from(unidades)
      .where(eq(unidades.empresaId, ctx.pessoa.empresaId))
      .orderBy(desc(unidades.matriz), asc(unidades.nome)),
  ),

  /** Perfis (modelos) da fábrica, com quantas pessoas usam cada um. Cria os 10 modelos na primeira vez. */
  perfis: gerir.query(async ({ ctx }) => {
    await garantirPerfisModelo(ctx.tx, ctx.pessoa.empresaId);
    return ctx.tx
      .select({
        id: perfis.id,
        nome: perfis.nome,
        descricao: perfis.descricao,
        carteira: perfis.carteira,
        modelo: perfis.modelo,
        pessoas: sql<number>`(select count(*)::int from ${usuarios} u where u.perfil_id = "perfis"."id" and u.empresa_id = "perfis"."empresa_id")`,
      })
      .from(perfis)
      .where(eq(perfis.empresaId, ctx.pessoa.empresaId))
      .orderBy(asc(perfis.id));
  }),

  perfil: gerir.input(z.object({ id })).query(async ({ ctx, input }) => {
    const p = await perfilDaFabrica(ctx.tx, ctx.pessoa.empresaId, input.id);
    const regras = await ctx.tx
      .select({ chave: perfilPermissoes.chave, autoriza: perfilPermissoes.autoriza })
      .from(perfilPermissoes)
      .where(and(eq(perfilPermissoes.empresaId, ctx.pessoa.empresaId), eq(perfilPermissoes.perfilId, p.id)));
    const pessoas = await ctx.tx
      .select({ id: usuarios.id, nome: usuarios.nome, ativo: usuarios.ativo })
      .from(usuarios)
      .where(and(eq(usuarios.empresaId, ctx.pessoa.empresaId), eq(usuarios.perfilId, p.id)))
      .orderBy(asc(usuarios.nome));
    // Chave que saiu do catálogo (ex.: o antigo Suporte) é ignorada, para não travar o salvar.
    return { ...p, regras: Object.fromEntries(regras.filter(r => chaveValida(r.chave)).map(r => [r.chave, r.autoriza])), pessoas };
  }),

  /** Cria (ou altera) um perfil com as regras escolhidas. Mudar um perfil muda para todos que o usam. */
  salvarPerfil: gerir
    .input(
      z.object({
        id: id.optional(),
        nome: z.string().trim().min(2, "Dê um nome ao perfil.").max(LIMITES.perfilNome, "Nome longo demais."),
        descricao: z.string().trim().max(LIMITES.perfilDescricao, "Descrição longa demais.").optional().or(z.literal("")),
        carteira: z.number().int().min(0).max(2),
        regras: regrasEntrada,
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const empresaId = ctx.pessoa.empresaId;
      const [mesmoNome] = await ctx.tx
        .select({ id: perfis.id })
        .from(perfis)
        .where(and(eq(perfis.empresaId, empresaId), eq(sql`lower(${perfis.nome})`, input.nome.toLowerCase())));
      if (mesmoNome && mesmoNome.id !== input.id) throw new TRPCError({ code: "BAD_REQUEST", message: "Já existe um perfil com esse nome." });
      let perfilId = input.id;
      let antes: Record<string, boolean> = {};
      const mudancas: Mudanca[] = [];
      if (perfilId) {
        const atual = await perfilDaFabrica(ctx.tx, empresaId, perfilId);
        const linhas = await ctx.tx
          .select({ chave: perfilPermissoes.chave, autoriza: perfilPermissoes.autoriza })
          .from(perfilPermissoes)
          .where(and(eq(perfilPermissoes.empresaId, empresaId), eq(perfilPermissoes.perfilId, perfilId)));
        antes = Object.fromEntries(linhas.map(l => [l.chave, l.autoriza]));
        if (atual.nome !== input.nome) mudancas.push(["Nome", atual.nome, input.nome]);
        if (atual.carteira !== input.carteira) mudancas.push(["Clientes que enxerga", CARTEIRAS[atual.carteira], CARTEIRAS[input.carteira]]);
        await ctx.tx
          .update(perfis)
          .set({ nome: input.nome, descricao: input.descricao || null, carteira: input.carteira, atualizadoEm: new Date() })
          .where(and(eq(perfis.id, perfilId), eq(perfis.empresaId, empresaId)));
        await ctx.tx.delete(perfilPermissoes).where(and(eq(perfilPermissoes.empresaId, empresaId), eq(perfilPermissoes.perfilId, perfilId)));
      } else {
        const [novo] = await ctx.tx
          .insert(perfis)
          .values({ empresaId, nome: input.nome, descricao: input.descricao || null, carteira: input.carteira })
          .returning({ id: perfis.id });
        perfilId = novo.id;
      }
      const regras = Object.entries(input.regras);
      if (regras.length) await ctx.tx.insert(perfilPermissoes).values(regras.map(([chave, autoriza]) => ({ empresaId, perfilId: perfilId!, chave, autoriza })));
      await registrar(ctx.tx, quem(ctx), "Permissão", { id: `perfil-${perfilId}`, nome: `Perfil ${input.nome}` }, input.id ? "Alterou" : "Criou", [...mudancas, ...diferencas(antes, input.regras)], ONDE);
      return { ok: true, id: perfilId };
    }),

  /** Apaga um perfil que ninguém usa (com gente usando, o banco também recusa). */
  apagarPerfil: gerir.input(z.object({ id })).mutation(async ({ ctx, input }) => {
    const p = await perfilDaFabrica(ctx.tx, ctx.pessoa.empresaId, input.id);
    const [{ n }] = await ctx.tx
      .select({ n: sql<number>`count(*)::int` })
      .from(usuarios)
      .where(and(eq(usuarios.empresaId, ctx.pessoa.empresaId), eq(usuarios.perfilId, p.id)));
    if (n > 0) throw new TRPCError({ code: "BAD_REQUEST", message: `Este perfil está em uso por ${n} pessoa(s). Troque o perfil delas antes.` });
    await ctx.tx.delete(perfis).where(and(eq(perfis.id, p.id), eq(perfis.empresaId, ctx.pessoa.empresaId)));
    await registrar(ctx.tx, quem(ctx), "Permissão", { id: `perfil-${p.id}`, nome: `Perfil ${p.nome}` }, "Excluiu", [], ONDE);
    return { ok: true };
  }),

  /** Lista de pessoas (a tela começa vazia e só busca depois do Filtrar). Teto de 500. */
  pessoas: gerir
    .input(
      z.object({
        busca: z.string().trim().max(120).optional(),
        perfilId: id.optional(),
        setor: z.string().trim().max(LIMITES.setor).optional(),
        situacao: z.enum(["ativos", "inativos", "todos"]).default("ativos"),
      }),
    )
    .query(async ({ ctx, input }) => {
      const filtros = [eq(usuarios.empresaId, ctx.pessoa.empresaId)];
      if (input.busca) {
        const termo = `%${input.busca.replace(/[%_\\]/g, "\\$&")}%`;
        filtros.push(or(ilike(usuarios.nome, termo), ilike(usuarios.usuario, termo), ilike(usuarios.email, termo))!);
      }
      if (input.perfilId) filtros.push(eq(usuarios.perfilId, input.perfilId));
      if (input.setor) filtros.push(eq(usuarios.setor, input.setor));
      if (input.situacao !== "todos") filtros.push(eq(usuarios.ativo, input.situacao === "ativos"));
      const linhas = await ctx.tx
        .select({
          id: usuarios.id,
          nome: usuarios.nome,
          usuario: usuarios.usuario,
          email: usuarios.email,
          setor: usuarios.setor,
          papel: usuarios.papel,
          ativo: usuarios.ativo,
          perfilId: usuarios.perfilId,
          perfilNome: perfis.nome,
          todasUnidades: usuarios.todasUnidades,
          unidades: sql<string | null>`(select string_agg(un.nome, ', ' order by un.matriz desc, un.nome) from ${usuarioUnidades} uu
            join ${unidades} un on un.id = uu.unidade_id and un.empresa_id = uu.empresa_id
            where uu.usuario_id = ${usuarios.id} and uu.empresa_id = ${usuarios.empresaId})`,
          excecoes: sql<number>`(select count(*)::int from ${usuarioExcecoes} e where e.usuario_id = ${usuarios.id} and e.empresa_id = ${usuarios.empresaId})`,
        })
        .from(usuarios)
        .leftJoin(perfis, and(eq(perfis.id, usuarios.perfilId), eq(perfis.empresaId, usuarios.empresaId)))
        .where(and(...filtros))
        .orderBy(asc(usuarios.nome))
        .limit(501);
      return { linhas: linhas.slice(0, 500), passouDoTeto: linhas.length > 500 };
    }),

  pessoa: gerir.input(z.object({ id })).query(async ({ ctx, input }) => {
    const u = await pessoaDaFabrica(ctx.tx, ctx.pessoa.empresaId, input.id);
    const ultimas = await ctx.tx
      .select({ id: historico.id, quando: historico.quando, usuarioNome: historico.usuarioNome, acao: historico.acao, mudancas: historico.mudancas })
      .from(historico)
      .where(and(eq(historico.empresaId, ctx.pessoa.empresaId), eq(historico.registroId, `usuario-${u.id}`)))
      .orderBy(desc(historico.quando))
      .limit(30);
    return {
      id: u.id,
      nome: u.nome,
      usuario: u.usuario,
      email: u.email,
      setor: u.setor,
      celular: u.celular,
      papel: u.papel,
      ativo: u.ativo,
      perfilId: u.perfilId,
      criadoEm: u.criadoEm,
      ehVoce: u.id === ctx.pessoa.id,
      excecoes: await excecoesDe(ctx.tx, ctx.pessoa.empresaId, u.id),
      todasUnidades: u.papel !== "usuario" || u.todasUnidades,
      unidades: await unidadesDaPessoa(ctx.tx, ctx.pessoa.empresaId, u.id),
      historico: ultimas,
    };
  }),

  /** Pessoa nova: senha provisória aparece uma vez (troca obrigatória no 1º acesso). Respeita o limite do contrato. */
  criarPessoa: gerir
    .input(dadosDaPessoa.extend({ usuario: z.string().trim().toLowerCase().regex(FORMATO_DE_USUARIO, "Usuário: 3 a 60 letras minúsculas, números, ponto, hífen ou sublinhado.") }))
    .mutation(async ({ ctx, input }) => {
      const empresaId = ctx.pessoa.empresaId;
      if (input.perfilId === null) throw new TRPCError({ code: "BAD_REQUEST", message: "Escolha o perfil da pessoa." });
      const perfil = await perfilDaFabrica(ctx.tx, empresaId, input.perfilId);
      // O limite de usuários é do contrato (dado da plataforma): só a leitura desse número, desta fábrica.
      const [contrato] = await naPlataforma(tx => tx.select({ limite: assinaturas.limiteUsuarios }).from(assinaturas).where(eq(assinaturas.fabricaId, empresaId)));
      const [{ n }] = await ctx.tx
        .select({ n: sql<number>`count(*)::int` })
        .from(usuarios)
        .where(and(eq(usuarios.empresaId, empresaId), eq(usuarios.ativo, true)));
      if (contrato?.limite && n >= contrato.limite) {
        throw new TRPCError({ code: "BAD_REQUEST", message: `O contrato da sua empresa permite ${contrato.limite} usuários ativos. Fale com o suporte para aumentar.` });
      }
      const [mesmo] = await ctx.tx.select({ id: usuarios.id }).from(usuarios).where(eq(sql`lower(${usuarios.usuario})`, input.usuario));
      if (mesmo) throw new TRPCError({ code: "BAD_REQUEST", message: "Esse nome de usuário já está em uso. Escolha outro." });
      const senha = senhaProvisoria();
      const [novo] = await ctx.tx
        .insert(usuarios)
        .values({
          empresaId,
          nome: input.nome,
          usuario: input.usuario,
          email: input.email || null,
          setor: input.setor || null,
          celular: input.celular || null,
          papel: "usuario",
          perfilId: perfil.id,
          senhaHash: await embaralharSenha(senha),
          trocarSenha: true,
        })
        .returning({ id: usuarios.id });
      const excecoes = Object.entries(input.excecoes);
      if (excecoes.length) await ctx.tx.insert(usuarioExcecoes).values(excecoes.map(([chave, autoriza]) => ({ empresaId, usuarioId: novo.id, chave, autoriza })));
      await gravarUnidades(ctx.tx, empresaId, novo.id, input.todasUnidades, input.unidades);
      const ve = await textoDasUnidades(ctx.tx, empresaId, input.todasUnidades, input.unidades);
      await registrar(ctx.tx, quem(ctx), "Permissão", { id: `usuario-${novo.id}`, nome: input.nome }, "Criou", [["Perfil", null, perfil.nome], ["Unidades que vê", null, ve], ...diferencas({}, input.excecoes)], ONDE);
      return { ok: true, id: novo.id, usuario: input.usuario, senhaProvisoria: senha };
    }),

  /** Dados, perfil e exceções da pessoa. Ninguém muda o próprio perfil; administrador não tem perfil (pode tudo). */
  salvarPessoa: gerir.input(dadosDaPessoa.extend({ id })).mutation(async ({ ctx, input }) => {
    const empresaId = ctx.pessoa.empresaId;
    const u = await pessoaDaFabrica(ctx.tx, empresaId, input.id);
    const mudancas: Mudanca[] = [];
    for (const [campo, rotulo] of [["nome", "Nome"], ["email", "E-mail"], ["setor", "Setor"], ["celular", "Celular"]] as const) {
      const antes = u[campo] ?? "", depois = input[campo] ?? "";
      if (antes !== depois) mudancas.push([rotulo, antes || null, depois || null]);
    }
    let perfilId = u.perfilId;
    if (u.papel === "usuario") {
      if (input.perfilId === null) throw new TRPCError({ code: "BAD_REQUEST", message: "Escolha o perfil da pessoa." });
      if (input.perfilId !== u.perfilId) {
        if (u.id === ctx.pessoa.id) throw new TRPCError({ code: "BAD_REQUEST", message: "Você não pode mudar o seu próprio perfil." });
        const novo = await perfilDaFabrica(ctx.tx, empresaId, input.perfilId);
        const velho = u.perfilId ? await perfilDaFabrica(ctx.tx, empresaId, u.perfilId) : null;
        mudancas.push(["Perfil", velho?.nome ?? null, novo.nome]);
        perfilId = novo.id;
      }
    }
    await ctx.tx
      .update(usuarios)
      .set({ nome: input.nome, email: input.email || null, setor: input.setor || null, celular: input.celular || null, perfilId, atualizadoEm: new Date() })
      .where(and(eq(usuarios.id, u.id), eq(usuarios.empresaId, empresaId)));
    if (u.papel === "usuario") {
      const antes = await excecoesDe(ctx.tx, empresaId, u.id);
      const mudouRegras = diferencas(antes, input.excecoes);
      if (u.id === ctx.pessoa.id && mudouRegras.length) throw new TRPCError({ code: "BAD_REQUEST", message: "Você não pode mudar as suas próprias permissões." });
      mudancas.push(...mudouRegras);
      await ctx.tx.delete(usuarioExcecoes).where(and(eq(usuarioExcecoes.empresaId, empresaId), eq(usuarioExcecoes.usuarioId, u.id)));
      const excecoes = Object.entries(input.excecoes);
      if (excecoes.length) await ctx.tx.insert(usuarioExcecoes).values(excecoes.map(([chave, autoriza]) => ({ empresaId, usuarioId: u.id, chave, autoriza })));
      // Unidades que vê (o administrador vê sempre todas).
      const antesIds = await unidadesDaPessoa(ctx.tx, empresaId, u.id);
      const antesTxt = await textoDasUnidades(ctx.tx, empresaId, u.todasUnidades, antesIds);
      const depoisTxt = await textoDasUnidades(ctx.tx, empresaId, input.todasUnidades, input.unidades);
      const chave = (t: boolean, l: number[]) => (t ? "*" : [...new Set(l)].sort((x, y) => x - y).join(","));
      if (chave(u.todasUnidades, antesIds) !== chave(input.todasUnidades, input.unidades)) {
        if (u.id === ctx.pessoa.id) throw new TRPCError({ code: "BAD_REQUEST", message: "Você não pode mudar as suas próprias unidades." });
        await gravarUnidades(ctx.tx, empresaId, u.id, input.todasUnidades, input.unidades);
        mudancas.push(["Unidades que vê", antesTxt, depoisTxt]);
      }
    }
    if (mudancas.length) await registrar(ctx.tx, quem(ctx), "Permissão", { id: `usuario-${u.id}`, nome: input.nome }, "Alterou", mudancas, ONDE);
    return { ok: true };
  }),

  /** Senha provisória nova (aparece uma vez), troca obrigatória e todos os aparelhos da pessoa saem. */
  redefinirSenha: gerir.input(z.object({ id })).mutation(async ({ ctx, input }) => {
    const u = await pessoaDaFabrica(ctx.tx, ctx.pessoa.empresaId, input.id);
    if (u.id === ctx.pessoa.id) throw new TRPCError({ code: "BAD_REQUEST", message: "Para trocar a sua senha, use o seu perfil (canto de cima)." });
    const senha = senhaProvisoria();
    await ctx.tx
      .update(usuarios)
      .set({ senhaHash: await embaralharSenha(senha), trocarSenha: true, senhaAlteradaEm: new Date() })
      .where(and(eq(usuarios.id, u.id), eq(usuarios.empresaId, ctx.pessoa.empresaId)));
    await naPlataforma(tx => encerrarOutrasSessoes(tx, u.id, null));
    await registrar(ctx.tx, quem(ctx), "Permissão", { id: `usuario-${u.id}`, nome: u.nome }, "Alterou", [["Senha", null, "provisória nova (aparelhos desconectados)"]], ONDE);
    return { ok: true, usuario: u.usuario, senhaProvisoria: senha };
  }),

  /** Desativar (não apaga nada do histórico) ou reativar. Ninguém desativa a si mesmo. */
  ativar: gerir.input(z.object({ id, ativo: z.boolean() })).mutation(async ({ ctx, input }) => {
    const u = await pessoaDaFabrica(ctx.tx, ctx.pessoa.empresaId, input.id);
    if (u.id === ctx.pessoa.id) throw new TRPCError({ code: "BAD_REQUEST", message: "Você não pode desativar o seu próprio usuário." });
    if (u.ativo === input.ativo) return { ok: true };
    await ctx.tx.update(usuarios).set({ ativo: input.ativo, atualizadoEm: new Date() }).where(and(eq(usuarios.id, u.id), eq(usuarios.empresaId, ctx.pessoa.empresaId)));
    if (!input.ativo) await naPlataforma(tx => encerrarOutrasSessoes(tx, u.id, null));
    await registrar(ctx.tx, quem(ctx), "Permissão", { id: `usuario-${u.id}`, nome: u.nome }, "Alterou", [["Situação", input.ativo ? "Inativo" : "Ativo", input.ativo ? "Ativo" : "Inativo"]], ONDE);
    return { ok: true };
  }),

  /** "Ver o sistema como" a pessoa: só olhar, 1 hora, fica no histórico. Só o administrador da fábrica. */
  verComo: gerir.input(z.object({ id })).mutation(async ({ ctx, input }) => {
    if (ctx.pessoa.papel !== "admin" || ctx.pessoa.verComo) throw new TRPCError({ code: "FORBIDDEN", message: "Só o administrador da fábrica pode ver o sistema como outra pessoa." });
    const u = await pessoaDaFabrica(ctx.tx, ctx.pessoa.empresaId, input.id);
    if (u.id === ctx.pessoa.id || !u.ativo) throw new TRPCError({ code: "BAD_REQUEST", message: "Escolha outra pessoa ativa." });
    const ate = new Date(Date.now() + VER_COMO_ADMIN_MINUTOS * 60_000);
    await naPlataforma(tx => tx.update(sessoes).set({ verComoUsuarioId: u.id, verComoAte: ate }).where(eq(sessoes.id, ctx.pessoa.sessaoId)));
    await registrar(ctx.tx, quem(ctx), "Usuário", { id: `usuario-${u.id}`, nome: u.nome }, "Entrou", [["Ver o sistema como", "desligado", "ligado (1 hora, só olhar)"]], ONDE);
    return { ok: true };
  }),

});
