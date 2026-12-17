import { and, eq, gte, isNull, lt, lte, sql } from "drizzle-orm";
import { assinaturas, avisosAoDono, chamados, empresas, mensalidades } from "./banco/esquema";
import { naPlataforma, type Tx } from "./banco/conexao";
import { alarmeTocando } from "./rotas/plataforma/controle";

export type NovoAviso = { chave: string; tipo: string; titulo: string; texto: string; link?: string; fabricaId?: number | null };

/** Guarda um aviso ao dono (a `chave` impede repetir o mesmo aviso). Precisa de transação no modo plataforma. */
export async function avisarDono(tx: Tx, a: NovoAviso) {
  await tx
    .insert(avisosAoDono)
    .values({ chave: a.chave.slice(0, 120), tipo: a.tipo, titulo: a.titulo.slice(0, 160), texto: a.texto.slice(0, 1000), link: a.link ?? null, fabricaId: a.fabricaId ?? null })
    .onConflictDoNothing({ target: avisosAoDono.chave });
}

const DIA = 86_400_000;
const isoDia = (d: Date) => d.toISOString().slice(0, 10);

/**
 * Vigia (tarefa agendada a cada 5 min): transforma situações em avisos.
 * - chamado urgente aberto; alarme de invasão tocando (1 aviso por hora);
 * - contrato terminando em 30 e em 7 dias; mensalidade que acabou de atrasar.
 */
export async function vigiarSituacoes(agora = new Date()) {
  return naPlataforma(async tx => {
    let criados = 0;
    const avisar = async (a: NovoAviso) => {
      const antes = await tx.select({ id: avisosAoDono.id }).from(avisosAoDono).where(eq(avisosAoDono.chave, a.chave));
      if (antes.length) return;
      await avisarDono(tx, a);
      criados++;
    };
    const urgentes = await tx
      .select({ id: chamados.id, numero: chamados.numero, titulo: chamados.titulo, empresaId: chamados.empresaId, fabrica: sql<string>`coalesce(${empresas.nomeFantasia}, ${empresas.nome})` })
      .from(chamados)
      .innerJoin(empresas, eq(empresas.id, chamados.empresaId))
      .where(and(eq(chamados.prioridade, "urgente"), eq(chamados.situacao, "aberto")));
    for (const c of urgentes) {
      await avisar({ chave: `chamado:${c.id}`, tipo: "chamado", titulo: `Chamado urgente de ${c.fabrica}`, texto: `#${c.numero} ${c.titulo}`, link: `/plataforma/chamados/${c.id}`, fabricaId: c.empresaId });
    }

    const umaHora = new Date(agora.getTime() - 3600_000).toISOString();
    const [t] = (await tx.execute(sql`
      select
        (select count(*)::int from tentativas_de_entrada where not deu_certo and quando > ${umaHora}) as erradas,
        (select coalesce(max(n), 0)::int from (select count(*) as n from tentativas_de_entrada where not deu_certo and quando > ${umaHora} group by usuario_digitado) x) as "maxPorUsuario",
        (select coalesce(sum(quantidade), 0)::int from erros_do_sistema where tipo = 'acesso_negado' and ultima_vez > ${umaHora}) as negados,
        (select coalesce(max(n), 0)::int from (select sum(quantidade) as n from erros_do_sistema where tipo = 'acesso_negado' and ultima_vez > ${umaHora} group by usuario_id) y) as "maxPorPessoa"`)) as unknown as {
      erradas: number; maxPorUsuario: number; negados: number; maxPorPessoa: number;
    }[];
    if (t && alarmeTocando(t)) {
      await avisar({
        chave: `alarme:${agora.toISOString().slice(0, 13)}`,
        tipo: "alarme",
        titulo: "Possível tentativa de invasão",
        texto: `Na última hora: ${t.erradas} senha(s) errada(s) e ${t.negados} função(ões) usadas sem permissão.`,
        link: "/plataforma/seguranca",
      });
    }

    const hoje = isoDia(agora);
    const contratos = await tx
      .select({ fabricaId: assinaturas.fabricaId, fim: assinaturas.fimContrato, fabrica: sql<string>`coalesce(${empresas.nomeFantasia}, ${empresas.nome})` })
      .from(assinaturas)
      .innerJoin(empresas, eq(empresas.id, assinaturas.fabricaId))
      .where(and(eq(empresas.ativa, true), gte(assinaturas.fimContrato, hoje), lte(assinaturas.fimContrato, isoDia(new Date(agora.getTime() + 30 * DIA)))));
    for (const c of contratos) {
      const fim = c.fim!;
      const dias = Math.round((new Date(fim + "T12:00:00").getTime() - agora.getTime()) / DIA);
      const marco = dias <= 7 ? 7 : 30;
      await avisar({
        chave: `contrato:${c.fabricaId}:${fim}:${marco}`,
        tipo: "contrato",
        titulo: `Contrato de ${c.fabrica} termina em ${Math.max(dias, 0)} dia(s)`,
        texto: `Fim do contrato: ${fim.split("-").reverse().join("/")}. Combine a renovação.`,
        link: `/plataforma/fabricas/${c.fabricaId}`,
        fabricaId: c.fabricaId,
      });
    }

    const atrasadas = await tx
      .select({ id: mensalidades.id, competencia: mensalidades.competencia, valor: mensalidades.valor, fabricaId: mensalidades.fabricaId, fabrica: sql<string>`coalesce(${empresas.nomeFantasia}, ${empresas.nome})` })
      .from(mensalidades)
      .innerJoin(empresas, eq(empresas.id, mensalidades.fabricaId))
      .where(and(isNull(mensalidades.pagoEm), lt(mensalidades.vencimento, hoje)));
    for (const m of atrasadas) {
      await avisar({
        chave: `mensalidade:${m.id}`,
        tipo: "mensalidade",
        titulo: `Mensalidade atrasada: ${m.fabrica}`,
        texto: `${m.competencia.split("-").reverse().join("/")} · R$ ${Number(m.valor).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
        link: "/plataforma/mensalidades",
        fabricaId: m.fabricaId,
      });
    }
    return criados;
  });
}

/** E-mail configurado? Chave do serviço, destinatário e remetente ficam só nas variáveis da Vercel. */
export function emailConfigurado(env = process.env) {
  return Boolean(env.RESEND_API_KEY && env.AVISOS_EMAIL && env.AVISOS_REMETENTE);
}

/** Envia por e-mail os avisos ainda não enviados (texto puro, sem HTML). Sem e-mail configurado, ficam só no painel. */
export async function enviarAvisosPendentes(env = process.env, enviar: typeof fetch = fetch) {
  if (!emailConfigurado(env)) return { enviados: 0, configurado: false };
  const pendentes = await naPlataforma(tx =>
    tx
      .select()
      .from(avisosAoDono)
      .where(and(isNull(avisosAoDono.enviadoEm), lt(avisosAoDono.tentativasDeEnvio, 5), gte(avisosAoDono.criadoEm, new Date(Date.now() - 7 * DIA))))
      .limit(20),
  );
  let enviados = 0;
  const site = env.ENDERECO_DO_SISTEMA ?? "";
  for (const a of pendentes) {
    let ok = false;
    try {
      const r = await enviar("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: env.AVISOS_REMETENTE,
          to: [env.AVISOS_EMAIL],
          subject: `[Centro de controle] ${a.titulo}`,
          text: `${a.titulo}\n\n${a.texto}\n\n${a.link ? site + a.link : ""}\n\nAviso automático do centro de controle da plataforma.`,
        }),
        signal: AbortSignal.timeout(8000),
      });
      ok = r.ok;
    } catch {
      ok = false;
    }
    await naPlataforma(tx =>
      tx
        .update(avisosAoDono)
        .set(ok ? { enviadoEm: new Date() } : { tentativasDeEnvio: sql`${avisosAoDono.tentativasDeEnvio} + 1` })
        .where(eq(avisosAoDono.id, a.id)),
    );
    if (ok) enviados++;
  }
  return { enviados, configurado: true };
}
