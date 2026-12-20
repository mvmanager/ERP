import { ACOES, MODULOS_DE_PERMISSAO, type Regras } from "@compartilhado/permissoes";
import { FUNCIONALIDADES } from "@compartilhado/funcionalidades";

/**
 * Árvore Módulo › Submódulo › Funcionalidade (+ ações especiais), sempre com ✓ Autoriza / ✕ Não autoriza
 * (desenho aprovado em 08/12/2026). Os módulos e funcionalidades vêm do catálogo: item novo aparece sozinho.
 *  - modo "perfil": edita as regras do perfil (`valor`).
 *  - modo "pessoa": `base` é o perfil e `valor` são as exceções só da pessoa (ficam em amarelo).
 *  - sem `aoMudar`: só leitura.
 */
type Props = { base?: Regras; valor: Regras; modo: "perfil" | "pessoa"; aoMudar?: (novo: Regras) => void };

const funcsDa = (area: string) => FUNCIONALIDADES.filter(f => f.area === area);
const acoesDa = (area: string) => ACOES.filter(a => a.area === area);

function Seg({ ligado, parcial, aoMudar, rotulo }: { ligado: boolean; parcial?: boolean; aoMudar?: (v: boolean) => void; rotulo: string }) {
  return (
    <span className="sa-seg up-seg" role="group" aria-label={rotulo}>
      <button type="button" aria-pressed={ligado && !parcial} disabled={!aoMudar} onClick={() => aoMudar?.(true)}>✓ Autoriza</button>
      <button type="button" aria-pressed={!ligado && !parcial} disabled={!aoMudar} onClick={() => aoMudar?.(false)}>✕ Não autoriza</button>
    </span>
  );
}

export function ArvoreDePermissoes({ base = {}, valor, modo, aoMudar }: Props) {
  const pessoa = modo === "pessoa";
  // O que vale no fim (perfil + exceções) e o que vem só do perfil.
  const doPerfil = (k: string, padrao: boolean) => (pessoa ? (k in base ? base[k] : padrao) : padrao);
  const efetivo = (k: string, padrao: boolean) => (k in valor ? valor[k] : doPerfil(k, padrao));
  const excecao = (k: string, padrao: boolean) => pessoa && k in valor && valor[k] !== doPerfil(k, padrao);
  const areaOk = (s: string) => efetivo(`area:${s}`, false);

  function mudar(pares: [string, boolean, boolean][]) {
    if (!aoMudar) return;
    const novo = { ...valor };
    for (const [k, v, padrao] of pares) {
      // Igual ao que já vem (do perfil, ou o padrão) → não precisa guardar.
      if (v === doPerfil(k, padrao)) delete novo[k];
      else novo[k] = v;
    }
    aoMudar(novo);
  }
  const editavel = !!aoMudar;
  const marca = (k: string, padrao: boolean) =>
    excecao(k, padrao) ? <i className="up-exc"> exceção · no perfil: {doPerfil(k, padrao) ? "autoriza" : "não autoriza"}</i> : null;

  return (
    <div className="up-arv">
      {MODULOS_DE_PERMISSAO.map(m => {
        const on = m.submodulos.filter(s => areaOk(s.chave)).length;
        const exM = m.submodulos.some(s => excecao(`area:${s.chave}`, false));
        return (
          <div key={m.chave} className={`up-modc${on === 0 ? " off" : ""}`}>
            <div className={`up-modh${exM ? " exc" : ""}`}>
              <b>{m.nome}</b>
              <small>{on === 0 ? "não autorizado · tudo de lá bloqueado" : `${on} de ${m.submodulos.length} submódulos`}</small>
              <span style={{ flex: 1 }} />
              <Seg
                rotulo={`Módulo ${m.nome}`}
                ligado={on > 0}
                parcial={on > 0 && on < m.submodulos.length}
                aoMudar={editavel ? v => mudar(m.submodulos.map(s => [`area:${s.chave}`, v, false])) : undefined}
              />
            </div>
            {on > 0 &&
              m.submodulos.map(s => {
                const ok = areaOk(s.chave);
                const fs = funcsDa(s.chave), as = acoesDa(s.chave);
                const topicos = [...new Set(fs.map(f => f.topico))];
                return (
                  <div key={s.chave}>
                    <div className={`up-ar n${ok ? 2 : 0}${excecao(`area:${s.chave}`, false) ? " exc" : ""}`}>
                      <span>
                        {s.nome}
                        {marca(`area:${s.chave}`, false)}
                      </span>
                      <Seg rotulo={`Submódulo ${s.nome}`} ligado={ok} aoMudar={editavel ? v => mudar([[`area:${s.chave}`, v, false]]) : undefined} />
                    </div>
                    {fs.length + as.length > 0 &&
                      (!ok ? (
                        <div className="up-bloq">🔒 {fs.length + as.length} funcionalidade(s) não autorizada(s) junto com o submódulo</div>
                      ) : (
                        <div className="up-acs">
                          {fs.length > 0 && (
                            <div className="up-fns">
                              {topicos.map(tp => (
                                <div key={tp} className="up-tp">
                                  <small>{tp || "—"}</small>
                                  {fs.filter(f => f.topico === tp).map(f => {
                                    const k = `func:${f.chave}`, v = efetivo(k, true), ex = excecao(k, true);
                                    return (
                                      <button
                                        key={f.chave}
                                        type="button"
                                        className={`up-fn${v ? " on" : ""}${ex ? " exc" : ""}`}
                                        title={`${f.descricao}${ex ? ` · exceção (no perfil: ${doPerfil(k, true) ? "autoriza" : "não autoriza"})` : ""}`}
                                        aria-pressed={v}
                                        disabled={!editavel}
                                        onClick={() => mudar([[k, !v, true]])}
                                      >
                                        {v ? "✓" : "✕"} {f.nome}
                                      </button>
                                    );
                                  })}
                                </div>
                              ))}
                            </div>
                          )}
                          {as.map(a => {
                            const k = `acao:${a.chave}`, v = efetivo(k, false);
                            return (
                              <div key={a.chave} className={`up-ac${v ? " sim" : ""}${excecao(k, false) ? " exc" : ""}`}>
                                <span>
                                  <b>{a.nome}</b>
                                  {a.descricao && <small>{a.descricao}</small>}
                                  {marca(k, false)}
                                </span>
                                <Seg rotulo={a.nome} ligado={v} aoMudar={editavel ? nv => mudar([[k, nv, false]]) : undefined} />
                              </div>
                            );
                          })}
                        </div>
                      ))}
                  </div>
                );
              })}
          </div>
        );
      })}
    </div>
  );
}

/** Quantas exceções a pessoa tem de fato (as que diferem do perfil). */
export function contarExcecoes(base: Regras, excecoes: Regras) {
  return Object.keys(excecoes).filter(k => {
    const padrao = k.startsWith("func:");
    return excecoes[k] !== (k in base ? base[k] : padrao);
  }).length;
}
