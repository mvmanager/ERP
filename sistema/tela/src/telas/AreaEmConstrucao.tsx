import { Link, useParams } from "wouter";
import { MODULOS, slugDoModulo } from "@compartilhado/modulos";

export function AreaEmConstrucao() {
  const { modulo, area } = useParams<{ modulo: string; area: string }>();
  const m = MODULOS.find(x => slugDoModulo(x) === modulo);
  const a = m?.areas.find(x => x.chave === area);
  return (
    <main className="gut">
      <div className="max em-construcao">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <use href="#cx-fechada" />
        </svg>
        <h2>{a ? `${m!.nome} › ${a.nome}` : "Área"}</h2>
        <p>Esta área entra nas próximas fases da construção.</p>
        <Link className="btn-linha" href={m ? `/m/${modulo}` : "/"}>
          ‹ Voltar
        </Link>
      </div>
    </main>
  );
}
