import { Link, useParams } from "wouter";
import { MODULOS, slugDoModulo } from "@compartilhado/modulos";
import { Icone } from "../visual/Desenhos";

export function AreasDoModulo() {
  const { modulo } = useParams<{ modulo: string }>();
  const m = MODULOS.find(x => slugDoModulo(x) === modulo);
  if (!m) return <p className="em-construcao">Módulo não encontrado.</p>;
  return (
    <main>
      <section className="mod-head gut">
        <div className="max">
          <div className="mh">
            <Link className="voltar" href="/">
              ‹ Voltar
            </Link>
            <span className="ic">
              <Icone chave={m.chave} />
            </span>
            <h1>{m.nome}</h1>
          </div>
        </div>
      </section>
      <section className="gut">
        <div className="max">
          <div className="secthead" style={{ marginTop: 26 }}>
            <h2>Áreas</h2>
          </div>
          <div className="apps">
            {m.areas.map(a => (
              <Link key={a.chave} className="tile" data-mod={modulo} href={`/m/${modulo}/${a.chave === "chamados" ? "chamados" : a.chave}`}>
                <span className="ic">
                  <Icone chave={m.chave} />
                </span>
                <span className="nm">{a.nome}</span>
                <span className="st">{a.descricao}</span>
              </Link>
            ))}
          </div>
          <div className="wave" aria-hidden="true" />
        </div>
      </section>
    </main>
  );
}
