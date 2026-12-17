import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// Só os nossos arquivos vão para o site publicado: nenhum script de terceiros (padrão de segurança, item 10).
export default defineConfig({
  root: "tela",
  plugins: [react()],
  resolve: { alias: { "@compartilhado": path.resolve(__dirname, "compartilhado") } },
  build: { outDir: "../dist/tela", emptyOutDir: true, sourcemap: false },
  server: { port: 5173, proxy: { "/api": "http://localhost:3000" } },
});
