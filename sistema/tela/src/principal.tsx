import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./visual/prototipo.css";
import "./visual/sistema.css";
import { api, criarClienteDaApi } from "./api";
import { Aplicativo } from "./Aplicativo";
import { ProtecaoContraErro } from "./ProtecaoContraErro";
import { vigiarErrosDaTela } from "./avisarErro";
import { iniciarLetra } from "./visual/letra";

vigiarErrosDaTela();
iniciarLetra();

function Raiz() {
  const [consultas] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: (falhas, erro) => falhas < 2 && !/UNAUTHORIZED|FORBIDDEN|NOT_FOUND/.test(String((erro as { data?: { code?: string } })?.data?.code)), refetchOnWindowFocus: false },
        },
      }),
  );
  const [cliente] = useState(criarClienteDaApi);
  return (
    <api.Provider client={cliente} queryClient={consultas}>
      <QueryClientProvider client={consultas}>
        <ProtecaoContraErro>
          <Aplicativo />
        </ProtecaoContraErro>
      </QueryClientProvider>
    </api.Provider>
  );
}

// Tema escolhido pela pessoa (só conforto dela; se o navegador não guardar, segue o do aparelho).
try {
  const tema = localStorage.getItem("tema");
  if (tema === "dark" || tema === "light") document.documentElement.dataset.theme = tema;
} catch {
  /* sem armazenamento: segue o tema do aparelho */
}

createRoot(document.getElementById("raiz")!).render(
  <StrictMode>
    <Raiz />
  </StrictMode>,
);
