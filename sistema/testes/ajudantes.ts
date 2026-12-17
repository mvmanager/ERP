import { rotas } from "../servidor/rotas";
import { pessoaDaSessao } from "../servidor/sessao";
import type { Contexto } from "../servidor/contexto";

/** Monta um "navegador" de teste: guarda o cookie de sessão como o navegador guardaria. */
export function navegador(ip = "10.0.0.1") {
  let codigo: string | null = null;
  const contexto = async (): Promise<Contexto> => ({
    pessoa: codigo ? await pessoaDaSessao([codigo]) : null,
    ip,
    aparelho: "teste",
    gravarCookie: c => {
      codigo = c;
    },
    apagarCookie: () => {
      codigo = null;
    },
  });
  return {
    get codigo() {
      return codigo;
    },
    usarCodigo(c: string | null) {
      codigo = c;
    },
    async api() {
      return rotas.createCaller(await contexto());
    },
    async entrar(usuario: string, senha: string) {
      await (await this.api()).entrada.entrar({ usuario, senha });
      return this;
    },
  };
}

export type Navegador = ReturnType<typeof navegador>;
