import { useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { api } from "../../api";
import { Carregando, dataHora, Etiqueta, haQuanto, Quadro, Secao } from "../../ui";

export const SITUACAO: Record<string, [string, "info" | "aviso" | "ok"]> = {
  aberto: ["Aberto", "aviso"],
  em_andamento: ["Em andamento", "info"],
  resolvido: ["Resolvido", "ok"],
};
export const TIPO: Record<string, string> = { ajuda: "Ajuda", erro: "Erro", melhoria: "Melhoria" };

export function Chamados() {
  const [, navegar] = useLocation();
  const [situacao, setSituacao] = useState<"abertos" | "resolvidos" | "todos">("abertos");
  const lista = api.plataforma.chamados.useQuery({ situacao });
  return (
    <Secao titulo="Chamados das fábricas">
      <div className="acoes" style={{ marginBottom: 10 }}>
        {(["abertos", "resolvidos", "todos"] as const).map(s => (
          <button key={s} className={situacao === s ? "btn-principal btn-auto" : "btn-linha"} type="button" onClick={() => setSituacao(s)}>{s[0].toUpperCase() + s.slice(1)}</button>
        ))}
      </div>
      <Quadro>
        {lista.isLoading ? <Carregando /> : !lista.data?.length ? <p className="vazio">Nenhum chamado aqui.</p> : (
          <table className="tabela">
            <thead><tr><th>Chamado</th><th>Fábrica</th><th>Tipo</th><th>Prioridade</th><th>Situação</th><th className="some-no-celular">Atualizado</th></tr></thead>
            <tbody>{lista.data.map(c => (
              <tr key={c.id} className="linha-link" onClick={() => navegar(`/plataforma/chamados/${c.id}`)}>
                <td><b>#{c.numero} {c.titulo}</b><div className="mudancas">{c.abertoPor} · {c.mensagens} mensagem(ns)</div></td>
                <td>{c.fabrica}</td>
                <td>{TIPO[c.tipo] ?? c.tipo}</td>
                <td>{c.prioridade === "normal" ? "Normal" : <Etiqueta tipo={c.prioridade === "urgente" ? "parada" : "aviso"}>{c.prioridade === "urgente" ? "Urgente" : "Alta"}</Etiqueta>}</td>
                <td><Etiqueta tipo={SITUACAO[c.situacao][1]}>{SITUACAO[c.situacao][0]}</Etiqueta></td>
                <td className="some-no-celular">{haQuanto(c.atualizadoEm)}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </Quadro>
    </Secao>
  );
}

export function Conversa({ mensagens }: { mensagens: { id: number; autorNome: string; daPlataforma: boolean; texto: string; quando: Date }[] }) {
  return (
    <div className="conversa">
      {mensagens.map(m => (
        <div key={m.id} className={`msg${m.daPlataforma ? " da-plataforma" : ""}`}>
          <div className="quem">{m.autorNome} · {dataHora(m.quando)}</div>
          <p>{m.texto}</p>
        </div>
      ))}
    </div>
  );
}

export function Chamado() {
  const { id } = useParams<{ id: string }>();
  const utils = api.useUtils();
  const c = api.plataforma.chamado.useQuery({ id: Number(id) });
  const [texto, setTexto] = useState("");
  const atualizar = () => { utils.plataforma.chamado.invalidate(); utils.plataforma.chamados.invalidate(); utils.plataforma.resumo.invalidate(); };
  const responder = api.plataforma.responderChamado.useMutation({ onSuccess: () => { setTexto(""); atualizar(); } });
  const mudar = api.plataforma.mudarSituacaoDoChamado.useMutation({ onSuccess: atualizar });
  if (!c.data) return <Secao titulo="Chamado" voltar="/plataforma/chamados" rotulo="Chamados">{c.isLoading ? <Carregando /> : <p className="vazio">Chamado não encontrado.</p>}</Secao>;
  const d = c.data;
  return (
    <Secao titulo={`#${d.numero} ${d.titulo}`} voltar="/plataforma/chamados" rotulo={`Chamados · ${d.fabrica} · ${TIPO[d.tipo] ?? d.tipo} · prioridade ${d.prioridade}`}
      acoes={<div className="acoes"><Etiqueta tipo={SITUACAO[d.situacao][1]}>{SITUACAO[d.situacao][0]}</Etiqueta>
        {d.situacao !== "resolvido" ? <button className="btn-linha" type="button" onClick={() => mudar.mutate({ id: d.id, situacao: "resolvido" })}>Marcar resolvido</button>
          : <button className="btn-linha" type="button" onClick={() => mudar.mutate({ id: d.id, situacao: "aberto" })}>Reabrir</button>}
        <Link className="btn-linha" href={`/plataforma/fabricas/${d.empresaId}`}>Ver a fábrica</Link></div>}>
      <Quadro>
        <Conversa mensagens={d.mensagens} />
        {(responder.error ?? mudar.error) && <p className="aviso erro">{(responder.error ?? mudar.error)!.message}</p>}
        <form onSubmit={e => { e.preventDefault(); responder.mutate({ id: d.id, texto }); }}>
          <div className="campo"><label htmlFor="ch-resp">Sua resposta</label><textarea id="ch-resp" maxLength={4000} value={texto} onChange={e => setTexto(e.target.value)} required /></div>
          <div className="acoes">
            <button className="btn-principal btn-auto" type="submit" disabled={responder.isPending}>Responder</button>
            <button className="btn-linha" type="button" disabled={!texto.trim() || responder.isPending} onClick={() => responder.mutate({ id: d.id, texto, resolver: true })}>Responder e resolver</button>
          </div>
        </form>
      </Quadro>
    </Secao>
  );
}

export function Comunicados() {
  const utils = api.useUtils();
  const lista = api.plataforma.comunicados.useQuery();
  const fabricas = api.plataforma.fabricas.useQuery();
  const vazio = { titulo: "", texto: "", tipo: "info" as "info" | "aviso" | "urgente", fabricaId: null as number | null, fim: "" };
  const [n, setN] = useState(vazio);
  const atualizar = () => { utils.plataforma.comunicados.invalidate(); utils.plataforma.resumo.invalidate(); };
  const criar = api.plataforma.criarComunicado.useMutation({ onSuccess: () => { setN(vazio); atualizar(); } });
  const encerrar = api.plataforma.encerrarComunicado.useMutation({ onSuccess: atualizar });
  return (
    <Secao titulo="Comunicados">
      <Quadro titulo="Novo comunicado">
        {criar.error && <p className="aviso erro">{criar.error.message}</p>}
        <form onSubmit={e => { e.preventDefault(); criar.mutate({ ...n, fim: n.fim || null }); }}>
          <div className="campos-linha">
            <div className="campo"><label htmlFor="co-tit">Título</label><input id="co-tit" required maxLength={120} value={n.titulo} onChange={e => setN({ ...n, titulo: e.target.value })} placeholder="Ex.: Manutenção no sábado" /></div>
            <div className="campo"><label htmlFor="co-para">Para</label>
              <select id="co-para" value={n.fabricaId ?? ""} onChange={e => setN({ ...n, fabricaId: Number(e.target.value) || null })}>
                <option value="">Todas as fábricas</option>
                {fabricas.data?.map(f => <option key={f.id} value={f.id}>{f.nomeFantasia || f.nome}</option>)}
              </select>
            </div>
            <div className="campo"><label htmlFor="co-tipo">Tipo</label>
              <select id="co-tipo" value={n.tipo} onChange={e => setN({ ...n, tipo: e.target.value as typeof n.tipo })}><option value="info">Informação</option><option value="aviso">Aviso</option><option value="urgente">Urgente</option></select>
            </div>
            <div className="campo"><label htmlFor="co-fim">Mostrar até</label><input id="co-fim" type="date" value={n.fim} onChange={e => setN({ ...n, fim: e.target.value })} /></div>
          </div>
          <div className="campo"><label htmlFor="co-txt">Texto</label><textarea id="co-txt" required maxLength={2000} value={n.texto} onChange={e => setN({ ...n, texto: e.target.value })} /></div>
          <button className="btn-principal btn-auto" type="submit" disabled={criar.isPending}>Publicar</button>
        </form>
      </Quadro>
      <Quadro titulo="Publicados">
        {!lista.data?.length ? <p className="vazio">Nenhum comunicado ainda.</p> : (
          <table className="tabela">
            <thead><tr><th>Comunicado</th><th>Para</th><th>Situação</th><th>Fechado por</th><th /></tr></thead>
            <tbody>{lista.data.map(c => (
              <tr key={c.id}>
                <td><b>{c.titulo}</b><div className="mudancas">{c.texto.slice(0, 120)}</div></td>
                <td>{c.fabrica ?? "Todas"}</td>
                <td>{c.ativo ? <Etiqueta tipo="ok">No ar{c.fim ? ` até ${dataHora(c.fim)}` : ""}</Etiqueta> : <Etiqueta tipo="parada">Encerrado</Etiqueta>}</td>
                <td>{c.lidos} pessoa(s)</td>
                <td>{c.ativo && <button className="btn-linha" type="button" onClick={() => encerrar.mutate({ id: c.id })}>Encerrar</button>}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </Quadro>
    </Secao>
  );
}

export function Saude() {
  const s = api.plataforma.saude.useQuery();
  return (
    <Secao titulo="Saúde do sistema">
      {!s.data ? <Carregando /> : (
        <>
          <Quadro>
            <div className="numeros">
              <div><b style={{ color: "var(--ok)" }}>No ar</b><span>sistema respondendo</span></div>
              <div><b>{s.data.bancoMs.toLocaleString("pt-BR")} ms</b><span>resposta do banco</span></div>
              <div><b>{s.data.tamanhoMb.toLocaleString("pt-BR")} MB</b><span>tamanho dos dados</span></div>
              <div><b>{s.data.versao}</b><span>versão publicada</span></div>
              <div><b>{s.data.regiao}</b><span>região</span></div>
            </div>
            <p className="dica" style={{ margin: "8px 0 0" }}>
              Cópia independente: {s.data.copiaIndependente ? `última em ${s.data.copiaIndependente}` : "ainda não configurada (entra quando o sistema for ao ar)"}. Vigia externo (UptimeRobot) chama /api/saude a cada 5 min.
            </p>
          </Quadro>
          <Quadro titulo="Maiores tabelas">
            <table className="tabela"><thead><tr><th>Tabela</th><th>Registros</th></tr></thead>
              <tbody>{s.data.tabelas.map(t => <tr key={t.tabela}><td>{t.tabela}</td><td>{t.linhas.toLocaleString("pt-BR")}</td></tr>)}</tbody></table>
          </Quadro>
        </>
      )}
    </Secao>
  );
}
