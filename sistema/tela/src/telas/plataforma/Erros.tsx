import { Fragment, useState } from "react";
import { api } from "../../api";
import { Carregando, dataHora, Etiqueta, Quadro, Secao } from "../../ui";

export function Erros() {
  const utils = api.useUtils();
  const [resolvidos, setResolvidos] = useState(false);
  const lista = api.plataforma.erros.useQuery({ resolvidos });
  const [aberto, setAberto] = useState<number | null>(null);
  const resolver = api.plataforma.resolverErro.useMutation({ onSuccess: () => { utils.plataforma.erros.invalidate(); utils.plataforma.resumo.invalidate(); } });
  return (
    <Secao titulo="Erros do sistema">
      <Quadro extra={<label style={{ fontSize: 13, display: "flex", gap: 6, alignItems: "center" }}><input type="checkbox" checked={resolvidos} onChange={e => setResolvidos(e.target.checked)} /> Ver os já resolvidos</label>}>
        <p className="dica" style={{ margin: "0 0 10px" }}>Registrados sozinhos: erros do servidor e erros que aconteceram na tela das pessoas. Iguais são somados. Nunca guardam o que a pessoa digitou. Somem depois de 90 dias.</p>
        {lista.isLoading ? <Carregando /> : !lista.data?.length ? <p className="vazio">{resolvidos ? "Nenhum erro resolvido nos últimos 90 dias." : "Nenhum erro pendente. 🎉"}</p> : (
          <table className="tabela">
            <thead><tr><th>Última vez</th><th>Onde</th><th>Origem</th><th>Vezes</th><th className="some-no-celular">Quem</th><th /></tr></thead>
            <tbody>
              {lista.data.map(e => (
                <Fragment key={e.id}>
                  <tr className="linha-link" onClick={() => setAberto(aberto === e.id ? null : e.id)}>
                    <td style={{ whiteSpace: "nowrap" }}>{dataHora(e.ultimaVez)}</td>
                    <td><b>{e.onde}</b></td>
                    <td>{e.tipo === "tela" ? <Etiqueta tipo="aviso">Tela</Etiqueta> : <Etiqueta tipo="parada">Servidor</Etiqueta>}</td>
                    <td>{e.quantidade}</td>
                    <td className="some-no-celular">{e.pessoa ?? "—"}{e.fabrica ? ` · ${e.fabrica}` : ""}</td>
                    <td>{!e.resolvido && <button className="btn-linha" type="button" onClick={ev => { ev.stopPropagation(); resolver.mutate({ id: e.id }); }}>Resolvido</button>}</td>
                  </tr>
                  {aberto === e.id && (
                    <tr><td colSpan={6}><div className="resumo-erro">Primeira vez: {dataHora(e.primeiraVez)}<br />{e.resumo}</div></td></tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        )}
      </Quadro>
    </Secao>
  );
}
