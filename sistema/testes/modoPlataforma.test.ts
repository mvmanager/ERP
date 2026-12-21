import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

/**
 * O "modo plataforma" enxerga todas as fábricas. Ele só pode ser usado em lugares contados:
 * entrada (login), sessão, erros, faxina, comunicados lidos pela fábrica e o painel do Master (via `doMaster`).
 * Uso novo fora desta lista faz o teste falhar: alguém precisa olhar e decidir.
 */
const PERMITIDOS: Record<string, number> = {
  "servidor/banco/conexao.ts": 0,
  "servidor/trpc.ts": 1,
  "servidor/errosDoSistema.ts": 1,
  "servidor/faxina.ts": 1,
  "servidor/avisos.ts": 3,
  "servidor/sessao.ts": 1,
  // +1 (20/12): o administrador sai do "ver como" (a sessão é dado da plataforma).
  "servidor/rotas/entrada.ts": 7,
  // Usuários e permissões (20/12): ler o limite de usuários do contrato desta fábrica, desconectar aparelhos de uma
  // pessoa da fábrica (senha nova / desativar) e ligar o "ver como" na própria sessão do administrador.
  "servidor/rotas/usuariosDaFabrica.ts": 4,
  "servidor/rotas/fabrica.ts": 2,
};

function arquivos(pasta: string): string[] {
  return readdirSync(pasta).flatMap(n => {
    const p = path.join(pasta, n);
    return statSync(p).isDirectory() ? arquivos(p) : p.endsWith(".ts") ? [p] : [];
  });
}

describe("modo plataforma só onde foi combinado", () => {
  it("nenhum uso novo de naPlataforma fora da lista", () => {
    const achados: Record<string, number> = {};
    for (const arquivo of arquivos("servidor")) {
      const usos = readFileSync(arquivo, "utf8").split("\n").filter(l => /\bnaPlataforma\b/.test(l) && !/^\s*(\*|\/\/|import|export async function)/.test(l)).length;
      if (usos) achados[arquivo.split(path.sep).join("/")] = usos;
    }
    for (const [arquivo, usos] of Object.entries(achados)) {
      expect(PERMITIDOS[arquivo], `${arquivo} usa o modo plataforma e não está na lista`).toBeDefined();
      expect(usos, `${arquivo} passou a usar o modo plataforma mais vezes`).toBeLessThanOrEqual(PERMITIDOS[arquivo]);
    }
  });
});
