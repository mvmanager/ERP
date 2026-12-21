import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../../api";
import { LIMITES } from "@compartilhado/limites";
import { Carregando, cnpjFormatado, data, dataHora, dinheiro, Etiqueta, haQuanto, Quadro, Secao, SenhaMostrada } from "../../ui";

type Assinatura = {
  plano: string; valorMensal: string; diaVencimento: string; inicioContrato: string; fimContrato: string; limiteUsuarios: string;
  contatoNome: string; contatoEmail: string; contatoTelefone: string; anotacoes: string;
};

function Contrato({ fabricaId, inicial }: { fabricaId: number; inicial: Partial<Record<keyof Assinatura, unknown>> | null }) {
  const utils = api.useUtils();
  const paraTexto = (v: unknown) => (v === null || v === undefined ? "" : String(v));
  const [a, setA] = useState<Assinatura>(() => ({
    plano: paraTexto(inicial?.plano), valorMensal: paraTexto(inicial?.valorMensal), diaVencimento: paraTexto(inicial?.diaVencimento),
    inicioContrato: paraTexto(inicial?.inicioContrato), fimContrato: paraTexto(inicial?.fimContrato), limiteUsuarios: paraTexto(inicial?.limiteUsuarios), contatoNome: paraTexto(inicial?.contatoNome),
    contatoEmail: paraTexto(inicial?.contatoEmail), contatoTelefone: paraTexto(inicial?.contatoTelefone), anotacoes: paraTexto(inicial?.anotacoes),
  }));
  const [salvo, setSalvo] = useState(false);
  const salvar = api.plataforma.salvarAssinatura.useMutation({
    onSuccess: () => {
      setSalvo(true);
      utils.plataforma.fabrica.invalidate({ id: fabricaId });
    },
  });
  const campo = (k: keyof Assinatura, rotulo: string, extra: Record<string, unknown> = {}) => (
    <div className="campo">
      <label htmlFor={`as-${k}`}>{rotulo}</label>
      <input id={`as-${k}`} value={a[k]} onChange={e => { setSalvo(false); setA({ ...a, [k]: e.target.value }); }} {...extra} />
    </div>
  );
  const num = (s: string) => (s.trim() === "" ? null : Number(s.replace(",", ".")));
  return (
    <Quadro titulo="Contrato (só você vê)">
      {salvar.error && <p className="aviso erro">{salvar.error.message}</p>}
      {salvo && <p className="aviso ok">Contrato gravado.</p>}
      <form
        onSubmit={e => {
          e.preventDefault();
          salvar.mutate({
            fabricaId, plano: a.plano || null, valorMensal: num(a.valorMensal), diaVencimento: num(a.diaVencimento),
            inicioContrato: a.inicioContrato || null, fimContrato: a.fimContrato || null, limiteUsuarios: num(a.limiteUsuarios), contatoNome: a.contatoNome || null,
            contatoEmail: a.contatoEmail, contatoTelefone: a.contatoTelefone || null, anotacoes: a.anotacoes || null,
          });
        }}
      >
        <div className="campos-linha">
          {campo("plano", "Plano", { maxLength: 60, placeholder: "Ex.: Completo" })}
          {campo("valorMensal", "Mensalidade (R$)", { inputMode: "decimal" })}
          {campo("diaVencimento", "Dia do vencimento", { inputMode: "numeric", placeholder: "1 a 28" })}
          {campo("inicioContrato", "Início", { type: "date" })}
          {campo("fimContrato", "Fim do contrato", { type: "date" })}
          {campo("limiteUsuarios", "Limite de usuários", { inputMode: "numeric" })}
        </div>
        <div className="campos-linha">
          {campo("contatoNome", "Contato", { maxLength: 120 })}
          {campo("contatoEmail", "E-mail do contato", { type: "email", maxLength: 160 })}
          {campo("contatoTelefone", "Telefone", { maxLength: 30 })}
        </div>
        <div className="campo">
          <label htmlFor="as-anotacoes">Anotações</label>
          <textarea id="as-anotacoes" maxLength={4000} value={a.anotacoes} onChange={e => { setSalvo(false); setA({ ...a, anotacoes: e.target.value }); }} />
        </div>
        <button className="btn-principal btn-auto" type="submit" disabled={salvar.isPending}>Gravar contrato</button>
      </form>
    </Quadro>
  );
}

function Pessoas({ fabricaId, pessoas }: { fabricaId: number; pessoas: { id: number; nome: string; usuario: string; email: string | null; papel: string; ativo: boolean; trocarSenha: boolean; ultimoAcesso: Date | null; aparelhos: number }[] }) {
  const utils = api.useUtils();
  const consultas = useQueryClient();
  const [senha, setSenha] = useState<{ usuario: string; senhaProvisoria: string } | null>(null);
  const [novo, setNovo] = useState<{ nome: string; usuario: string; email: string; papel: "admin" | "usuario" } | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const atualizar = () => utils.plataforma.fabrica.invalidate({ id: fabricaId });
  const criar = api.plataforma.criarUsuario.useMutation({ onSuccess: r => { setSenha(r); setNovo(null); atualizar(); } });
  const redefinir = api.plataforma.redefinirSenha.useMutation({ onSuccess: r => { setSenha(r); atualizar(); } });
  const desconectar = api.plataforma.desconectarPessoa.useMutation({ onSuccess: r => { setAviso(`${r.aparelhos} aparelho(s) desconectado(s).`); atualizar(); } });
  const ativar = api.plataforma.ativarPessoa.useMutation({ onSuccess: atualizar });
  const verComo = api.plataforma.verComo.useMutation({ onSuccess: () => consultas.resetQueries() });
  const erro = criar.error ?? redefinir.error ?? desconectar.error ?? ativar.error ?? verComo.error;
  return (
    <Quadro titulo="Usuários" extra={<button className="btn-linha" type="button" onClick={() => setNovo(novo ? null : { nome: "", usuario: "", email: "", papel: "usuario" })}>{novo ? "Fechar" : "+ Novo usuário"}</button>}>
      {senha && <SenhaMostrada usuario={senha.usuario} senha={senha.senhaProvisoria} aoFechar={() => setSenha(null)} />}
      {aviso && <p className="aviso info">{aviso}</p>}
      {erro && <p className="aviso erro">{erro.message}</p>}
      {novo && (
        <form className="filtros" onSubmit={e => { e.preventDefault(); criar.mutate({ fabricaId, ...novo }); }}>
          <div className="campo"><label htmlFor="nu-nome">Nome</label><input id="nu-nome" required maxLength={LIMITES.nome} value={novo.nome} onChange={e => setNovo({ ...novo, nome: e.target.value })} /></div>
          <div className="campo"><label htmlFor="nu-usuario">Usuário</label><input id="nu-usuario" required maxLength={LIMITES.usuario} autoCapitalize="none" value={novo.usuario} onChange={e => setNovo({ ...novo, usuario: e.target.value })} /></div>
          <div className="campo"><label htmlFor="nu-email">E-mail</label><input id="nu-email" type="email" maxLength={LIMITES.email} value={novo.email} onChange={e => setNovo({ ...novo, email: e.target.value })} /></div>
          <div className="campo"><label htmlFor="nu-papel">Perfil</label>
            <select id="nu-papel" value={novo.papel} onChange={e => setNovo({ ...novo, papel: e.target.value as "admin" | "usuario" })}><option value="usuario">Usuário</option><option value="admin">Administrador</option></select>
          </div>
          <button className="btn-principal btn-auto" type="submit" disabled={criar.isPending}>Criar</button>
        </form>
      )}
      <table className="tabela">
        <thead><tr><th>Pessoa</th><th>Perfil</th><th>Situação</th><th className="some-no-celular">Último acesso</th><th className="some-no-celular">Aparelhos</th><th /></tr></thead>
        <tbody>
          {pessoas.map(p => (
            <tr key={p.id}>
              <td><b>{p.nome}</b><div style={{ fontSize: 12, color: "var(--muted)" }}>{p.usuario}{p.email ? ` · ${p.email}` : ""}</div></td>
              <td>{p.papel === "admin" ? "Administrador" : "Usuário"}</td>
              <td>{!p.ativo ? <Etiqueta tipo="parada">Inativo</Etiqueta> : p.trocarSenha ? <Etiqueta tipo="aviso">Senha provisória</Etiqueta> : <Etiqueta tipo="ok">Ativo</Etiqueta>}</td>
              <td className="some-no-celular">{haQuanto(p.ultimoAcesso)}</td>
              <td className="some-no-celular">{p.aparelhos}</td>
              <td>
                <div className="acoes">
                  <button className="btn-linha" type="button" disabled={!p.ativo} title="Ver o sistema como esta pessoa (só leitura, 1 hora)" onClick={() => verComo.mutate({ usuarioId: p.id })}>Ver como</button>
                  <button className="btn-linha" type="button" onClick={() => confirm(`Gerar senha provisória nova para ${p.nome}? Os aparelhos dela saem.`) && redefinir.mutate({ usuarioId: p.id })}>Redefinir senha</button>
                  <button className="btn-linha" type="button" disabled={!p.aparelhos} onClick={() => desconectar.mutate({ usuarioId: p.id })}>Desconectar</button>
                  <button className="btn-linha" type="button" onClick={() => ativar.mutate({ usuarioId: p.id, ativo: !p.ativo })}>{p.ativo ? "Desativar" : "Reativar"}</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Quadro>
  );
}

type Unidade = { id: number; nome: string; cnpj: string | null; cidade: string | null; uf: string | null; matriz: boolean; ativa: boolean };

/** Matriz e filiais da fábrica (só o Master cadastra; o administrador decide quem vê cada uma). */
function Unidades({ fabricaId, unidades }: { fabricaId: number; unidades: Unidade[] }) {
  const utils = api.useUtils();
  const vazio = { id: undefined as number | undefined, nome: "", cnpj: "", cidade: "", uf: "" };
  const [ed, setEd] = useState<typeof vazio | null>(null);
  const atualizar = () => { utils.plataforma.fabrica.invalidate({ id: fabricaId }); utils.plataforma.fabricas.invalidate(); };
  const salvar = api.plataforma.salvarUnidade.useMutation({ onSuccess: () => { setEd(null); atualizar(); } });
  const ativar = api.plataforma.ativarUnidade.useMutation({ onSuccess: atualizar });
  const erro = salvar.error ?? ativar.error;
  return (
    <Quadro
      titulo={`Unidades (${unidades.filter(u => u.ativa).length})`}
      extra={<button className="btn-linha" type="button" onClick={() => setEd(ed ? null : vazio)}>{ed ? "Fechar" : "+ Nova unidade"}</button>}
    >
      <p className="nota-quadro">Matriz e filiais (outros CNPJs do mesmo dono). Clientes, produtos e preços são da fábrica inteira; estoque, produção, pedidos, notas e contas são de cada unidade. O administrador da fábrica escolhe quem vê cada uma.</p>
      {erro && <p className="aviso erro">{erro.message}</p>}
      {ed && (
        <form className="filtros" onSubmit={e => { e.preventDefault(); salvar.mutate({ fabricaId, ...ed }); }}>
          <div className="campo"><label htmlFor="un-nome">Nome</label><input id="un-nome" required maxLength={LIMITES.unidadeNome} placeholder="Filial Sumaré" value={ed.nome} onChange={e => setEd({ ...ed, nome: e.target.value })} /></div>
          <div className="campo"><label htmlFor="un-cnpj">CNPJ</label><input id="un-cnpj" maxLength={18} value={ed.cnpj} onChange={e => setEd({ ...ed, cnpj: e.target.value })} /></div>
          <div className="campo"><label htmlFor="un-cidade">Cidade</label><input id="un-cidade" maxLength={LIMITES.cidade} value={ed.cidade} onChange={e => setEd({ ...ed, cidade: e.target.value })} /></div>
          <div className="campo" style={{ maxWidth: 70 }}><label htmlFor="un-uf">UF</label><input id="un-uf" maxLength={2} value={ed.uf} onChange={e => setEd({ ...ed, uf: e.target.value.toUpperCase() })} /></div>
          <button className="btn-principal btn-auto" type="submit" disabled={salvar.isPending}>{ed.id ? "Gravar" : "Criar unidade"}</button>
        </form>
      )}
      <table className="tabela">
        <thead><tr><th>Unidade</th><th>CNPJ</th><th className="some-no-celular">Cidade</th><th>Situação</th><th /></tr></thead>
        <tbody>
          {unidades.map(u => (
            <tr key={u.id}>
              <td><b>{u.nome}</b> {u.matriz && <Etiqueta tipo="info">Matriz</Etiqueta>}</td>
              <td className="mono">{cnpjFormatado(u.cnpj)}</td>
              <td className="some-no-celular">{u.cidade ? `${u.cidade}${u.uf ? "/" + u.uf : ""}` : "—"}</td>
              <td>{u.ativa ? <Etiqueta tipo="ok">Ativa</Etiqueta> : <Etiqueta tipo="parada">Inativa</Etiqueta>}</td>
              <td>
                <div className="acoes">
                  <button className="btn-linha" type="button" onClick={() => setEd({ id: u.id, nome: u.nome, cnpj: cnpjFormatado(u.cnpj).replace("—", ""), cidade: u.cidade ?? "", uf: u.uf ?? "" })}>Editar</button>
                  {!u.matriz && <button className="btn-linha" type="button" onClick={() => { if (!u.ativa || confirm(`Desativar ${u.nome}? Quem só vê esta unidade deixa de ver o movimento dela.`)) ativar.mutate({ fabricaId, id: u.id, ativa: !u.ativa }); }}>{u.ativa ? "Desativar" : "Reativar"}</button>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Quadro>
  );
}

function DadosDaFabrica({ f }: { f: { id: number; nome: string; nomeFantasia: string | null; cnpj: string | null } }) {
  const utils = api.useUtils();
  const [d, setD] = useState({ nome: f.nome, nomeFantasia: f.nomeFantasia ?? "", cnpj: cnpjFormatado(f.cnpj).replace("—", "") });
  useEffect(() => setD({ nome: f.nome, nomeFantasia: f.nomeFantasia ?? "", cnpj: cnpjFormatado(f.cnpj).replace("—", "") }), [f]);
  const salvar = api.plataforma.editarFabrica.useMutation({ onSuccess: () => { utils.plataforma.fabrica.invalidate({ id: f.id }); utils.plataforma.fabricas.invalidate(); } });
  return (
    <Quadro titulo="Dados da fábrica">
      {salvar.error && <p className="aviso erro">{salvar.error.message}</p>}
      <form onSubmit={e => { e.preventDefault(); salvar.mutate({ id: f.id, ...d }); }}>
        <div className="campos-linha">
          <div className="campo"><label htmlFor="df-nome">Razão social</label><input id="df-nome" required maxLength={LIMITES.empresaNome} value={d.nome} onChange={e => setD({ ...d, nome: e.target.value })} /></div>
          <div className="campo"><label htmlFor="df-fantasia">Nome fantasia</label><input id="df-fantasia" maxLength={LIMITES.empresaNome} value={d.nomeFantasia} onChange={e => setD({ ...d, nomeFantasia: e.target.value })} /></div>
          <div className="campo"><label htmlFor="df-cnpj">CNPJ</label><input id="df-cnpj" maxLength={18} value={d.cnpj} onChange={e => setD({ ...d, cnpj: e.target.value })} /></div>
        </div>
        <button className="btn-linha" type="submit" disabled={salvar.isPending}>{salvar.isSuccess ? "Gravado ✓" : "Gravar dados"}</button>
      </form>
    </Quadro>
  );
}

function salvarArquivo(nome: string, conteudo: unknown) {
  const blob = new Blob([JSON.stringify(conteudo, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = nome;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

export function FichaDaFabrica() {
  const { id } = useParams<{ id: string }>();
  const fabricaId = Number(id);
  const consultas = useQueryClient();
  const utils = api.useUtils();
  const ficha = api.plataforma.fabrica.useQuery({ id: fabricaId }, { enabled: fabricaId > 0 });
  const [aviso, setAviso] = useState<string | null>(null);
  const entrar = api.plataforma.entrarNaFabrica.useMutation({ onSuccess: () => consultas.resetQueries() });
  const ativar = api.plataforma.ativarFabrica.useMutation({ onSuccess: () => { utils.plataforma.fabrica.invalidate({ id: fabricaId }); utils.plataforma.fabricas.invalidate(); } });
  const desconectar = api.plataforma.desconectarFabrica.useMutation({ onSuccess: r => { setAviso(`${r.aparelhos} aparelho(s) desconectado(s).`); utils.plataforma.fabrica.invalidate({ id: fabricaId }); } });
  const baixar = api.plataforma.baixarDados.useMutation({ onSuccess: r => salvarArquivo(`dados-fabrica-${fabricaId}-${new Date().toISOString().slice(0, 10)}.json`, r) });
  const apagar = api.plataforma.apagarDados.useMutation({ onSuccess: () => { setAviso("Todos os dados da fábrica foram apagados. Ficaram o cadastro, o contrato e as mensalidades."); utils.plataforma.fabrica.invalidate({ id: fabricaId }); } });
  if (ficha.isLoading) return <Secao titulo="Fábrica" voltar="/plataforma/fabricas" rotulo="Fábricas"><Carregando /></Secao>;
  if (!ficha.data) return <Secao titulo="Fábrica não encontrada" voltar="/plataforma/fabricas" rotulo="Fábricas"><span /></Secao>;
  const { fabrica: f, assinatura, pessoas, ultimas, contas, chamados, unidades } = ficha.data;
  const erro = entrar.error ?? ativar.error ?? desconectar.error ?? baixar.error ?? apagar.error;
  return (
    <Secao
      titulo={f.nomeFantasia || f.nome}
      voltar="/plataforma/fabricas"
      rotulo={`Fábricas · ${f.ativa ? "ativa" : "inativa"} desde ${data(f.criadaEm)}`}
      acoes={
        <div className="acoes">
          <button className="btn-principal btn-auto" type="button" disabled={!f.ativa} onClick={() => entrar.mutate({ id: fabricaId })}>Entrar na fábrica</button>
          <button className="btn-linha" type="button" onClick={() => desconectar.mutate({ fabricaId })}>Desconectar todos</button>
          <button className="btn-linha" type="button" onClick={() => { if (!f.ativa || confirm(`Desativar ${f.nome}? Todos os usuários dela saem do sistema.`)) ativar.mutate({ id: fabricaId, ativa: !f.ativa }); }}>{f.ativa ? "Desativar" : "Reativar"}</button>
        </div>
      }
    >
      {aviso && <p className="aviso info">{aviso}</p>}
      {erro && <p className="aviso erro">{erro.message}</p>}
      <div className="grade-2">
        <DadosDaFabrica f={f} />
        <Quadro titulo="Mensalidades" extra={<Link className="btn-linha" href="/plataforma/mensalidades">Todas</Link>}>
          {!contas.length ? <p className="vazio">Nenhuma mensalidade lançada.</p> : (
            <table className="tabela">
              <thead><tr><th>Mês</th><th>Valor</th><th>Vencimento</th><th>Situação</th></tr></thead>
              <tbody>{contas.map(m => (
                <tr key={m.id}><td>{m.competencia.split("-").reverse().join("/")}</td><td>{dinheiro(m.valor)}</td><td>{data(m.vencimento)}</td>
                  <td>{m.pagoEm ? <Etiqueta tipo="ok">Paga {data(m.pagoEm)}</Etiqueta> : m.vencimento < new Date().toISOString().slice(0, 10) ? <Etiqueta tipo="parada">Atrasada</Etiqueta> : <Etiqueta tipo="info">A vencer</Etiqueta>}</td></tr>
              ))}</tbody>
            </table>
          )}
        </Quadro>
      </div>
      <Unidades fabricaId={fabricaId} unidades={unidades} />
      <Contrato key={assinatura?.atualizadaEm?.toString() ?? "novo"} fabricaId={fabricaId} inicial={assinatura} />
      <Pessoas fabricaId={fabricaId} pessoas={pessoas} />
      <div className="grade-2">
        <Quadro titulo="Últimas ações nesta fábrica" extra={<Link className="btn-linha" href={`/plataforma/acoes?fabrica=${fabricaId}`}>Ver todas</Link>}>
          {!ultimas.length ? <p className="vazio">Nada registrado ainda.</p> : (
            <table className="tabela"><tbody>{ultimas.map(h => (
              <tr key={h.id}><td style={{ whiteSpace: "nowrap" }}>{dataHora(h.quando)}</td><td><b>{h.usuarioNome}</b> {h.acao.toLowerCase()} {h.tipo.toLowerCase()} {h.registroNome ? `“${h.registroNome}”` : ""}</td></tr>
            ))}</tbody></table>
          )}
        </Quadro>
        <Quadro titulo="Chamados abertos" extra={<Link className="btn-linha" href="/plataforma/chamados">Todos</Link>}>
          {!chamados.length ? <p className="vazio">Nenhum chamado aberto.</p> : (
            <table className="tabela"><tbody>{chamados.map(c => (
              <tr key={c.id}><td><Link href={`/plataforma/chamados/${c.id}`}>#{c.numero} {c.titulo}</Link></td><td>{haQuanto(c.atualizadoEm)}</td></tr>
            ))}</tbody></table>
          )}
        </Quadro>
      </div>
      <Quadro titulo="Dados da fábrica (LGPD)">
        <p className="dica" style={{ margin: "0 0 10px" }}>A fábrica é dona dos dados dela. Baixe uma cópia quando ela pedir; ao fim do contrato, apague tudo (precisa estar desativada).{assinatura?.dadosApagadosEm ? ` Dados apagados em ${dataHora(assinatura.dadosApagadosEm)}.` : ""}</p>
        <div className="acoes">
          <button className="btn-linha" type="button" onClick={() => baixar.mutate({ fabricaId })} disabled={baixar.isPending}>{baixar.isPending ? "Preparando…" : "Baixar cópia dos dados"}</button>
          <button className="btn-linha" type="button" disabled={f.ativa || apagar.isPending} title={f.ativa ? "Desative a fábrica antes" : ""}
            onClick={() => { const nome = prompt(`Isto apaga TODOS os dados de ${f.nome} e não tem volta. Digite a razão social para confirmar:`); if (nome) apagar.mutate({ fabricaId, confirmacao: nome }); }}>
            Apagar todos os dados
          </button>
        </div>
      </Quadro>
    </Secao>
  );
}
