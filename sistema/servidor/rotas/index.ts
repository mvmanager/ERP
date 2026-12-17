import { roteador } from "../trpc";
import { rotasDeEntrada } from "./entrada";
import { rotasDaFabrica } from "./fabrica";
import { rotasDaPlataforma } from "./plataforma";

export const rotas = roteador({
  entrada: rotasDeEntrada,
  plataforma: rotasDaPlataforma,
  fabrica: rotasDaFabrica,
});

export type Rotas = typeof rotas;
