/**
 * Erro que acontece na tela da pessoa vai para "Erros" do Master, sozinho.
 * Só a mensagem técnica (cortada) e a tela onde foi; nada do que foi digitado.
 */
let enviados = 0;
export function avisarErroDaTela(erro: unknown) {
  if (enviados >= 5) return; // no máximo 5 por visita (uma tela em laço não inunda)
  enviados++;
  const mensagem = (erro instanceof Error ? `${erro.name}: ${erro.message}` : String(erro)).slice(0, 300);
  const onde = ("tela " + location.pathname.replace(/\/\d+/g, "/:id")).slice(0, 120);
  fetch("/api/trpc/entrada.erroNaTela", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ json: { onde, mensagem } }),
    keepalive: true,
  }).catch(() => undefined);
}

export function vigiarErrosDaTela() {
  window.addEventListener("error", e => avisarErroDaTela(e.error ?? e.message));
  window.addEventListener("unhandledrejection", e => avisarErroDaTela(e.reason));
}
