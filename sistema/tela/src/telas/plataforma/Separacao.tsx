import { api } from "../../api";
import { Carregando, dataHora, Etiqueta, Quadro, Secao } from "../../ui";

/** Conferência ao vivo de que cada fábrica só enxerga o que é dela (e a plataforma guarda o que é seu). */
export function Separacao() {
  const c = api.plataforma.conferenciaDeSeparacao.useQuery();
  return (
    <Secao titulo="Separação dos assinantes" acoes={<button className="btn-linha" type="button" onClick={() => c.refetch()} disabled={c.isFetching}>{c.isFetching ? "Conferindo…" : "Conferir de novo"}</button>}>
      {!c.data ? <Carregando /> : (
        <>
          <p className={`aviso ${c.data.tudoCerto ? "ok" : "erro"}`}>
            {c.data.tudoCerto
              ? "Tudo certo: cada fábrica só enxerga os próprios dados, e o que é da plataforma (contratos, mensalidades, sessões, erros) só você vê."
              : "Atenção: alguma conferência falhou. Veja abaixo o que está fora do lugar."}{" "}
            Conferido no banco de verdade em {dataHora(c.data.conferidoEm)}.
          </p>
          <Quadro titulo="Conferências">
            <table className="tabela">
              <tbody>
                {c.data.itens.map(i => (
                  <tr key={i.item}>
                    <td style={{ width: 90 }}>{i.ok ? <Etiqueta tipo="ok">Certo</Etiqueta> : <Etiqueta tipo="parada">Problema</Etiqueta>}</td>
                    <td><b>{i.item}</b><div className="mudancas">{i.detalhe}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Quadro>
          <Quadro titulo="Dados de cada fábrica">
            <table className="tabela">
              <thead><tr><th>Fábrica</th><th>Usuários</th><th>Registros de histórico</th><th>Chamados</th></tr></thead>
              <tbody>{c.data.porFabrica.map(f => <tr key={f.fabrica}><td><b>{f.fabrica}</b></td><td>{f.usuarios}</td><td>{f.historico}</td><td>{f.chamados}</td></tr>)}</tbody>
            </table>
          </Quadro>
          <Quadro titulo="Como a separação funciona">
            <p className="dica" style={{ margin: 0 }}>
              São duas trancas. 1) O programa: toda tela de fábrica filtra pela fábrica de quem está usando. 2) O banco: mesmo que o
              programa erre, o banco só entrega linhas da fábrica da pessoa, e recusa ligar um dado a outra fábrica. A cada mudança no
              sistema, um teste automático entra na fábrica A e tenta ler, alterar e apagar dados da fábrica B por todas as funções;
              se algo passar, a publicação é barrada.
            </p>
          </Quadro>
        </>
      )}
    </Secao>
  );
}
