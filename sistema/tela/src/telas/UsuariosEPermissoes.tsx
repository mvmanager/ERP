import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { CARTEIRAS, type Regras } from "@compartilhado/permissoes";
import { LIMITES } from "@compartilhado/limites";
import { api } from "../api";
import { Carregando, dataHora, Etiqueta, Quadro, Secao, SenhaMostrada } from "../ui";
import { ArvoreDePermissoes, contarExcecoes } from "./ArvoreDePermissoes";

/**
 * Usuários do sistema › Usuários e permissões (desenho aprovado em 08/12/2026; saiu do Suporte, que é só do Master): Usuários e Perfis e permissões.
 * A tela só esconde; quem confere de verdade é o servidor, em cada leitura e gravação.
 */
const SETORES = ["Vendas", "Representante", "Central de orçamentos", "Crédito", "PCP", "Engenharia", "Produção", "Expedição", "Financeiro", "Compras", "Qualidade", "TI", "Diretoria"];

type Senha = { usuario: string; senha: string } | null;

function Campo({ id, rotulo, valor, aoMudar, ...extra }: { id: string; rotulo: string; valor: string; aoMudar: (v: string) => void } & Record<string, unknown>) {
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      <input id={id} value={valor} onChange={e => aoMudar(e.target.value)} {...extra} />
    </div>
  );
}

/* ───────────── Ficha de uma pessoa (ou pessoa nova) ───────────── */
function FichaDaPessoa({ id, aoVoltar }: { id: number | "nova"; aoVoltar: () => void }) {
  const utils = api.useUtils();
  const consultas = useQueryClient();
  const [, navegar] = useLocation();
  const nova = id === "nova";
  const perfis = api.fabrica.usuarios.perfis.useQuery();
  const ficha = api.fabrica.usuarios.pessoa.useQuery({ id: nova ? 0 : id }, { enabled: !nova });
  const unidadesDaFabrica = api.fabrica.usuarios.unidades.useQuery();
  const [f, setF] = useState<{ nome: string; usuario: string; email: string; setor: string; celular: string; perfilId: number | null; excecoes: Regras; todasUnidades: boolean; unidades: number[] } | null>(null);
  const [senha, setSenha] = useState<Senha>(null);
  const [salvo, setSalvo] = useState("");

  const atual = f ?? (nova
    ? { nome: "", usuario: "", email: "", setor: "", celular: "", perfilId: null, excecoes: {}, todasUnidades: true, unidades: [] }
    : ficha.data ? { nome: ficha.data.nome, usuario: ficha.data.usuario, email: ficha.data.email ?? "", setor: ficha.data.setor ?? "", celular: ficha.data.celular ?? "", perfilId: ficha.data.perfilId, excecoes: ficha.data.excecoes, todasUnidades: ficha.data.todasUnidades, unidades: ficha.data.unidades } : null);
  const perfilId = atual?.perfilId ?? null;
  const perfil = api.fabrica.usuarios.perfil.useQuery({ id: perfilId ?? 0 }, { enabled: !!perfilId });

  const depois = () => { utils.fabrica.usuarios.pessoas.invalidate(); utils.fabrica.usuarios.perfis.invalidate(); };
  const criar = api.fabrica.usuarios.criarPessoa.useMutation({ onSuccess: r => { depois(); setSenha({ usuario: r.usuario, senha: r.senhaProvisoria }); } });
  const salvar = api.fabrica.usuarios.salvarPessoa.useMutation({ onSuccess: () => { depois(); utils.fabrica.usuarios.pessoa.invalidate(); setF(null); setSalvo("Alterações gravadas."); } });
  const redefinir = api.fabrica.usuarios.redefinirSenha.useMutation({ onSuccess: r => setSenha({ usuario: r.usuario, senha: r.senhaProvisoria }) });
  const ativar = api.fabrica.usuarios.ativar.useMutation({ onSuccess: () => { depois(); utils.fabrica.usuarios.pessoa.invalidate(); } });
  const verComo = api.fabrica.usuarios.verComo.useMutation({ onSuccess: async () => { await consultas.resetQueries(); navegar("/"); } });
  const erro = criar.error ?? salvar.error ?? redefinir.error ?? ativar.error ?? verComo.error;

  if (!nova && ficha.isLoading) return <Carregando />;
  if (!atual) return <p className="aviso erro">Pessoa não encontrada.</p>;
  if (senha) return (
    <Quadro titulo={nova ? "Pessoa criada" : "Senha provisória nova"}>
      <SenhaMostrada usuario={senha.usuario} senha={senha.senha} aoFechar={aoVoltar} />
    </Quadro>
  );
  const d = ficha.data;
  const admin = d?.papel === "admin";
  const mudar = (parte: Partial<typeof atual>) => { setSalvo(""); setF({ ...atual, ...parte }); };
  const excecoes = contarExcecoes(perfil.data?.regras ?? {}, atual.excecoes);

  return (
    <>
      <div className="secao-topo" style={{ marginTop: 0 }}>
        <button className="btn-linha" type="button" onClick={aoVoltar}>‹ Lista</button>
        <div className="hello">
          <h2 style={{ margin: 0 }}>{nova ? "Novo usuário" : d?.nome}</h2>
          {!nova && d && (
            <small className="nota-quadro" style={{ display: "block", textAlign: "left", maxWidth: "none" }}>
              {admin ? "Administrador da fábrica (pode tudo)" : perfil.data?.nome ?? "sem perfil"} · {d.usuario} · criado em {dataHora(d.criadoEm)}
            </small>
          )}
        </div>
        <span style={{ flex: 1 }} />
        {!nova && d && <Etiqueta tipo={d.ativo ? "ok" : "parada"}>{d.ativo ? "Ativo" : "Inativo"}</Etiqueta>}
        {!nova && d && !d.ehVoce && (
          <>
            {d.ativo && !admin && <button className="btn-linha" type="button" onClick={() => verComo.mutate({ id: d.id })}>Ver o sistema como</button>}
            <button className="btn-linha" type="button" onClick={() => redefinir.mutate({ id: d.id })}>Redefinir senha</button>
            <button className="btn-linha" type="button" onClick={() => ativar.mutate({ id: d.id, ativo: !d.ativo })}>{d.ativo ? "Desativar" : "Reativar"}</button>
          </>
        )}
      </div>
      {erro && <p className="aviso erro">{erro.message}</p>}
      {salvo && <p className="aviso ok">{salvo}</p>}
      <form
        onSubmit={e => {
          e.preventDefault();
          const dados = { nome: atual.nome, email: atual.email, setor: atual.setor, celular: atual.celular, perfilId: atual.perfilId, excecoes: atual.excecoes, todasUnidades: atual.todasUnidades, unidades: atual.unidades };
          if (nova) criar.mutate({ ...dados, usuario: atual.usuario });
          else salvar.mutate({ ...dados, id: d!.id });
        }}
      >
        <Quadro titulo="Dados e acesso" extra={<small className="nota-quadro">cada mudança fica no histórico (antes → depois)</small>}>
          <div className="campos-linha">
            <Campo id="us-nome" rotulo="Nome *" valor={atual.nome} aoMudar={v => mudar({ nome: v })} maxLength={LIMITES.nome} required />
            <Campo id="us-usuario" rotulo="Usuário (para entrar) *" valor={atual.usuario} aoMudar={v => mudar({ usuario: v })} maxLength={LIMITES.usuario} disabled={!nova} autoCapitalize="none" required />
            <Campo id="us-email" rotulo="E-mail" valor={atual.email} aoMudar={v => mudar({ email: v })} type="email" maxLength={LIMITES.email} />
            <div className="campo">
              <label htmlFor="us-setor">Setor</label>
              <select id="us-setor" value={atual.setor} onChange={e => mudar({ setor: e.target.value })}>
                <option value="">—</option>
                {[...new Set([...SETORES, atual.setor].filter(Boolean))].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <Campo id="us-cel" rotulo="Celular" valor={atual.celular} aoMudar={v => mudar({ celular: v })} maxLength={LIMITES.celular} />
            {!admin && (
              <div className="campo">
                <label htmlFor="us-perfil">Perfil (modelo) *</label>
                <select id="us-perfil" value={atual.perfilId ?? ""} onChange={e => mudar({ perfilId: e.target.value ? Number(e.target.value) : null })} required disabled={d?.ehVoce}>
                  <option value="">Escolha…</option>
                  {perfis.data?.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
                </select>
              </div>
            )}
          </div>
          {!admin && (unidadesDaFabrica.data?.length ?? 0) > 1 && (
            <div className="campo unidades-que-ve">
              <label>Unidades que vê</label>
              <div className="opcoes-linha">
                <label className="opcao">
                  <input type="radio" name="us-unid" checked={atual.todasUnidades} disabled={d?.ehVoce} onChange={() => mudar({ todasUnidades: true })} />
                  Todas (inclusive as novas)
                </label>
                <label className="opcao">
                  <input type="radio" name="us-unid" checked={!atual.todasUnidades} disabled={d?.ehVoce} onChange={() => mudar({ todasUnidades: false, unidades: atual.unidades.length ? atual.unidades : [] })} />
                  Só estas:
                </label>
                {unidadesDaFabrica.data!.filter(u => u.ativa || atual.unidades.includes(u.id)).map(u => (
                  <label key={u.id} className={`opcao${atual.todasUnidades ? " apagada" : ""}`}>
                    <input
                      type="checkbox"
                      disabled={atual.todasUnidades || d?.ehVoce}
                      checked={atual.todasUnidades || atual.unidades.includes(u.id)}
                      onChange={e => mudar({ unidades: e.target.checked ? [...atual.unidades, u.id] : atual.unidades.filter(x => x !== u.id) })}
                    />
                    {u.nome}{u.matriz ? " (matriz)" : ""}
                  </label>
                ))}
              </div>
            </div>
          )}
          {nova && <p className="vazio" style={{ padding: 0 }}>🔑 O sistema gera uma <b>senha provisória</b> (aparece uma vez, para você passar à pessoa); no primeiro acesso ela cria a dela.</p>}
        </Quadro>
        {admin ? (
          <Quadro titulo="O que pode acessar e fazer"><p className="vazio">O administrador da fábrica pode tudo, inclusive criar usuários e mudar permissões.</p></Quadro>
        ) : perfil.data ? (
          <Quadro
            titulo="O que pode acessar e fazer"
            extra={<small className="nota-quadro">vem do perfil <b>{perfil.data.nome}</b> · clientes: <b>{CARTEIRAS[perfil.data.carteira]}</b> · {excecoes ? <b>{excecoes} exceção(ões) só desta pessoa</b> : "autorize ou não só para esta pessoa"}</small>}
          >
            {excecoes > 0 && !d?.ehVoce && <button className="btn-linha" type="button" style={{ marginBottom: 8 }} onClick={() => mudar({ excecoes: {} })}>Voltar ao modelo (tirar exceções)</button>}
            <ArvoreDePermissoes modo="pessoa" base={perfil.data.regras} valor={atual.excecoes} aoMudar={d?.ehVoce ? undefined : v => mudar({ excecoes: v })} />
          </Quadro>
        ) : (
          <Quadro titulo="O que pode acessar e fazer"><p className="vazio">Escolha o perfil para ver o que a pessoa vai poder acessar.</p></Quadro>
        )}
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", margin: "10px 0 20px" }}>
          <button className="btn-linha" type="button" onClick={aoVoltar}>Cancelar</button>
          <button className="btn-principal btn-auto" type="submit" disabled={criar.isPending || salvar.isPending}>{nova ? "Criar usuário" : "Salvar"}</button>
        </div>
      </form>
      {!nova && d && d.historico.length > 0 && (
        <Quadro titulo="Histórico desta pessoa">
          <table className="tabela">
            <tbody>
              {d.historico.map(h => (
                <tr key={h.id}>
                  <td style={{ whiteSpace: "nowrap" }}>{dataHora(h.quando)}</td>
                  <td>{h.usuarioNome}</td>
                  <td>{h.acao}</td>
                  <td>{h.mudancas.map(([c, a, b]) => `${c}: ${a ?? "—"} → ${b ?? "—"}`).join(" · ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Quadro>
      )}
    </>
  );
}

/* ───────────── Lista de usuários (começa vazia; só busca no Filtrar) ───────────── */
function Pessoas() {
  const [sel, setSel] = useState<number | "nova" | null>(null);
  const [filtro, setFiltro] = useState({ busca: "", perfilId: "", setor: "", situacao: "ativos" as "ativos" | "inativos" | "todos" });
  const [buscado, setBuscado] = useState<typeof filtro | null>(null);
  const perfis = api.fabrica.usuarios.perfis.useQuery();
  const lista = api.fabrica.usuarios.pessoas.useQuery(
    buscado ? { busca: buscado.busca || undefined, perfilId: buscado.perfilId ? Number(buscado.perfilId) : undefined, setor: buscado.setor || undefined, situacao: buscado.situacao } : { situacao: "ativos" },
    { enabled: !!buscado },
  );
  if (sel !== null) return <FichaDaPessoa id={sel} aoVoltar={() => setSel(null)} />;
  return (
    <>
      <Quadro titulo="Usuários" extra={<button className="btn-principal btn-auto" type="button" onClick={() => setSel("nova")}>+ Novo usuário</button>}>
        <form className="campos-linha" onSubmit={e => { e.preventDefault(); setBuscado({ ...filtro }); }}>
          <div className="campo"><label htmlFor="f-busca">Nome, usuário ou e-mail</label><input id="f-busca" value={filtro.busca} onChange={e => setFiltro({ ...filtro, busca: e.target.value })} maxLength={120} /></div>
          <div className="campo"><label htmlFor="f-perfil">Perfil</label>
            <select id="f-perfil" value={filtro.perfilId} onChange={e => setFiltro({ ...filtro, perfilId: e.target.value })}><option value="">Todos</option>{perfis.data?.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}</select></div>
          <div className="campo"><label htmlFor="f-setor">Setor</label>
            <select id="f-setor" value={filtro.setor} onChange={e => setFiltro({ ...filtro, setor: e.target.value })}><option value="">Todos</option>{SETORES.map(s => <option key={s}>{s}</option>)}</select></div>
          <div className="campo"><label htmlFor="f-sit">Situação</label>
            <select id="f-sit" value={filtro.situacao} onChange={e => setFiltro({ ...filtro, situacao: e.target.value as typeof filtro.situacao })}><option value="ativos">Ativos</option><option value="inativos">Inativos</option><option value="todos">Todos</option></select></div>
          <div className="campo" style={{ alignSelf: "end", display: "flex", gap: 6, flexDirection: "row" }}>
            <button className="btn-principal btn-auto" type="submit">Filtrar</button>
            <button className="btn-linha" type="button" onClick={() => { setFiltro({ busca: "", perfilId: "", setor: "", situacao: "ativos" }); setBuscado(null); }}>Limpar filtros</button>
          </div>
        </form>
        {!buscado ? (
          <p className="vazio">Escolha os filtros e clique em <b>Filtrar</b> (ou só Filtrar para ver todos os ativos).</p>
        ) : lista.isLoading ? (
          <Carregando />
        ) : !lista.data?.linhas.length ? (
          <p className="vazio">Ninguém com esses filtros.</p>
        ) : (
          <>
            {lista.data.passouDoTeto && <p className="aviso">Mostrando os primeiros 500. Use os filtros para achar quem procura.</p>}
            <table className="tabela">
              <thead><tr><th>Nome</th><th>Usuário</th><th>Setor</th><th>Perfil</th><th>Unidades</th><th>Exceções</th><th>Situação</th></tr></thead>
              <tbody>
                {lista.data.linhas.map(u => (
                  <tr key={u.id} style={{ cursor: "pointer" }} onClick={() => setSel(u.id)}>
                    <td><b>{u.nome}</b></td>
                    <td>{u.usuario}</td>
                    <td>{u.setor ?? "—"}</td>
                    <td>{u.papel === "admin" ? "Administrador da fábrica" : u.perfilNome ?? "sem perfil"}</td>
                    <td>{u.papel === "admin" || u.todasUnidades ? "Todas" : u.unidades ?? "—"}</td>
                    <td>{u.excecoes ? <Etiqueta tipo="aviso">{u.excecoes}</Etiqueta> : "—"}</td>
                    <td><Etiqueta tipo={u.ativo ? "ok" : "parada"}>{u.ativo ? "Ativo" : "Inativo"}</Etiqueta></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </Quadro>
    </>
  );
}

/* ───────────── Perfis e permissões ───────────── */
function EditorDePerfil({ id, copiaDe, aoVoltar }: { id: number | "novo"; copiaDe?: number; aoVoltar: (novoId?: number) => void }) {
  const utils = api.useUtils();
  const origem = id === "novo" ? copiaDe : id;
  const atual = api.fabrica.usuarios.perfil.useQuery({ id: origem ?? 0 }, { enabled: !!origem });
  const [p, setP] = useState<{ nome: string; descricao: string; carteira: number; regras: Regras } | null>(null);
  const salvar = api.fabrica.usuarios.salvarPerfil.useMutation({ onSuccess: r => { utils.fabrica.usuarios.perfis.invalidate(); utils.fabrica.usuarios.perfil.invalidate(); aoVoltar(r.id); } });
  const apagar = api.fabrica.usuarios.apagarPerfil.useMutation({ onSuccess: () => { utils.fabrica.usuarios.perfis.invalidate(); aoVoltar(); } });
  if (origem && atual.isLoading) return <Carregando />;
  const v = p ?? (atual.data
    ? { nome: id === "novo" ? `${atual.data.nome} (cópia)` : atual.data.nome, descricao: atual.data.descricao ?? "", carteira: atual.data.carteira, regras: atual.data.regras }
    : { nome: "", descricao: "", carteira: 2, regras: {} });
  const mudar = (parte: Partial<typeof v>) => setP({ ...v, ...parte });
  const erro = salvar.error ?? apagar.error;
  return (
    <form onSubmit={e => { e.preventDefault(); salvar.mutate({ id: id === "novo" ? undefined : id, ...v }); }}>
      <div className="secao-topo" style={{ marginTop: 0 }}>
        <button className="btn-linha" type="button" onClick={() => aoVoltar()}>‹ Perfis</button>
        <h2 style={{ margin: 0 }}>{id === "novo" ? "Novo perfil" : v.nome}</h2>
        <span style={{ flex: 1 }} />
        {id !== "novo" && atual.data && atual.data.pessoas.length === 0 && (
          <button className="btn-linha" type="button" onClick={() => apagar.mutate({ id })}>Apagar perfil</button>
        )}
      </div>
      {erro && <p className="aviso erro">{erro.message}</p>}
      <Quadro titulo="Perfil" extra={id !== "novo" && atual.data ? <small className="nota-quadro">mudar aqui muda para todos que usam: {atual.data.pessoas.length ? atual.data.pessoas.map(x => x.nome).join(", ") : "ninguém ainda"}</small> : undefined}>
        <div className="campos-linha">
          <Campo id="pf-nome" rotulo="Nome *" valor={v.nome} aoMudar={x => mudar({ nome: x })} maxLength={LIMITES.perfilNome} required />
          <Campo id="pf-desc" rotulo="Descrição" valor={v.descricao} aoMudar={x => mudar({ descricao: x })} maxLength={LIMITES.perfilDescricao} />
          <div className="campo">
            <label htmlFor="pf-cart">Clientes que enxerga</label>
            <select id="pf-cart" value={v.carteira} onChange={e => mudar({ carteira: Number(e.target.value) })}>
              {CARTEIRAS.map((c, i) => <option key={c} value={i}>{c}</option>)}
            </select>
          </div>
        </div>
      </Quadro>
      <Quadro titulo="O que pode acessar e fazer" extra={<small className="nota-quadro">submódulo não autorizado bloqueia tudo de lá</small>}>
        <ArvoreDePermissoes modo="perfil" valor={v.regras} aoMudar={r => mudar({ regras: r })} />
      </Quadro>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", margin: "10px 0 20px" }}>
        <button className="btn-linha" type="button" onClick={() => aoVoltar()}>Cancelar</button>
        <button className="btn-principal btn-auto" type="submit" disabled={salvar.isPending}>{id === "novo" ? "Criar perfil" : "Salvar perfil"}</button>
      </div>
    </form>
  );
}

function Perfis() {
  const [sel, setSel] = useState<{ id: number | "novo"; copiaDe?: number } | null>(null);
  const lista = api.fabrica.usuarios.perfis.useQuery();
  if (sel) return <EditorDePerfil key={`${sel.id}-${sel.copiaDe ?? ""}`} id={sel.id} copiaDe={sel.copiaDe} aoVoltar={() => setSel(null)} />;
  return (
    <Quadro titulo="Perfis e permissões" extra={<button className="btn-principal btn-auto" type="button" onClick={() => setSel({ id: "novo" })}>+ Novo perfil</button>}>
      <p className="vazio" style={{ padding: "0 0 8px" }}>Os perfis são os modelos: cada pessoa recebe um e, se precisar, ganha exceções só dela.</p>
      {lista.isLoading ? <Carregando /> : (
        <table className="tabela">
          <thead><tr><th>Perfil</th><th>O que faz</th><th>Clientes</th><th>Pessoas</th><th /></tr></thead>
          <tbody>
            {lista.data?.map(p => (
              <tr key={p.id}>
                <td><button className="btn-linha" type="button" onClick={() => setSel({ id: p.id })}><b>{p.nome}</b></button></td>
                <td>{p.descricao ?? "—"}</td>
                <td>{CARTEIRAS[p.carteira]}</td>
                <td>{p.pessoas}</td>
                <td><button className="btn-linha" type="button" onClick={() => setSel({ id: "novo", copiaDe: p.id })}>Copiar como novo</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Quadro>
  );
}

export function UsuariosEPermissoes() {
  const [aba, setAba] = useState<"pessoas" | "perfis">("pessoas");
  const eu = api.entrada.eu.useQuery();
  const pode = eu.data?.permissoes?.acoes.includes("gerirUsuarios");
  return (
    <Secao titulo="Usuários e permissões" voltar="/" rotulo="Usuários do sistema">
      {!pode ? (
        <p className="aviso erro">Você não tem autorização para criar usuários e mudar permissões.</p>
      ) : (
        <>
          <div className="tabs" role="tablist" style={{ marginTop: 6, marginBottom: 12 }}>
            <button className="tab" role="tab" type="button" aria-selected={aba === "pessoas"} onClick={() => setAba("pessoas")}>Usuários</button>
            <button className="tab" role="tab" type="button" aria-selected={aba === "perfis"} onClick={() => setAba("perfis")}>Perfis e permissões</button>
          </div>
          {aba === "pessoas" ? <Pessoas /> : <Perfis />}
        </>
      )}
    </Secao>
  );
}
