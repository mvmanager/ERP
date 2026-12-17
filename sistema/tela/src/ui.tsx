import type { ReactNode } from "react";
import { Link } from "wouter";

export const dinheiro = (v: string | number | null | undefined) =>
  v === null || v === undefined || v === "" ? "—" : Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const dataHora = (d: Date | string | null | undefined) =>
  d ? new Date(d).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "—";
export const data = (d: Date | string | null | undefined) => {
  if (!d) return "—";
  if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)) return d.split("-").reverse().join("/");
  return new Date(d).toLocaleDateString("pt-BR");
};
export function haQuanto(d: Date | string | null | undefined) {
  if (!d) return "nunca";
  const min = Math.round((Date.now() - new Date(d).getTime()) / 60_000);
  if (min < 2) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} h`;
  const dias = Math.round(h / 24);
  return dias === 1 ? "ontem" : `há ${dias} dias`;
}
export const cnpjFormatado = (c: string | null | undefined) =>
  c ? c.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5") : "—";

/** Cabeçalho de uma seção do centro de controle, com "‹ Voltar". */
export function Secao({ titulo, voltar = "/plataforma", rotulo = "Centro de controle", acoes, children }: { titulo: string; voltar?: string; rotulo?: string; acoes?: ReactNode; children: ReactNode }) {
  return (
    <main className="gut painel-plataforma">
      <div className="max">
        <div className="secao-topo">
          <Link className="voltar" href={voltar}>
            ‹ Voltar
          </Link>
          <div className="hello">
            <div className="eyebrow">{rotulo}</div>
            <h1 style={{ fontSize: 26 }}>{titulo}</h1>
          </div>
          <span style={{ flex: 1 }} />
          {acoes}
        </div>
        {children}
      </div>
    </main>
  );
}

export function Quadro({ titulo, extra, children }: { titulo?: string; extra?: ReactNode; children: ReactNode }) {
  return (
    <section className="quadro">
      {(titulo || extra) && (
        <div className="quadro-topo">
          {titulo && <h2>{titulo}</h2>}
          <span style={{ flex: 1 }} />
          {extra}
        </div>
      )}
      {children}
    </section>
  );
}

export function Etiqueta({ tipo, children }: { tipo: "ok" | "parada" | "aviso" | "info"; children: ReactNode }) {
  return <span className={`etiqueta ${tipo}`}>{children}</span>;
}

/** Senha provisória mostrada uma única vez. */
export function SenhaMostrada({ usuario, senha, aoFechar }: { usuario: string; senha: string; aoFechar: () => void }) {
  return (
    <div className="aviso ok" role="status">
      Passe à pessoa o usuário <b>{usuario}</b> e a senha provisória abaixo. Ela aparece só agora; no primeiro acesso a pessoa cria a dela.
      <div style={{ marginTop: 6, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <span className="senha-mostrada">{senha}</span>
        <button className="btn-linha" type="button" onClick={aoFechar}>
          Já anotei
        </button>
      </div>
    </div>
  );
}

export function Carregando() {
  return <p className="vazio">Carregando…</p>;
}
