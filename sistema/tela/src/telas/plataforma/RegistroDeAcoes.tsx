import { useState } from "react";
import { api } from "../../api";
import { Carregando, dataHora, Quadro, Secao } from "../../ui";

const diasAtras = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);

export function RegistroDeAcoes() {
  const inicial = Number(new URLSearchParams(location.search).get("fabrica")) || undefined;
  const fabricas = api.plataforma.fabricas.useQuery();
  const [filtro, setFiltro] = useState({ fabricaId: inicial as number | undefined, texto: "", desde: diasAtras(7), ate: diasAtras(0), soUsuariosDoSistema: false });
  const [aplicado, setAplicado] = useState(filtro);
  const lista = api.plataforma.registroDeAcoes.useQuery({ ...aplicado, texto: aplicado.texto || undefined });
  const [aba, setAba] = useState<"fabricas" | "plataforma">("fabricas");
  const minhas = api.plataforma.acoesDaPlataforma.useQuery(undefined, { enabled: aba === "plataforma" });
  return (
    <Secao titulo="Registro de ações">
      <div className="acoes" style={{ marginBottom: 10 }}>
        <button className={aba === "fabricas" ? "btn-principal btn-auto" : "btn-linha"} type="button" onClick={() => setAba("fabricas")}>Nas fábricas</button>
        <button className={aba === "plataforma" ? "btn-principal btn-auto" : "btn-linha"} type="button" onClick={() => setAba("plataforma")}>Na plataforma (você)</button>
      </div>
      {aba === "fabricas" ? (
        <Quadro>
          <form className="filtros" onSubmit={e => { e.preventDefault(); setAplicado(filtro); }}>
            <div className="campo"><label htmlFor="ra-fab">Fábrica</label>
              <select id="ra-fab" value={filtro.fabricaId ?? ""} onChange={e => setFiltro({ ...filtro, fabricaId: Number(e.target.value) || undefined })}>
                <option value="">Todas</option>
                {fabricas.data?.map(f => <option key={f.id} value={f.id}>{f.nomeFantasia || f.nome}</option>)}
              </select>
            </div>
            <div className="campo"><label htmlFor="ra-txt">Pessoa, cadastro ou tipo</label><input id="ra-txt" maxLength={60} value={filtro.texto} onChange={e => setFiltro({ ...filtro, texto: e.target.value })} /></div>
            <div className="campo"><label htmlFor="ra-de">De</label><input id="ra-de" type="date" value={filtro.desde} onChange={e => setFiltro({ ...filtro, desde: e.target.value })} /></div>
            <div className="campo"><label htmlFor="ra-ate">Até</label><input id="ra-ate" type="date" value={filtro.ate} onChange={e => setFiltro({ ...filtro, ate: e.target.value })} /></div>
            <div className="campo"><label htmlFor="ra-usu">O quê</label>
              <select id="ra-usu" value={filtro.soUsuariosDoSistema ? "usu" : ""} onChange={e => setFiltro({ ...filtro, soUsuariosDoSistema: e.target.value === "usu" })}>
                <option value="">Tudo</option>
                <option value="usu">Só Usuários do sistema (administradores)</option>
              </select></div>
            <button className="btn-principal btn-auto" type="submit">Filtrar</button>
          </form>
          {lista.data?.cortada && <p className="aviso info">Mostrando as 500 mais recentes. Use os filtros para ver as outras.</p>}
          {lista.isLoading ? <Carregando /> : !lista.data?.linhas.length ? <p className="vazio">Nenhuma ação neste período.</p> : (
            <table className="tabela">
              <thead><tr><th>Quando</th><th>Fábrica</th><th>Pessoa</th><th>O quê</th><th className="some-no-celular">Mudanças</th></tr></thead>
              <tbody>
                {lista.data.linhas.map(l => (
                  <tr key={l.id}>
                    <td style={{ whiteSpace: "nowrap" }}>{dataHora(l.quando)}</td>
                    <td>{l.fabrica}</td>
                    <td>{l.pessoa}</td>
                    <td>{l.acao} <b>{l.tipo.toLowerCase()}</b>{l.registro ? ` “${l.registro}”` : ""}{l.onde ? <div className="mudancas">{l.onde}</div> : null}</td>
                    <td className="some-no-celular mudancas">{l.mudancas.map(([c, a, d], i) => <div key={i}><b>{c}:</b> {a ?? "—"} → {d ?? "—"}</div>)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Quadro>
      ) : (
        <Quadro titulo="O que foi feito pela plataforma">
          {minhas.isLoading ? <Carregando /> : !minhas.data?.length ? <p className="vazio">Nada ainda.</p> : (
            <table className="tabela">
              <thead><tr><th>Quando</th><th>Quem</th><th>Ação</th><th>Fábrica</th><th className="some-no-celular">Detalhe</th></tr></thead>
              <tbody>{minhas.data.map(a => (
                <tr key={a.id}><td style={{ whiteSpace: "nowrap" }}>{dataHora(a.quando)}</td><td>{a.pessoa}</td><td><b>{a.acao}</b></td><td>{a.fabrica ?? "—"}</td><td className="some-no-celular mudancas">{a.detalhe}</td></tr>
              ))}</tbody>
            </table>
          )}
        </Quadro>
      )}
    </Secao>
  );
}
