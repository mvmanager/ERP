import desenhos from "./desenhos.svg.html?raw";
import { ICONES } from "./icones";

/** Desenhos reutilizáveis do protótipo (caixas, ilustrações). Conteúdo estático nosso, sem dado de ninguém. */
export function Desenhos() {
  return <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: desenhos }} />;
}

export function Icone({ chave }: { chave: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ICONES[chave] ?? "" }}
    />
  );
}

export function Logo({ tamanho = 32 }: { tamanho?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={tamanho} height={tamanho} aria-hidden="true">
      <rect x="2" y="4" width="28" height="24" rx="6" fill="var(--kraft)" />
      <path d="M5 11h22M5 21h22" stroke="var(--kraft-deep)" strokeWidth="2" />
      <path d="M5 16q2.75-5 5.5 0t5.5 0 5.5 0 5.5 0" fill="none" stroke="#fff" strokeWidth="2" />
    </svg>
  );
}
