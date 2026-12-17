import { useState } from "react";
import { Link } from "wouter";
import { api } from "../../api";
import { Carregando, dataHora, dinheiro, Etiqueta, Quadro, Secao } from "../../ui";

const TIPO_DO_AVISO: Record<string, [string, "parada" | "aviso" | "info" | "ok"]> = {
  alarme: ["Segurança", "parada"],
  chamado: ["Chamado", "aviso"],
  contrato: ["Contrato", "info"],
  mensalidade: ["Mensalidade", "parada"],
};

export function Avisos() {
  const utils = api.useUtils();
  const a = api.plataforma.avisos.useQuery();
  const lidos = api.plataforma.marcarAvisosLidos.useMutation({ onSuccess: () => { utils.plataforma.avisos.invalidate(); utils.plataforma.resumo.invalidate(); } });
  return (
    <Secao titulo="Avisos" acoes={<button className="btn-linha" type="button" onClick={() => lidos.mutate()}>Marcar todos como lidos</button>}>
      {!a.data ? <Carregando /> : (
        <>
          <p className={`aviso ${a.data.email.configurado ? "ok" : "info"}`}>
            {a.data.email.configurado
              ? `Os avisos também vão por e-mail para ${a.data.email.destino}.`
              : "Os avisos aparecem aqui. Para recebê-los também por e-mail, falta configurar o serviço de e-mail na Vercel (passo a passo no LEIAME do sistema)."}{" "}
            O sistema confere a cada 5 minutos: chamado urgente, tentativa de invasão, contrato perto do fim (30 e 7 dias) e mensalidade atrasada.
          </p>
          <Quadro>
            {!a.data.lista.length ? <p className="vazio">Nenhum aviso ainda.</p> : (
              <table className="tabela">
                <thead><tr><th>Quando</th><th>Tipo</th><th>Aviso</th><th className="some-no-celular">E-mail</th></tr></thead>
                <tbody>{a.data.lista.map(v => (
                  <tr key={v.id} style={v.lidoEm ? undefined : { fontWeight: 600 }}>
                    <td style={{ whiteSpace: "nowrap" }}>{dataHora(v.criadoEm)}</td>
                    <td><Etiqueta tipo={TIPO_DO_AVISO[v.tipo]?.[1] ?? "info"}>{TIPO_DO_AVISO[v.tipo]?.[0] ?? v.tipo}</Etiqueta></td>
                    <td>{v.link ? <Link href={v.link}>{v.titulo}</Link> : v.titulo}<div className="mudancas">{v.texto}</div></td>
                    <td className="some-no-celular">{v.enviadoEm ? `enviado ${dataHora(v.enviadoEm)}` : a.data!.email.configurado ? "na fila" : "—"}</td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </Quadro>
        </>
      )}
    </Secao>
  );
}

/** Receita mês a mês: barra cheia = recebido, barra clara atrás = previsto. */
export function GraficoDeReceita() {
  const r = api.plataforma.receitaPorMes.useQuery();
  const [foco, setFoco] = useState<number | null>(null);
  if (!r.data) return <Carregando />;
  const dados = r.data;
  const maior = Math.max(1, ...dados.map(d => d.previsto));
  const L = 1200, A = 170, base = 145, larg = L / dados.length;
  const nomeMes = (c: string) => ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][Number(c.slice(5)) - 1] + "/" + c.slice(2, 4);
  const sel = foco !== null ? dados[foco] : dados[dados.length - 1];
  return (
    <div>
      <div className="numeros">
        <div><b>{dinheiro(sel.recebido)}</b><span>recebido em {nomeMes(sel.competencia)}</span></div>
        <div><b>{dinheiro(sel.previsto)}</b><span>previsto ({sel.fabricas} fábrica(s))</span></div>
        <div><b>{dinheiro(dados.reduce((s, d) => s + d.recebido, 0))}</b><span>recebido em 12 meses</span></div>
      </div>
      <div className="legenda-grafico"><span><i className="cor-recebido" /> Recebido</span><span><i className="cor-previsto" /> Previsto</span></div>
      <svg viewBox={`0 0 ${L} ${A}`} className="grafico" role="img" aria-label="Receita dos últimos 12 meses" onMouseLeave={() => setFoco(null)}>
        <line x1="0" x2={L} y1={base} y2={base} className="eixo" />
        {dados.map((d, i) => {
          const x = i * larg + larg * 0.2, w = larg * 0.6;
          const hp = (d.previsto / maior) * (base - 14), hr = (d.recebido / maior) * (base - 14);
          return (
            <g key={d.competencia} onMouseEnter={() => setFoco(i)}>
              <rect x={i * larg} y={0} width={larg} height={A} fill="transparent" />
              {hp > 0 && <rect x={x} y={base - hp} width={w} height={hp} rx={4} className="barra-previsto" />}
              {hr > 0 && <rect x={x} y={base - hr} width={w} height={hr} rx={4} className={`barra-recebido${foco === i ? " ativa" : ""}`} />}
              <text x={x + w / 2} y={base + 18} textAnchor="middle" className="rotulo">{nomeMes(d.competencia)}</text>
              <title>{`${nomeMes(d.competencia)}: recebido ${dinheiro(d.recebido)} de ${dinheiro(d.previsto)}`}</title>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function Versoes() {
  const utils = api.useUtils();
  const v = api.plataforma.versoes.useQuery();
  const [editando, setEditando] = useState<{ id: number; notas: string } | null>(null);
  const anotar = api.plataforma.anotarVersao.useMutation({ onSuccess: () => { setEditando(null); utils.plataforma.versoes.invalidate(); } });
  return (
    <Secao titulo="Versões publicadas">
      <Quadro>
        <p className="dica" style={{ margin: "0 0 10px" }}>Cada publicação no ar é anotada sozinha. Escreva ao lado o que mudou em linguagem de negócio (fica como histórico e, mais tarde, pode virar o "novidades" das fábricas).</p>
        {!v.data ? <Carregando /> : !v.data.length ? <p className="vazio">Nenhuma versão publicada ainda (as versões aparecem quando o sistema estiver no ar).</p> : (
          <table className="tabela">
            <thead><tr><th>Publicada</th><th>Versão</th><th>Mudança técnica</th><th>O que mudou (você)</th></tr></thead>
            <tbody>{v.data.map(x => (
              <tr key={x.id}>
                <td style={{ whiteSpace: "nowrap" }}>{dataHora(x.publicadaEm)}</td>
                <td><code>{x.versao}</code></td>
                <td className="mudancas">{x.mensagem ?? "—"}</td>
                <td>
                  {editando?.id === x.id ? (
                    <form onSubmit={e => { e.preventDefault(); anotar.mutate(editando); }} className="acoes">
                      <textarea maxLength={2000} value={editando.notas} onChange={e => setEditando({ ...editando, notas: e.target.value })} style={{ minWidth: 260 }} />
                      <button className="btn-principal btn-auto" type="submit">Gravar</button>
                    </form>
                  ) : (
                    <span>{x.notas ?? <span className="mudancas">sem anotação</span>} <button className="btn-linha" type="button" onClick={() => setEditando({ id: x.id, notas: x.notas ?? "" })}>Escrever</button></span>
                  )}
                </td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </Quadro>
    </Secao>
  );
}
