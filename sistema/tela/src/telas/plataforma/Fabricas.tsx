import { useState } from "react";
import { useLocation } from "wouter";
import { api } from "../../api";
import { LIMITES } from "@compartilhado/limites";
import { cnpjFormatado, dinheiro, Etiqueta, haQuanto, Quadro, Secao, SenhaMostrada, Carregando } from "../../ui";

function NovaFabrica({ aoCriar }: { aoCriar: () => void }) {
  const vazio = { nome: "", nomeFantasia: "", cnpj: "", adminNome: "", adminUsuario: "", adminEmail: "" };
  const [f, setF] = useState(vazio);
  const [criada, setCriada] = useState<{ usuario: string; senhaProvisoria: string } | null>(null);
  const criar = api.plataforma.criarFabrica.useMutation({
    onSuccess: r => {
      setCriada(r);
      setF(vazio);
      aoCriar();
    },
  });
  const campo = (chave: keyof typeof f, rotulo: string, max: number, extra: Record<string, unknown> = {}) => (
    <div className="campo">
      <label htmlFor={`nf-${chave}`}>{rotulo}</label>
      <input id={`nf-${chave}`} maxLength={max} value={f[chave]} onChange={e => setF({ ...f, [chave]: e.target.value })} {...extra} />
    </div>
  );
  return (
    <Quadro titulo="Nova fábrica">
      {criada && <SenhaMostrada usuario={criada.usuario} senha={criada.senhaProvisoria} aoFechar={() => setCriada(null)} />}
      {criar.error && <p className="aviso erro" role="alert">{criar.error.message}</p>}
      <form
        onSubmit={e => {
          e.preventDefault();
          setCriada(null);
          criar.mutate({ nome: f.nome, nomeFantasia: f.nomeFantasia || undefined, cnpj: f.cnpj || undefined, admin: { nome: f.adminNome, usuario: f.adminUsuario, email: f.adminEmail } });
        }}
      >
        <div className="campos-linha">
          {campo("nome", "Razão social", LIMITES.empresaNome, { required: true })}
          {campo("nomeFantasia", "Nome fantasia", LIMITES.empresaNome)}
          {campo("cnpj", "CNPJ", 18, { inputMode: "numeric" })}
        </div>
        <div className="campos-linha">
          {campo("adminNome", "Administrador (nome)", LIMITES.nome, { required: true })}
          {campo("adminUsuario", "Usuário de entrada", LIMITES.usuario, { required: true, autoCapitalize: "none" })}
          {campo("adminEmail", "E-mail", LIMITES.email, { type: "email" })}
        </div>
        <button className="btn-principal btn-auto" type="submit" disabled={criar.isPending}>
          {criar.isPending ? "Criando…" : "Criar fábrica"}
        </button>
      </form>
    </Quadro>
  );
}

export function Fabricas() {
  const [, navegar] = useLocation();
  const utils = api.useUtils();
  const lista = api.plataforma.fabricas.useQuery();
  const [novo, setNovo] = useState(false);
  return (
    <Secao titulo="Fábricas (seus clientes)" acoes={<button className="btn-principal btn-auto" type="button" onClick={() => setNovo(v => !v)}>{novo ? "Fechar" : "+ Nova fábrica"}</button>}>
      {novo && <NovaFabrica aoCriar={() => utils.plataforma.fabricas.invalidate()} />}
      <Quadro>
        {lista.isLoading ? (
          <Carregando />
        ) : !lista.data?.length ? (
          <p className="vazio">Nenhuma fábrica ainda. Clique em "+ Nova fábrica".</p>
        ) : (
          <table className="tabela">
            <thead>
              <tr>
                <th>Fábrica</th>
                <th>Situação</th>
                <th>Usuários</th>
                <th className="some-no-celular">Unidades</th>
                <th>Conectados</th>
                <th className="some-no-celular">Último acesso</th>
                <th className="some-no-celular">Alterações 7 dias</th>
                <th className="some-no-celular">Plano</th>
                <th>Pendências</th>
              </tr>
            </thead>
            <tbody>
              {lista.data.map(fb => {
                const dias = fb.ultimoAcesso ? (Date.now() - new Date(fb.ultimoAcesso).getTime()) / 86_400_000 : 99;
                return (
                  <tr key={fb.id} className="linha-link" onClick={() => navegar(`/plataforma/fabricas/${fb.id}`)}>
                    <td>
                      <b>{fb.nomeFantasia || fb.nome}</b>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>{cnpjFormatado(fb.cnpj)}</div>
                    </td>
                    <td>
                      {fb.dadosApagadosEm ? <Etiqueta tipo="parada">Dados apagados</Etiqueta> : fb.ativa ? <Etiqueta tipo="ok">Ativa</Etiqueta> : <Etiqueta tipo="parada">Inativa</Etiqueta>}
                    </td>
                    <td>
                      {fb.usuarios}
                      {fb.limiteUsuarios ? ` / ${fb.limiteUsuarios}` : ""}
                    </td>
                    <td className="some-no-celular">{fb.unidades}</td>
                    <td>{fb.conectadosAgora ? <Etiqueta tipo="ok">{fb.conectadosAgora} agora</Etiqueta> : `${fb.entraramHoje} hoje`}</td>
                    <td className="some-no-celular">{fb.ativa && dias > 7 ? <Etiqueta tipo="aviso">{haQuanto(fb.ultimoAcesso)}</Etiqueta> : haQuanto(fb.ultimoAcesso)}</td>
                    <td className="some-no-celular">{fb.alteracoes7Dias}</td>
                    <td className="some-no-celular">
                      {fb.plano ?? "—"}
                      {fb.valorMensal ? <div style={{ fontSize: 12, color: "var(--muted)" }}>{dinheiro(fb.valorMensal)} · dia {fb.diaVencimento ?? "—"}</div> : null}
                    </td>
                    <td>
                      <div className="acoes">
                        {fb.fimContrato && fb.fimContrato <= new Date(Date.now() + 60 * 86_400_000).toISOString().slice(0, 10) && (
                          <Etiqueta tipo="aviso">Contrato até {fb.fimContrato.split("-").reverse().join("/")}</Etiqueta>
                        )}
                        {fb.mensalidadesAtrasadas > 0 && <Etiqueta tipo="parada">{fb.mensalidadesAtrasadas} atrasada(s)</Etiqueta>}
                        {fb.chamadosAbertos > 0 && <Etiqueta tipo="info">{fb.chamadosAbertos} chamado(s)</Etiqueta>}
                        {!fb.mensalidadesAtrasadas && !fb.chamadosAbertos && !fb.fimContrato && "—"}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Quadro>
    </Secao>
  );
}
