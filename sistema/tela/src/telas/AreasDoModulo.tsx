import { Link, useParams } from "wouter";
import { MODULOS, slugDoModulo } from "@compartilhado/modulos";
import { Icone } from "../visual/Desenhos";
import { api } from "../api";

export function AreasDoModulo() {
  const { modulo } = useParams<{ modulo: string }>();
  const m = MODULOS.find(x => slugDoModulo(x) === modulo);
  const eu = api.entrada.eu.useQuery();
  const areas = eu.data?.permissoes?.areas ?? [];
  if (!m) return <p className="em-construcao">Módulo não encontrado.</p>;
  const liberadas = m.areas.filter(a => areas.includes(`${modulo}/${a.chave}`));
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
            {liberadas.length === 0 && <p className="vazio">🔒 Você não tem autorização para este módulo.</p>}
            {liberadas.map(a => (
              <Link key={a.chave} className="tile" data-mod={modulo} href={`/m/${modulo}/${a.chave}`}>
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
