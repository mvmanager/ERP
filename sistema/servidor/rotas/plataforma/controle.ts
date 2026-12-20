import { and, desc, eq, gte, ilike, isNull, lte, or, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { acoesDaPlataforma, ajustesDaPlataforma, assinaturas, avisosAoDono, versoes, chamados, comunicados, empresas, errosDoSistema, historico, mensalidades, sessoes, tentativasDeEntrada, usuarios } from "../../banco/esquema";
import { doMaster, roteador } from "../../trpc";
import type { Tx } from "../../banco/conexao";
import { anotarAcao, DIA_MS, hojeISO } from "./comum";
import { conferirSeparacao } from "./separacao";

/** Limites do alarme de tentativa de invasão (última hora). Fáceis de ajustar e testados. */
export const ALARME = { senhasErradasTotal: 20, senhasErradasMesmoUsuario: 10, negadosTotal: 20, negadosMesmaPessoa: 10 };
const TETO_DA_LISTA = 500;

export function alarmeTocando(c: { erradas: number; maxPorUsuario: number; negados: number; maxPorPessoa: number }) {
  return (
    c.erradas >= ALARME.senhasErradasTotal ||
    c.maxPorUsuario >= ALARME.senhasErradasMesmoUsuario ||
    c.negados >= ALARME.negadosTotal ||
    c.maxPorPessoa >= ALARME.negadosMesmaPessoa
  );
}

/** Situação do alarme: só conta o que aconteceu DEPOIS do último "Ciente". */
async function situacaoDoAlarme(tx: Tx) {
  const [ciente] = await tx.select().from(ajustesDaPlataforma).where(eq(ajustesDaPlataforma.chave, "alarme_ciente_em"));
  const umaHora = new Date(Date.now() - 3600_000);
  const desde = ciente && new Date(ciente.valor) > umaHora ? new Date(ciente.valor) : umaHora;
  const porUsuario = await tx
    .select({ usuario: tentativasDeEntrada.usuarioDigitado, n: sql<number>`count(*)::int` })
    .from(tentativasDeEntrada)
    .where(and(eq(tentativasDeEntrada.deuCerto, false), sql`${tentativasDeEntrada.quando} > ${desde.toISOString()}`))
    .groupBy(tentativasDeEntrada.usuarioDigitado)
    .orderBy(sql`count(*) desc`);
  const porPessoa = await tx
    .select({ usuarioId: errosDoSistema.usuarioId, n: sql<number>`sum(${errosDoSistema.quantidade})::int` })
    .from(errosDoSistema)
    .where(and(eq(errosDoSistema.tipo, "acesso_negado"), sql`${errosDoSistema.ultimaVez} > ${desde.toISOString()}`))
    .groupBy(errosDoSistema.usuarioId);
  const contas = {
    erradas: porUsuario.reduce((s, x) => s + x.n, 0),
    maxPorUsuario: porUsuario[0]?.n ?? 0,
    negados: porPessoa.reduce((s, x) => s + x.n, 0),
    maxPorPessoa: Math.max(0, ...porPessoa.map(x => x.n)),
  };
  return { tocando: alarmeTocando(contas), desde, ...contas, maisTentados: porUsuario.slice(0, 10) };
}

/** Centro de controle: números ao vivo, registro de ações, erros, segurança e saúde. */
export const rotasDeControle = roteador({
  /** Os números dos quadradinhos do painel. */
  resumo: doMaster.query(async ({ ctx }) => {
    const hoje = hojeISO();
    const comp = hoje.slice(0, 7);
    const [f] = await ctx.tx
      .select({
        total: sql<number>`count(*)::int`,
        ativas: sql<number>`count(*) filter (where ${empresas.ativa})::int`,
        paradas: sql<number>`count(*) filter (where ${empresas.ativa} and coalesce((select max(s.ultimo_uso) from sessoes s join usuarios u on u.id = s.usuario_id where u.empresa_id = ${empresas}.id), ${empresas.criadaEm}) < now() - interval '7 days')::int`,
      })
      .from(empresas);
    const [u] = await ctx.tx
      .select({
        ativos: sql<number>`count(*) filter (where ${usuarios.ativo} and ${usuarios.papel} <> 'master')::int`,
        hoje: sql<number>`(select count(distinct s.usuario_id)::int from sessoes s join usuarios x on x.id = s.usuario_id where x.papel <> 'master' and s.ultimo_uso >= date_trunc('day', now()))`,
        agora: sql<number>`(select count(distinct s.usuario_id)::int from sessoes s join usuarios x on x.id = s.usuario_id where x.papel <> 'master' and s.encerrada_em is null and s.ultimo_uso > now() - interval '15 minutes')`,
      })
      .from(usuarios);
    const [m] = await ctx.tx
      .select({
        previsto: sql<string>`coalesce(sum(${mensalidades.valor}) filter (where ${mensalidades.competencia} = ${comp}), 0)::text`,
        recebido: sql<string>`coalesce(sum(${mensalidades.valor}) filter (where ${mensalidades.competencia} = ${comp} and ${mensalidades.pagoEm} is not null), 0)::text`,
        atrasadas: sql<number>`count(*) filter (where ${mensalidades.pagoEm} is null and ${mensalidades.vencimento} < ${hoje})::int`,
        valorAtrasado: sql<string>`coalesce(sum(${mensalidades.valor}) filter (where ${mensalidades.pagoEm} is null and ${mensalidades.vencimento} < ${hoje}), 0)::text`,
      })
      .from(mensalidades);
    const [e] = await ctx.tx
      .select({
        pendentes: sql<number>`count(*) filter (where not ${errosDoSistema.resolvido} and ${errosDoSistema.tipo} <> 'acesso_negado')::int`,
        negados24h: sql<number>`coalesce(sum(${errosDoSistema.quantidade}) filter (where ${errosDoSistema.tipo} = 'acesso_negado' and ${errosDoSistema.ultimaVez} > now() - interval '24 hours'), 0)::int`,
      })
      .from(errosDoSistema);
    const [t] = await ctx.tx
      .select({ erradas24h: sql<number>`count(*)::int` })
      .from(tentativasDeEntrada)
      .where(and(eq(tentativasDeEntrada.deuCerto, false), sql`${tentativasDeEntrada.quando} > now() - interval '24 hours'`));
    const [h] = await ctx.tx
      .select({ hoje: sql<number>`count(*)::int` })
      .from(historico)
      .where(sql`${historico.quando} >= date_trunc('day', now())`);
    const [c] = await ctx.tx
      .select({
        abertos: sql<number>`count(*) filter (where ${chamados.situacao} <> 'resolvido')::int`,
        semResposta: sql<number>`count(*) filter (where ${chamados.situacao} = 'aberto')::int`,
      })
      .from(chamados);
    const [co] = await ctx.tx
      .select({ ativos: sql<number>`count(*)::int` })
      .from(comunicados)
      .where(and(lte(comunicados.inicio, new Date()), or(isNull(comunicados.fim), gte(comunicados.fim, new Date()))));
    const inicio = performance.now();
    await ctx.tx.execute(sql`select 1`);
    const bancoMs = Math.round((performance.now() - inicio) * 10) / 10;
    const alarme = await situacaoDoAlarme(ctx.tx);
    const separacao = await conferirSeparacao(ctx.tx);
    const [av] = await ctx.tx.select({ naoLidos: sql<number>`count(*) filter (where ${avisosAoDono.lidoEm} is null)::int` }).from(avisosAoDono);
    const [ct] = await ctx.tx
      .select({ vencendo: sql<number>`count(*)::int` })
      .from(assinaturas)
      .where(sql`${assinaturas.fimContrato} between ${hoje} and ${new Date(Date.now() + 60 * DIA_MS).toISOString().slice(0, 10)}`);
    const [ultimaVersao] = await ctx.tx.select({ versao: versoes.versao, publicadaEm: versoes.publicadaEm }).from(versoes).orderBy(desc(versoes.publicadaEm)).limit(1);
    return { avisosNaoLidos: av.naoLidos, contratosVencendo: ct.vencendo, ultimaVersao: ultimaVersao ?? null, separacao: { tudoCerto: separacao.tudoCerto, problemas: separacao.itens.filter(i => !i.ok).length, itens: separacao.itens.length }, fabricas: f, usuarios: u, mensalidades: m, erros: e, entradasErradas24h: t.erradas24h, alteracoesHoje: h.hoje, chamados: c, comunicadosAtivos: co.ativos, bancoMs, alarme };
  }),

  /** Registro de ações: o que as pessoas criaram e alteraram, em todas as fábricas, com filtros. */
  registroDeAcoes: doMaster
    .input(
      z.object({
        fabricaId: z.number().int().positive().optional(),
        texto: z.string().trim().max(60).optional(),
        desde: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        ate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        /** Só o que os administradores fizeram em Usuários do sistema (pessoas, perfis, permissões, ver como). */
        soUsuariosDoSistema: z.boolean().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const desde = input.desde ? new Date(input.desde + "T00:00:00") : new Date(Date.now() - 7 * DIA_MS);
      const ate = input.ate ? new Date(input.ate + "T23:59:59.999") : new Date();
      const filtros: SQL[] = [gte(historico.quando, desde), lte(historico.quando, ate)];
      if (input.fabricaId) filtros.push(eq(historico.empresaId, input.fabricaId));
      if (input.soUsuariosDoSistema) filtros.push(eq(historico.onde, "Usuários do sistema"));
      if (input.texto) {
        const t = `%${input.texto.replace(/[%_\\]/g, "\\$&")}%`;
        filtros.push(or(ilike(historico.usuarioNome, t), ilike(historico.tipo, t), ilike(historico.registroNome, t))!);
      }
      const linhas = await ctx.tx
        .select({
          id: historico.id,
          quando: historico.quando,
          fabrica: sql<string>`coalesce(${empresas.nomeFantasia}, ${empresas.nome})`,
          pessoa: historico.usuarioNome,
          tipo: historico.tipo,
          registro: historico.registroNome,
          acao: historico.acao,
          mudancas: historico.mudancas,
          onde: historico.onde,
        })
        .from(historico)
        .innerJoin(empresas, eq(empresas.id, historico.empresaId))
        .where(and(...filtros))
        .orderBy(desc(historico.quando))
        .limit(TETO_DA_LISTA + 1);
      return { linhas: linhas.slice(0, TETO_DA_LISTA), cortada: linhas.length > TETO_DA_LISTA };
    }),

  /** Entradas no sistema (cada aparelho que entrou), com fábrica, pessoa, aparelho e se ainda está conectado. */
  entradas: doMaster.input(z.object({ fabricaId: z.number().int().positive().optional() })).query(async ({ ctx, input }) => {
    return ctx.tx
      .select({
        id: sessoes.id,
        criadaEm: sessoes.criadaEm,
        ultimoUso: sessoes.ultimoUso,
        encerradaEm: sessoes.encerradaEm,
        aparelho: sessoes.aparelho,
        ip: sessoes.ip,
        pessoa: usuarios.nome,
        usuario: usuarios.usuario,
        papel: usuarios.papel,
        fabrica: sql<string | null>`(select coalesce(e.nome_fantasia, e.nome) from empresas e where e.id = ${usuarios.empresaId})`,
      })
      .from(sessoes)
      .innerJoin(usuarios, eq(usuarios.id, sessoes.usuarioId))
      .where(input.fabricaId ? eq(usuarios.empresaId, input.fabricaId) : undefined)
      .orderBy(desc(sessoes.criadaEm))
      .limit(300);
  }),

  encerrarSessao: doMaster.input(z.object({ id: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
    await ctx.tx.update(sessoes).set({ encerradaEm: new Date() }).where(and(eq(sessoes.id, input.id), isNull(sessoes.encerradaEm)));
    await anotarAcao(ctx.tx, ctx.pessoa, "Encerrou um aparelho", `sessão ${input.id}`, null);
    return { ok: true };
  }),

  /** O que o Master fez (todas as suas entradas, "ver como", senhas redefinidas…). */
  acoesDaPlataforma: doMaster.query(async ({ ctx }) => {
    return ctx.tx
      .select({
        id: acoesDaPlataforma.id,
        quando: acoesDaPlataforma.quando,
        pessoa: acoesDaPlataforma.usuarioNome,
        acao: acoesDaPlataforma.acao,
        detalhe: acoesDaPlataforma.detalhe,
        fabrica: sql<string | null>`(select coalesce(e.nome_fantasia, e.nome) from empresas e where e.id = ${acoesDaPlataforma.fabricaId})`,
      })
      .from(acoesDaPlataforma)
      .orderBy(desc(acoesDaPlataforma.quando))
      .limit(300);
  }),

  erros: doMaster.input(z.object({ resolvidos: z.boolean().default(false) })).query(async ({ ctx, input }) => {
    return ctx.tx
      .select({
        id: errosDoSistema.id,
        tipo: errosDoSistema.tipo,
        onde: errosDoSistema.onde,
        resumo: errosDoSistema.resumo,
        quantidade: errosDoSistema.quantidade,
        primeiraVez: errosDoSistema.primeiraVez,
        ultimaVez: errosDoSistema.ultimaVez,
        resolvido: errosDoSistema.resolvido,
        fabrica: sql<string | null>`(select coalesce(e.nome_fantasia, e.nome) from empresas e where e.id = ${errosDoSistema.empresaId})`,
        pessoa: sql<string | null>`(select u.nome from usuarios u where u.id = ${errosDoSistema.usuarioId})`,
      })
      .from(errosDoSistema)
      .where(and(eq(errosDoSistema.resolvido, input.resolvidos), sql`${errosDoSistema.tipo} <> 'acesso_negado'`))
      .orderBy(desc(errosDoSistema.ultimaVez))
      .limit(300);
  }),

  resolverErro: doMaster.input(z.object({ id: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
    await ctx.tx.update(errosDoSistema).set({ resolvido: true }).where(eq(errosDoSistema.id, input.id));
    return { ok: true };
  }),

  /** Segurança: alarme, senhas erradas, acessos negados. */
  seguranca: doMaster.query(async ({ ctx }) => {
    const alarme = await situacaoDoAlarme(ctx.tx);
    const erradas = await ctx.tx
      .select({ usuario: tentativasDeEntrada.usuarioDigitado, n: sql<number>`count(*)::int`, ultima: sql<Date>`max(${tentativasDeEntrada.quando})`, ips: sql<number>`count(distinct ${tentativasDeEntrada.ip})::int` })
      .from(tentativasDeEntrada)
      .where(and(eq(tentativasDeEntrada.deuCerto, false), sql`${tentativasDeEntrada.quando} > now() - interval '7 days'`))
      .groupBy(tentativasDeEntrada.usuarioDigitado)
      .orderBy(sql`max(${tentativasDeEntrada.quando}) desc`)
      .limit(100);
    const existentes = new Set(
      (await ctx.tx.select({ u: sql<string>`lower(${usuarios.usuario})` }).from(usuarios)).map(x => x.u),
    );
    const negados = await ctx.tx
      .select({
        id: errosDoSistema.id,
        onde: errosDoSistema.onde,
        quantidade: errosDoSistema.quantidade,
        ultimaVez: errosDoSistema.ultimaVez,
        fabrica: sql<string | null>`(select coalesce(e.nome_fantasia, e.nome) from empresas e where e.id = ${errosDoSistema.empresaId})`,
        pessoa: sql<string | null>`(select u.nome from usuarios u where u.id = ${errosDoSistema.usuarioId})`,
      })
      .from(errosDoSistema)
      .where(and(eq(errosDoSistema.tipo, "acesso_negado"), sql`${errosDoSistema.ultimaVez} > now() - interval '7 days'`))
      .orderBy(desc(errosDoSistema.ultimaVez))
      .limit(100);
    return { alarme, erradas: erradas.map(e => ({ ...e, existe: existentes.has(e.usuario) })), negados };
  }),

  cienteDoAlarme: doMaster.mutation(async ({ ctx }) => {
    const agora = new Date().toISOString();
    await ctx.tx
      .insert(ajustesDaPlataforma)
      .values({ chave: "alarme_ciente_em", valor: agora })
      .onConflictDoUpdate({ target: ajustesDaPlataforma.chave, set: { valor: agora, atualizadoEm: new Date() } });
    await anotarAcao(ctx.tx, ctx.pessoa, "Ciente do alarme de invasão", null, null);
    return { ok: true };
  }),

  /** Saúde: banco respondendo, tamanho, quantidades e versão publicada. */
  saude: doMaster.query(async ({ ctx }) => {
    const medidas: number[] = [];
    for (let i = 0; i < 3; i++) {
      const t0 = performance.now();
      await ctx.tx.execute(sql`select 1`);
      medidas.push(performance.now() - t0);
    }
    const [tamanho] = (await ctx.tx.execute(sql`select pg_database_size(current_database())::bigint as bytes`)) as unknown as { bytes: string }[];
    const tabelas = (await ctx.tx.execute(
      sql`select relname as tabela, n_live_tup::bigint as linhas from pg_stat_user_tables where schemaname = 'public' order by n_live_tup desc limit 12`,
    )) as unknown as { tabela: string; linhas: string }[];
    return {
      bancoMs: Math.round((medidas.reduce((a, b) => a + b, 0) / medidas.length) * 10) / 10,
      tamanhoMb: Math.round((Number(tamanho?.bytes ?? 0) / 1024 / 1024) * 10) / 10,
      tabelas: tabelas.map(t => ({ tabela: t.tabela, linhas: Number(t.linhas) })),
      versao: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local",
      regiao: process.env.VERCEL_REGION ?? "local",
      copiaIndependente: process.env.COPIA_INDEPENDENTE_EM ?? null,
    };
  }),
});
