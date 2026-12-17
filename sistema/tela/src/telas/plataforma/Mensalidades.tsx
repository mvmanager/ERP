import { useState } from "react";
import { api } from "../../api";
import { Carregando, data, dinheiro, Etiqueta, Quadro, Secao } from "../../ui";
import { GraficoDeReceita } from "./Novidades";

const mesAtual = () => new Date().toISOString().slice(0, 7);

export function Mensalidades() {
  const utils = api.useUtils();
  const [competencia, setCompetencia] = useState(mesAtual());
  const [todas, setTodas] = useState(false);
  const lista = api.plataforma.mensalidades.useQuery({ competencia: todas ? undefined : competencia });
  const [aviso, setAviso] = useState<string | null>(null);
  const atualizar = () => { utils.plataforma.mensalidades.invalidate(); utils.plataforma.resumo.invalidate(); };
  const gerar = api.plataforma.gerarDoMes.useMutation({ onSuccess: r => { setAviso(`${r.criadas} mensalidade(s) criada(s) para ${competencia.split("-").reverse().join("/")}.`); atualizar(); } });
  const pagar = api.plataforma.registrarPagamento.useMutation({ onSuccess: atualizar });
  const linhas = lista.data ?? [];
  const soma = (f: (l: (typeof linhas)[number]) => boolean) => linhas.filter(f).reduce((s, l) => s + Number(l.valor), 0);
  return (
    <Secao titulo="Mensalidades">
      <Quadro titulo="Receita mês a mês">
        <GraficoDeReceita />
      </Quadro>
      <Quadro>
        <div className="filtros">
          <div className="campo"><label htmlFor="me-mes">Mês</label><input id="me-mes" type="month" value={competencia} disabled={todas} onChange={e => setCompetencia(e.target.value)} /></div>
          <label style={{ fontSize: 13, display: "flex", gap: 6, alignItems: "center" }}><input type="checkbox" checked={todas} onChange={e => setTodas(e.target.checked)} /> Todos os meses</label>
          <span style={{ flex: 1 }} />
          <button className="btn-principal btn-auto" type="button" disabled={gerar.isPending} onClick={() => gerar.mutate({ competencia })}>Gerar mensalidades do mês</button>
        </div>
        {aviso && <p className="aviso ok">{aviso}</p>}
        {(gerar.error ?? pagar.error) && <p className="aviso erro">{(gerar.error ?? pagar.error)!.message}</p>}
        <div className="numeros">
          <div><b>{dinheiro(soma(() => true))}</b><span>previsto</span></div>
          <div><b>{dinheiro(soma(l => !!l.pagoEm))}</b><span>recebido</span></div>
          <div><b style={{ color: "var(--bad)" }}>{dinheiro(soma(l => l.atrasada))}</b><span>atrasado</span></div>
          <div><b>{dinheiro(soma(l => !l.pagoEm && !l.atrasada))}</b><span>a vencer</span></div>
        </div>
        {lista.isLoading ? <Carregando /> : !linhas.length ? (
          <p className="vazio">Nenhuma mensalidade neste mês. Preencha o valor no contrato de cada fábrica e clique em "Gerar mensalidades do mês".</p>
        ) : (
          <table className="tabela">
            <thead><tr><th>Fábrica</th><th>Mês</th><th>Valor</th><th>Vencimento</th><th>Situação</th><th /></tr></thead>
            <tbody>
              {linhas.map(l => (
                <tr key={l.id}>
                  <td><b>{l.fabrica}</b></td>
                  <td>{l.competencia.split("-").reverse().join("/")}</td>
                  <td>{dinheiro(l.valor)}</td>
                  <td>{data(l.vencimento)}</td>
                  <td>{l.pagoEm ? <Etiqueta tipo="ok">Paga em {data(l.pagoEm)}{l.forma ? ` · ${l.forma}` : ""}</Etiqueta> : l.atrasada ? <Etiqueta tipo="parada">Atrasada</Etiqueta> : <Etiqueta tipo="info">A vencer</Etiqueta>}</td>
                  <td>
                    {l.pagoEm ? (
                      <button className="btn-linha" type="button" onClick={() => pagar.mutate({ id: l.id, pagoEm: null })}>Desfazer</button>
                    ) : (
                      <button className="btn-linha" type="button" onClick={() => { const forma = prompt("Como foi pago? (PIX, boleto, transferência…)", "PIX"); if (forma !== null) pagar.mutate({ id: l.id, pagoEm: new Date().toISOString().slice(0, 10), forma }); }}>Marcar como paga</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Quadro>
    </Secao>
  );
}
