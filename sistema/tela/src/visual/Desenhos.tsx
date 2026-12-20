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
  // Logo MV Sirion (docs/marca): o mesmo nos temas claro e escuro.
  const arquivo = tamanho > 48 ? 160 : 96;
  return <img className="logo" src={`/marca/logo-${arquivo}.webp`} width={tamanho} height={tamanho} alt="" aria-hidden="true" />;
}
