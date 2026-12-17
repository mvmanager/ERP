import { api } from "../../api";
import { Carregando, dataHora, Etiqueta, haQuanto, Quadro, Secao } from "../../ui";

type Alarme = { tocando: boolean; erradas: number; maxPorUsuario: number; negados: number; maxPorPessoa: number; maisTentados: { usuario: string; n: number }[] };

/** Faixa vermelha: muitas senhas erradas ou funções sem permissão na última hora. Não bloqueia; avisa. */
export function AlarmeDeInvasao({ alarme }: { alarme: Alarme }) {
  const utils = api.useUtils();
  const ciente = api.plataforma.cienteDoAlarme.useMutation({ onSuccess: () => { utils.plataforma.resumo.invalidate(); utils.plataforma.seguranca.invalidate(); } });
  return (
    <div className="faixa-alarme" role="alert">
      <b>⚠ Possível tentativa de invasão</b>
      <span>
        Na última hora: {alarme.erradas} senha(s) errada(s){alarme.maisTentados[0] ? ` (mais tentado: “${alarme.maisTentados[0].usuario}”, ${alarme.maisTentados[0].n}x)` : ""} e {alarme.negados} função(ões) sem permissão.
      </span>
      <span style={{ flex: 1 }} />
      <button type="button" onClick={() => ciente.mutate()}>Ciente</button>
    </div>
  );
}

export function Seguranca() {
  const s = api.plataforma.seguranca.useQuery(undefined, { refetchInterval: 60_000 });
  return (
    <Secao titulo="Segurança">
      {s.data?.alarme.tocando && <AlarmeDeInvasao alarme={s.data.alarme} />}
      {!s.data ? <Carregando /> : (
        <>
          <Quadro titulo="Alarme de tentativa de invasão">
            <p className="dica" style={{ margin: 0 }}>
              Toca com 20 senhas erradas na hora (ou 10 no mesmo usuário), ou 20 funções usadas sem permissão (ou 10 da mesma pessoa). Agora:{" "}
              {s.data.alarme.tocando ? <Etiqueta tipo="parada">tocando</Etiqueta> : <Etiqueta tipo="ok">tranquilo</Etiqueta>} · {s.data.alarme.erradas} senha(s) errada(s) e {s.data.alarme.negados} negado(s) desde {dataHora(s.data.alarme.desde)}.
            </p>
          </Quadro>
          <div className="grade-2">
            <Quadro titulo="Senhas erradas (7 dias)">
              {!s.data.erradas.length ? <p className="vazio">Nenhuma.</p> : (
                <table className="tabela">
                  <thead><tr><th>Usuário digitado</th><th>Vezes</th><th>De onde</th><th>Última</th></tr></thead>
                  <tbody>{s.data.erradas.map(e => (
                    <tr key={e.usuario}><td><b>{e.usuario}</b> {!e.existe && <Etiqueta tipo="aviso">não existe (robô?)</Etiqueta>}</td><td>{e.n}</td><td>{e.ips} endereço(s)</td><td>{haQuanto(e.ultima)}</td></tr>
                  ))}</tbody>
                </table>
              )}
            </Quadro>
            <Quadro titulo="Acessos negados (7 dias)">
              {!s.data.negados.length ? <p className="vazio">Nenhum.</p> : (
                <table className="tabela">
                  <thead><tr><th>Quem</th><th>Tentou usar</th><th>Vezes</th><th>Última</th></tr></thead>
                  <tbody>{s.data.negados.map(n => (
                    <tr key={n.id}><td>{n.pessoa ?? "sem login"}{n.fabrica ? <div className="mudancas">{n.fabrica}</div> : null}</td><td>{n.onde}</td><td>{n.quantidade}</td><td>{haQuanto(n.ultimaVez)}</td></tr>
                  ))}</tbody>
                </table>
              )}
            </Quadro>
          </div>
        </>
      )}
    </Secao>
  );
}

function aparelho(ua: string | null) {
  if (!ua) return "—";
  const so = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iPhone" : /Mac OS/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "Outro";
  const nav = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "";
  return `${nav} · ${so}`.replace(/^ · /, "");
}

export function Entradas() {
  const utils = api.useUtils();
  const lista = api.plataforma.entradas.useQuery({});
  const encerrar = api.plataforma.encerrarSessao.useMutation({ onSuccess: () => utils.plataforma.entradas.invalidate() });
  const SETE_DIAS = 7 * 86_400_000;
  return (
    <Secao titulo="Entradas e aparelhos">
      <Quadro>
        <p className="dica" style={{ margin: "0 0 10px" }}>Cada entrada no sistema (inclusive as suas). Aparelho parado 7 dias sai sozinho. Você pode desconectar qualquer um.</p>
        {lista.isLoading ? <Carregando /> : !lista.data?.length ? <p className="vazio">Nenhuma entrada.</p> : (
          <table className="tabela">
            <thead><tr><th>Entrou</th><th>Pessoa</th><th>Fábrica</th><th className="some-no-celular">Aparelho</th><th>Última atividade</th><th>Situação</th><th /></tr></thead>
            <tbody>{lista.data.map(s => {
              const conectado = !s.encerradaEm && Date.now() - new Date(s.ultimoUso).getTime() < SETE_DIAS;
              return (
                <tr key={s.id}>
                  <td style={{ whiteSpace: "nowrap" }}>{dataHora(s.criadaEm)}</td>
                  <td><b>{s.pessoa}</b><div className="mudancas">{s.usuario}</div></td>
                  <td>{s.papel === "master" ? <Etiqueta tipo="info">Plataforma</Etiqueta> : s.fabrica}</td>
                  <td className="some-no-celular">{aparelho(s.aparelho)}<div className="mudancas">{s.ip ?? ""}</div></td>
                  <td>{haQuanto(s.ultimoUso)}</td>
                  <td>{conectado ? <Etiqueta tipo="ok">Conectado</Etiqueta> : <Etiqueta tipo="parada">Saiu</Etiqueta>}</td>
                  <td>{conectado && <button className="btn-linha" type="button" onClick={() => encerrar.mutate({ id: s.id })}>Desconectar</button>}</td>
                </tr>
              );
            })}</tbody>
          </table>
        )}
      </Quadro>
    </Secao>
  );
}
