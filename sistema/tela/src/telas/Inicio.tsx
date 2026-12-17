import { Link } from "wouter";
import { MODULOS, slugDoModulo } from "@compartilhado/modulos";
import { Icone } from "../visual/Desenhos";

/** Desenho que aparece no canto do quadradinho ao passar o mouse (igual ao protótipo). */
const DESENHO_DO_MODULO: Record<string, string> = {
  comercial: "il-etiqueta", industrial: "il-industrial", suprimentos: "il-bobina", qualidade: "il-selo",
  financeiro: "il-moedas", controladoria: "il-justica", "recursos-humanos": "il-pessoas", suporte: "il-boia",
  gerencial: "il-grafico",
};

function saudacao(agora = new Date()) {
  const h = agora.getHours();
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

export function Inicio({ nome }: { nome: string }) {
  const hoje = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  return (
    <main>
      <section className="hero gut">
        <div className="max hero-grid">
          <div className="hello">
            <div className="eyebrow">{hoje}</div>
            <h1>
              {saudacao()}, {nome.split(" ")[0]}
            </h1>
          </div>
        </div>
      </section>
      <section className="gut">
        <div className="max">
          <div className="secthead" style={{ marginTop: 18 }}>
            <h2>Módulos</h2>
            <span>disponíveis para o seu perfil</span>
          </div>
          <div className="apps">
            {MODULOS.map(m => {
              const slug = slugDoModulo(m);
              return (
                <Link key={m.chave} className="tile" data-mod={slug} href={`/m/${slug}`}>
                  <span className="ic">
                    <Icone chave={m.chave} />
                  </span>
                  <span className="nm">{m.nome}</span>
                  <span className="st">{m.areas.map(a => a.nome).join(" · ")}</span>
                  <span className="deco" aria-hidden="true">
                    <svg viewBox="0 0 120 120">
                      <use href={`#${DESENHO_DO_MODULO[slug] ?? "cx-fechada"}`} />
                    </svg>
                  </span>
                </Link>
              );
            })}
          </div>
          <div className="wave" aria-hidden="true" />
        </div>
      </section>
    </main>
  );
}
