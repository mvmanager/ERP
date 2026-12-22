import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { Logo } from "./visual/Desenhos";
import { LETRAS, escolherLetra, modoGuardado, type ModoLetra } from "./visual/letra";

type Pessoa = {
  nome: string;
  papel: string;
  empresaId: number | null;
  empresaNome: string | null;
  verComo: { masterNome: string; ate: Date; porAdmin: boolean } | null;
  /** Matriz e filiais que a pessoa vê; o seletor aparece com 2 ou mais. */
  unidades?: { id: number; nome: string; matriz: boolean }[];
  unidadeAtual?: number | null;
};

const PAPEL: Record<string, string> = { master: "Plataforma", admin: "Administrador", usuario: "Usuário" };

function alternarTema() {
  const raiz = document.documentElement;
  const escuroAgora =
    raiz.dataset.theme === "dark" || (!raiz.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
  raiz.dataset.theme = escuroAgora ? "light" : "dark";
  try {
    localStorage.setItem("tema", raiz.dataset.theme);
  } catch {
    /* sem armazenamento: vale só nesta visita */
  }
}

/** Painel "Ajuste de tela" (botão AA): Automático + 4 tamanhos, cada um com "Aa" no tamanho real. */
function AjusteDeTela() {
  const [aberto, setAberto] = useState(false);
  const [modo, setModo] = useState<ModoLetra>(modoGuardado);
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => { if (caixa.current && !caixa.current.contains(e.target as Node)) setAberto(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setAberto(false); };
    document.addEventListener("pointerdown", fora, true);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", fora, true); document.removeEventListener("keydown", esc); };
  }, [aberto]);
  const opcoes: { m: ModoLetra; nome: string; amostra: number; d: string }[] = [
    { m: "auto", nome: "Automático", amostra: 15, d: "segue a tela" },
    ...LETRAS.map((l, i) => ({ m: String(i) as ModoLetra, nome: l.nome, amostra: l.amostra, d: Math.round(l.zoom * 100) + "%" })),
  ];
  return (
    <div className="ajuste-tela" ref={caixa}>
      <button className="iconbtn aa" type="button" aria-label="Ajuste de tela (tamanho da letra)" title="Ajuste de tela" aria-expanded={aberto} onClick={() => setAberto(v => !v)}>
        A<small>A</small>
      </button>
      {aberto && (
        <div className="aj-painel" role="dialog" aria-label="Ajuste de tela">
          <div className="aj-cab"><b>Ajuste de tela</b><span>Esc fecha</span></div>
          <div className="aj-ops">
            {opcoes.map(o => (
              <button key={o.m} type="button" aria-pressed={modo === o.m} onClick={() => { escolherLetra(o.m); setModo(o.m); }}>
                <span className="aa" style={{ fontSize: o.amostra + 6 }}>Aa</span>
                <span className="nm">{o.nome}{modo === o.m ? " ✓" : ""}</span>
                <span className="pc">{o.d}</span>
              </button>
            ))}
          </div>
          <p>No notebook o Automático usa a Grande; em monitor grande, a Média.</p>
        </div>
      )}
    </div>
  );
}

export function Cabecalho({ pessoa }: { pessoa: Pessoa }) {
  const [, navegar] = useLocation();
  const consultas = useQueryClient();
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const recomecar = async () => {
    await consultas.resetQueries();
    navegar("/");
  };
  const sair = api.entrada.sair.useMutation({ onSuccess: recomecar });
  // Trocar de unidade recarrega os dados (cada tela passa a mostrar o movimento da unidade escolhida).
  const trocarUnidade = api.entrada.trocarUnidade.useMutation({ onSuccess: () => consultas.invalidateQueries() });
  const voltar = api.plataforma.voltarAoPainel.useMutation({ onSuccess: recomecar });
  const sairDoVerComo = api.entrada.sairDoVerComo.useMutation({
    onSuccess: async () => {
      await consultas.resetQueries();
      // O administrador volta para Usuários e permissões; o Master, para a lista de fábricas.
      navegar(pessoa.verComo?.porAdmin ? "/m/usuarios-do-sistema/usuarios" : "/plataforma/fabricas");
    },
  });

  useEffect(() => {
    const fechar = (e: PointerEvent) => {
      if (caixa.current && !caixa.current.contains(e.target as Node)) setAberto(false);
    };
    document.addEventListener("pointerdown", fechar);
    return () => document.removeEventListener("pointerdown", fechar);
  }, []);

  const masterNaFabrica = pessoa.papel === "master" && pessoa.empresaId !== null;
  const noPainel = pessoa.papel === "master" && pessoa.empresaId === null;
  const resumo = api.plataforma.resumo.useQuery(undefined, { enabled: noPainel, refetchInterval: 60_000 });
  return (
    <>
      {pessoa.verComo && (
        <div className="faixa-suporte faixa-ver-como" role="status">
          <span>
            Você está vendo o sistema como <b>{pessoa.nome}</b> ({pessoa.empresaNome}) — <b>só consulta</b>, nada pode ser
            alterado. Termina sozinho às {new Date(pessoa.verComo.ate).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}.
          </span>
          <button type="button" onClick={() => sairDoVerComo.mutate()} disabled={sairDoVerComo.isPending}>
            Sair do ver como
          </button>
        </div>
      )}
      {masterNaFabrica && (
        <div className="faixa-suporte" role="status">
          <span>
            Você está dentro de <b>{pessoa.empresaNome}</b> como suporte da plataforma. A entrada ficou registrada no
            histórico da fábrica.
          </span>
          <button type="button" onClick={() => voltar.mutate()} disabled={voltar.isPending}>
            Voltar ao painel
          </button>
        </div>
      )}
      <header className="top gut">
        <div className="max">
          <Link className="brand" href={pessoa.papel === "master" && pessoa.empresaId === null ? "/plataforma" : "/"} aria-label="Início" title="Início">
            <Logo tamanho={36} />
          </Link>
          {pessoa.empresaNome && <span className="fabrica-pill">{pessoa.empresaNome}</span>}
          {(pessoa.unidades?.length ?? 0) > 1 && (
            <label className="unidade-sel" title="Unidade em que você está trabalhando (matriz ou filial)">
              <span>Unidade</span>
              <select
                value={pessoa.unidadeAtual ?? ""}
                disabled={trocarUnidade.isPending}
                onChange={e => trocarUnidade.mutate({ unidadeId: e.target.value ? Number(e.target.value) : null })}
              >
                <option value="">Todas as minhas</option>
                {pessoa.unidades!.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.nome}
                  </option>
                ))}
              </select>
            </label>
          )}
          <span className="sp" style={{ flex: 1 }} />
          {noPainel && (
            <Link className="iconbtn sino" href="/plataforma/avisos" aria-label="Avisos" title="Avisos">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></svg>
              {!!resumo.data?.avisosNaoLidos && <span className="contagem">{resumo.data.avisosNaoLidos}</span>}
            </Link>
          )}
          {!noPainel && (
            <Link className="iconbtn" href="/ajuda" aria-label="Ajuda: falar com o suporte" title="Ajuda: falar com o suporte">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9" /><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.4" /><circle cx="12" cy="16.8" r=".6" fill="currentColor" /></svg>
            </Link>
          )}
          <AjusteDeTela />
          <button className="iconbtn" type="button" aria-label="Alternar tema claro e escuro" onClick={alternarTema}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="4.2" />
              <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
            </svg>
          </button>
          <div className="menu-pessoa" ref={caixa}>
            <button className="avatar" type="button" aria-haspopup="true" aria-expanded={aberto} onClick={() => setAberto(v => !v)}>
              <b>{pessoa.nome.slice(0, 1).toUpperCase()}</b>
              <span>
                {pessoa.nome.split(" ")[0]} · {PAPEL[pessoa.papel] ?? pessoa.papel}
              </span>
            </button>
            {aberto && (
              <div className="lista" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAberto(false);
                    navegar("/senha");
                  }}
                >
                  Trocar minha senha
                </button>
                {!noPainel && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAberto(false);
                      navegar("/ajuda");
                    }}
                  >
                    Ajuda · falar com o suporte
                  </button>
                )}
                <button type="button" role="menuitem" onClick={() => sair.mutate()}>
                  Sair
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
