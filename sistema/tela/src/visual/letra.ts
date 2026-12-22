/* Tamanho da letra (usuário, 22/12): Automático por tela (notebook até 1440 px → Grande; monitor maior → Média),
   ou a escolha da pessoa no painel "Ajuste de tela". A impressão não muda (regra @media print em prototipo.css). */
export const LETRAS = [
  { nome: "Pequena", zoom: 0.82, amostra: 12 },
  { nome: "Média", zoom: 0.9, amostra: 13.5 },
  { nome: "Grande", zoom: 1, amostra: 15 },
  { nome: "Extra grande", zoom: 1.1, amostra: 17 },
] as const;

export type ModoLetra = "auto" | "0" | "1" | "2" | "3";
const CHAVE = "letraModo";

export function modoGuardado(): ModoLetra {
  try {
    const v = localStorage.getItem(CHAVE);
    if (v === "auto" || v === "0" || v === "1" || v === "2" || v === "3") return v;
  } catch {
    /* sem armazenamento: Automático */
  }
  return "auto";
}

export const letraAutomatica = () => (window.innerWidth <= 1440 ? 2 : 1);
export const indiceDoModo = (m: ModoLetra) => (m === "auto" ? letraAutomatica() : Number(m));

export function aplicarLetra(m: ModoLetra = modoGuardado()) {
  const i = indiceDoModo(m), z = LETRAS[i].zoom;
  document.body.style.setProperty("zoom", String(z));
  document.body.style.setProperty("--z", String(z));
  document.body.dataset.letra = String(i);
  document.body.classList.toggle("letra-grande", z >= 1);
}

export function escolherLetra(m: ModoLetra) {
  try {
    localStorage.setItem(CHAVE, m);
  } catch {
    /* vale só nesta visita */
  }
  aplicarLetra(m);
}

/** Liga a letra ao abrir o sistema e acompanha o tamanho da janela no modo Automático. */
export function iniciarLetra() {
  aplicarLetra();
  window.addEventListener("resize", () => {
    if (modoGuardado() === "auto") aplicarLetra("auto");
  });
}
