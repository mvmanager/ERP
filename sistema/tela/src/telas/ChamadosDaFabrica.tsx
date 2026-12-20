import { useState } from "react";
import { api } from "../api";
import { Carregando, Etiqueta, haQuanto, Quadro, Secao } from "../ui";
import { Conversa, SITUACAO, TIPO } from "./plataforma/Atendimento";

/** Suporte › Chamados (lado da fábrica): abrir um pedido de ajuda e conversar com o suporte da plataforma. */
export function ChamadosDaFabrica() {
  const utils = api.useUtils();
  const lista = api.fabrica.chamados.useQuery();
  const [aberto, setAberto] = useState<number | null>(null);
  const [novo, setNovo] = useState(false);
  const vazio = { titulo: "", tipo: "ajuda" as "ajuda" | "erro" | "melhoria", prioridade: "normal" as "normal" | "alta" | "urgente", texto: "" };
  const [n, setN] = useState(vazio);
  const [resposta, setResposta] = useState("");
  const chamado = api.fabrica.chamado.useQuery({ id: aberto ?? 0 }, { enabled: !!aberto });
  const abrir = api.fabrica.abrirChamado.useMutation({ onSuccess: r => { setN(vazio); setNovo(false); setAberto(r.id); utils.fabrica.chamados.invalidate(); } });
  const responder = api.fabrica.responderChamado.useMutation({ onSuccess: () => { setResposta(""); utils.fabrica.chamado.invalidate(); utils.fabrica.chamados.invalidate(); } });
  return (
    <Secao titulo="Falar com o suporte" voltar="/" rotulo="Ajuda" acoes={<button className="btn-principal btn-auto" type="button" onClick={() => setNovo(v => !v)}>{novo ? "Fechar" : "+ Abrir chamado"}</button>}>
      {novo && (
        <Quadro titulo="Novo chamado">
          {abrir.error && <p className="aviso erro">{abrir.error.message}</p>}
          <form onSubmit={e => { e.preventDefault(); abrir.mutate(n); }}>
            <div className="campos-linha">
              <div className="campo"><label htmlFor="nc-tit">Assunto</label><input id="nc-tit" required maxLength={120} value={n.titulo} onChange={e => setN({ ...n, titulo: e.target.value })} /></div>
              <div className="campo"><label htmlFor="nc-tipo">Tipo</label><select id="nc-tipo" value={n.tipo} onChange={e => setN({ ...n, tipo: e.target.value as typeof n.tipo })}><option value="ajuda">Ajuda</option><option value="erro">Erro no sistema</option><option value="melhoria">Pedido de melhoria</option></select></div>
              <div className="campo"><label htmlFor="nc-pri">Prioridade</label><select id="nc-pri" value={n.prioridade} onChange={e => setN({ ...n, prioridade: e.target.value as typeof n.prioridade })}><option value="normal">Normal</option><option value="alta">Alta</option><option value="urgente">Urgente (parou o trabalho)</option></select></div>
            </div>
            <div className="campo"><label htmlFor="nc-txt">O que aconteceu</label><textarea id="nc-txt" required maxLength={4000} value={n.texto} onChange={e => setN({ ...n, texto: e.target.value })} /></div>
            <button className="btn-principal btn-auto" type="submit" disabled={abrir.isPending}>Enviar ao suporte</button>
          </form>
        </Quadro>
      )}
      <div className="grade-2">
        <Quadro titulo="Seus chamados">
          {lista.isLoading ? <Carregando /> : !lista.data?.length ? <p className="vazio">Nenhum chamado ainda.</p> : (
            <table className="tabela"><tbody>{lista.data.map(c => (
              <tr key={c.id} className="linha-link" onClick={() => setAberto(c.id)}>
                <td><b>#{c.numero} {c.titulo}</b><div className="mudancas">{TIPO[c.tipo]} · {c.abertoPor}</div></td>
                <td><Etiqueta tipo={SITUACAO[c.situacao][1]}>{SITUACAO[c.situacao][0]}</Etiqueta></td>
                <td>{haQuanto(c.atualizadoEm)}</td>
              </tr>
            ))}</tbody></table>
          )}
        </Quadro>
        {aberto && chamado.data && (
          <Quadro titulo={`#${chamado.data.numero} ${chamado.data.titulo}`}>
            <Conversa mensagens={chamado.data.mensagens} />
            {responder.error && <p className="aviso erro">{responder.error.message}</p>}
            <form onSubmit={e => { e.preventDefault(); responder.mutate({ id: aberto, texto: resposta }); }}>
              <div className="campo"><label htmlFor="rc-txt">Escrever</label><textarea id="rc-txt" required maxLength={4000} value={resposta} onChange={e => setResposta(e.target.value)} /></div>
              <button className="btn-principal btn-auto" type="submit" disabled={responder.isPending}>Enviar</button>
            </form>
          </Quadro>
        )}
      </div>
    </Secao>
  );
}
