import { juntarRoteadores } from "../../trpc";
import { rotasDeAtendimento } from "./atendimento";
import { rotasDeControle } from "./controle";
import { rotasDeDados } from "./dados";
import { rotasDeFabricas } from "./fabricas";
import { rotasDeMensalidades } from "./mensalidades";
import { rotasDePessoas } from "./pessoas";
import { rotasDeSeparacao } from "./separacao";
import { rotasDeNovidades } from "./novidades";

/** Centro de controle do Master (dono da plataforma). Tudo aqui exige papel Master, no modo plataforma. */
export const rotasDaPlataforma = juntarRoteadores(rotasDeFabricas, rotasDePessoas, rotasDeMensalidades, rotasDeControle, rotasDeAtendimento, rotasDeDados, rotasDeSeparacao, rotasDeNovidades);
