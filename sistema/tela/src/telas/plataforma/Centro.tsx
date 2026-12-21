import type { ReactNode } from "react";
import { Link } from "wouter";
import { api } from "../../api";
import { dinheiro } from "../../ui";
import { AlarmeDeInvasao } from "./Seguranca";

/** Ícones simples (traço) para os quadradinhos do centro de controle. */
const ICONE: Record<string, ReactNode> = {
  fabricas: <path d="M3 21V10l6 4V10l6 4V6l6 4v11zM7 17h2M12 17h2M17 17h2" />,
  mensalidades: <><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M6.5 9.5v5M17.5 9.5v5" /></>,
  acoes: <><path d="M5 4h11l3 3v13H5z" /><path d="M8 10h8M8 14h8M8 18h5" /></>,
  erros: <><path d="M12 3 2 20h20z" /><path d="M12 10v4M12 17v.5" /></>,
  seguranca: <><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z" /><path d="m9 12 2 2 4-4" /></>,
  chamados: <><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9h8M8 12h5" /></>,
  comunicados: <><path d="M4 10v4h3l6 4V6L7 10z" /><path d="M17 9a4 4 0 0 1 0 6" /></>,
  avisos: <><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></>,
  versoes: <><path d="M4 7h16M4 12h10M4 17h7" /><circle cx="18" cy="16" r="3" /></>,
  saude: <path d="M3 12h4l2-5 4 10 2-5h6" />,
  separacao: <><rect x="3" y="4" width="7" height="16" rx="1.5" /><rect x="14" y="4" width="7" height="16" rx="1.5" /><path d="M12 3v18" strokeDasharray="2 2" /></>,
  entradas: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></>,
};

function Quadradinho({ chave, href, nome, numero, detalhe, quente }: { chave: string; href: string; nome: string; numero: ReactNode; detalhe: ReactNode; quente?: boolean }) {
  return (
    <Link className={`tile ctl${quente ? " quente" : ""}`} href={href}>
      <span className="topo">
        <span className="ic">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {ICONE[chave]}
          </svg>
        </span>
        <span className="nm">{nome}</span>
      </span>
      <span className={`num${chave === "mensalidades" ? " dinheiro" : ""}`}>{numero}</span>
      <span className="st">{detalhe}</span>
    </Link>
  );
}

export function Centro({ nome }: { nome: string }) {
  // Números ao vivo: atualizam sozinhos a cada minuto.
  const r = api.plataforma.resumo.useQuery(undefined, { refetchInterval: 60_000 });
  const d = r.data;
  const hora = new Date().getHours();
  return (
    <main className="gut painel-plataforma">
      <div className="max">
        <div className="hello" style={{ marginBottom: 14 }}>
          <div className="eyebrow">Suporte · centro de controle da plataforma</div>
          <h1 style={{ fontSize: 30 }}>
            {hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite"}, {nome.split(" ")[0]}
          </h1>
        </div>
        {d?.alarme.tocando && <AlarmeDeInvasao alarme={d.alarme} />}
        {!d ? (
          <p className="vazio">Carregando os números…</p>
        ) : (
          <div className="apps controle">
            <Quadradinho chave="avisos" href="/plataforma/avisos" nome="Avisos" numero={<>{d.avisosNaoLidos}<small>não lidos</small></>}
              detalhe="Chamado urgente, invasão, contrato perto do fim, mensalidade atrasada" quente={d.avisosNaoLidos > 0} />
            <Quadradinho chave="fabricas" href="/plataforma/fabricas" nome="Fábricas" numero={<>{d.fabricas.ativas}<small>ativas de {d.fabricas.total}</small></>}
              detalhe={<>{d.usuarios.agora} pessoas conectadas agora · {d.usuarios.hoje} entraram hoje{d.fabricas.paradas ? ` · ${d.fabricas.paradas} parada(s) há 7+ dias` : ""}{d.contratosVencendo ? ` · ${d.contratosVencendo} contrato(s) terminando em 60 dias` : ""}</>} quente={d.fabricas.paradas > 0 || d.contratosVencendo > 0} />
            <Quadradinho chave="mensalidades" href="/plataforma/mensalidades" nome="Mensalidades" numero={<>{dinheiro(d.mensalidades.recebido)}<small>de {dinheiro(d.mensalidades.previsto)}</small></>}
              detalhe={d.mensalidades.atrasadas ? <span className="alerta">{d.mensalidades.atrasadas} atrasada(s) · {dinheiro(d.mensalidades.valorAtrasado)}</span> : "Recebido no mês · nenhuma atrasada"} quente={d.mensalidades.atrasadas > 0} />
            <Quadradinho chave="chamados" href="/plataforma/chamados" nome="Chamados" numero={<>{d.chamados.abertos}<small>abertos</small></>}
              detalhe={d.chamados.semResposta ? <span className="alerta">{d.chamados.semResposta} esperando sua resposta</span> : "Nenhum esperando resposta"} quente={d.chamados.semResposta > 0} />
            <Quadradinho chave="acoes" href="/plataforma/acoes" nome="Registro de ações" numero={<>{d.alteracoesHoje}<small>alterações hoje</small></>} detalhe="O que cada pessoa criou e alterou, em todas as fábricas" />
            <Quadradinho chave="erros" href="/plataforma/erros" nome="Erros" numero={<>{d.erros.pendentes}<small>pendentes</small></>}
              detalhe={d.erros.pendentes ? "Do servidor e da tela das pessoas, registrados sozinhos" : "Nenhum erro pendente"} quente={d.erros.pendentes > 0} />
            <Quadradinho chave="seguranca" href="/plataforma/seguranca" nome="Segurança" numero={d.alarme.tocando ? <span className="alerta">Alarme</span> : <>OK</>}
              detalhe={<>{d.entradasErradas24h} senha(s) errada(s) e {d.erros.negados24h} acesso(s) negado(s) em 24 h</>} quente={d.alarme.tocando} />
            <Quadradinho chave="separacao" href="/plataforma/separacao" nome="Separação dos assinantes" numero={d.separacao.tudoCerto ? <>OK</> : <span className="alerta">{d.separacao.problemas} problema(s)</span>}
              detalhe={d.separacao.tudoCerto ? `${d.separacao.itens} conferências no banco, todas certas` : "Abra para ver o que está fora do lugar"} quente={!d.separacao.tudoCerto} />
            <Quadradinho chave="entradas" href="/plataforma/entradas" nome="Entradas e aparelhos" numero={<>{d.usuarios.agora}<small>conectados</small></>} detalhe={<>{d.usuarios.ativos} usuários ativos nas fábricas · seus acessos</>} />
            <Quadradinho chave="comunicados" href="/plataforma/comunicados" nome="Comunicados" numero={<>{d.comunicadosAtivos}<small>no ar</small></>} detalhe="Avisos para todas as fábricas ou uma só" />
            <Quadradinho chave="versoes" href="/plataforma/versoes" nome="Versões publicadas" numero={<>{d.ultimaVersao?.versao ?? "—"}</>}
              detalhe={d.ultimaVersao ? `Última publicação: ${new Date(d.ultimaVersao.publicadaEm).toLocaleDateString("pt-BR")} · o que mudou` : "Aparecem quando o sistema estiver no ar"} />
            <Quadradinho chave="saude" href="/plataforma/saude" nome="Saúde do sistema" numero={<>{d.bancoMs.toLocaleString("pt-BR")}<small>ms o banco</small></>} detalhe="No ar, tamanho dos dados, versão publicada" />
          </div>
        )}
        <div className="wave" aria-hidden="true" />
      </div>
    </main>
  );
}
