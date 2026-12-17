import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../api";
import { LIMITES } from "@compartilhado/limites";

const dataHora = (d: Date) => d.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

function NovaFabrica({ aoCriar }: { aoCriar: () => void }) {
  const [f, setF] = useState({ nome: "", nomeFantasia: "", cnpj: "", adminNome: "", adminUsuario: "", adminEmail: "" });
  const [criada, setCriada] = useState<{ usuario: string; senhaProvisoria: string } | null>(null);
  const criar = api.plataforma.criarFabrica.useMutation({
    onSuccess: r => {
      setCriada(r);
      setF({ nome: "", nomeFantasia: "", cnpj: "", adminNome: "", adminUsuario: "", adminEmail: "" });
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
    <section className="quadro">
      <h2>Nova fábrica</h2>
      {criada && (
        <div className="aviso ok" role="status">
          Fábrica criada. Passe ao administrador o usuário <b>{criada.usuario}</b> e a senha provisória abaixo. Ela aparece
          só agora; no primeiro acesso ele cria a dele.
          <div style={{ marginTop: 6 }}>
            <span className="senha-mostrada">{criada.senhaProvisoria}</span>
          </div>
        </div>
      )}
      {criar.error && <p className="aviso erro" role="alert">{criar.error.message}</p>}
      <form
        onSubmit={e => {
          e.preventDefault();
          setCriada(null);
          criar.mutate({
            nome: f.nome,
            nomeFantasia: f.nomeFantasia || undefined,
            cnpj: f.cnpj || undefined,
            admin: { nome: f.adminNome, usuario: f.adminUsuario, email: f.adminEmail },
          });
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
    </section>
  );
}

export function PainelDaPlataforma() {
  const consultas = useQueryClient();
  const utils = api.useUtils();
  const fabricas = api.plataforma.fabricas.useQuery();
  const erros = api.plataforma.errosRecentes.useQuery();
  const ativar = api.plataforma.ativarFabrica.useMutation({ onSuccess: () => utils.plataforma.fabricas.invalidate() });
  const entrar = api.plataforma.entrarNaFabrica.useMutation({ onSuccess: () => consultas.resetQueries() });
  const resolver = api.plataforma.resolverErro.useMutation({ onSuccess: () => utils.plataforma.errosRecentes.invalidate() });

  return (
    <main className="gut painel-plataforma">
      <div className="max">
        <div className="hello" style={{ marginBottom: 14 }}>
          <div className="eyebrow">Painel da plataforma</div>
          <h1 style={{ fontSize: 28 }}>Fábricas assinantes</h1>
        </div>

        <section className="quadro">
          <h2>Fábricas</h2>
          {fabricas.isLoading ? (
            <p className="vazio">Carregando…</p>
          ) : !fabricas.data?.length ? (
            <p className="vazio">Nenhuma fábrica ainda. Crie a primeira abaixo.</p>
          ) : (
            <table className="tabela">
              <thead>
                <tr>
                  <th>Fábrica</th>
                  <th className="some-no-celular">CNPJ</th>
                  <th>Usuários</th>
                  <th>Situação</th>
                  <th className="some-no-celular">Desde</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {fabricas.data.map(fb => (
                  <tr key={fb.id}>
                    <td>
                      <b>{fb.nomeFantasia || fb.nome}</b>
                      {fb.nomeFantasia && <div style={{ fontSize: 12, color: "var(--muted)" }}>{fb.nome}</div>}
                    </td>
                    <td className="some-no-celular">{fb.cnpj ? fb.cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5") : "—"}</td>
                    <td>{fb.usuarios}</td>
                    <td>
                      <span className={`etiqueta ${fb.ativa ? "ok" : "parada"}`}>{fb.ativa ? "Ativa" : "Inativa"}</span>
                    </td>
                    <td className="some-no-celular">{fb.criadaEm.toLocaleDateString("pt-BR")}</td>
                    <td>
                      <div className="acoes">
                        <button className="btn-linha" type="button" onClick={() => entrar.mutate({ id: fb.id })}>
                          Entrar
                        </button>
                        <button
                          className="btn-linha"
                          type="button"
                          onClick={() => {
                            if (fb.ativa && !confirm(`Desativar ${fb.nome}? Todos os usuários dela saem do sistema.`)) return;
                            ativar.mutate({ id: fb.id, ativa: !fb.ativa });
                          }}
                        >
                          {fb.ativa ? "Desativar" : "Reativar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <NovaFabrica aoCriar={() => utils.plataforma.fabricas.invalidate()} />

        <section className="quadro">
          <h2>Erros recentes</h2>
          {!erros.data?.length ? (
            <p className="vazio">Nenhum erro pendente.</p>
          ) : (
            <table className="tabela">
              <thead>
                <tr>
                  <th>Quando</th>
                  <th>Tipo</th>
                  <th>Onde</th>
                  <th className="some-no-celular">Quem</th>
                  <th>Vezes</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {erros.data.map(e => (
                  <tr key={e.id} title={e.resumo}>
                    <td>{dataHora(e.ultimaVez)}</td>
                    <td>{e.tipo === "erro" ? "Erro" : "Acesso negado"}</td>
                    <td>{e.onde}</td>
                    <td className="some-no-celular">
                      {e.pessoa ?? "—"}
                      {e.empresa ? ` · ${e.empresa}` : ""}
                    </td>
                    <td>{e.quantidade}</td>
                    <td>
                      <button className="btn-linha" type="button" onClick={() => resolver.mutate({ id: e.id })}>
                        Resolvido
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </main>
  );
}
