import path from "node:path";
import { fileURLToPath } from "node:url";
import { criarApp } from "./app";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const producao = process.env.NODE_ENV === "production";
const app = criarApp({ pastaDaTela: producao ? path.join(aqui, "tela") : undefined });
const porta = Number(process.env.PORT || 3000);
app.listen(porta, () => console.log(`Sistema no ar em http://localhost:${porta}`));
