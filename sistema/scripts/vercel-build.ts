// Monta o sistema no formato da Vercel ("Build Output API"): páginas + 1 função (a API) em São Paulo (gru1).
// Rodado pela Vercel a cada publicação (`pnpm build:vercel`). Ordem: portão → montar → banco (por último).
import { build } from "esbuild";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { CABECALHOS_DE_SEGURANCA } from "../servidor/cabecalhos";

const SAIDA = ".vercel/output";
fs.rmSync(SAIDA, { recursive: true, force: true });

// 0) Portão: a Vercel publica sem esperar a checagem do GitHub, então as conferências rodam aqui.
// Os testes rodam SEM nenhuma senha do banco: nunca encostam no banco de verdade.
const { conferirMigracoes } = await import("./conferir-migracoes.mjs");
const errosDoBanco: string[] = conferirMigracoes();
if (errosDoBanco.length) {
  console.error("Publicação parada - mudança no banco que não só acrescenta:\n- " + errosDoBanco.join("\n- "));
  process.exit(1);
}
const ambienteDosTestes = { PATH: process.env.PATH, HOME: process.env.HOME, CI: "1", NODE_ENV: "test" };
try {
  execSync("pnpm check", { stdio: "inherit", env: ambienteDosTestes });
  execSync("pnpm vitest run", { stdio: "inherit", env: ambienteDosTestes });
} catch {
  console.error("Publicação parada: tipos ou testes falharam. O site no ar não mudou.");
  process.exit(1);
}

// 1) Páginas
execSync("pnpm vite build", { stdio: "inherit" });
fs.cpSync("dist/tela", path.join(SAIDA, "static"), { recursive: true });

// 2) API numa função só
const pastaFuncao = path.join(SAIDA, "functions", "api.func");
await build({
  entryPoints: ["servidor/vercel.ts"],
  bundle: true,
  platform: "node",
  target: "node22",
  format: "esm",
  outfile: path.join(pastaFuncao, "index.mjs"),
  banner: { js: "import { createRequire as __cr } from 'module'; const require = __cr(import.meta.url);" },
  logLevel: "info",
});
fs.writeFileSync(
  path.join(pastaFuncao, ".vc-config.json"),
  JSON.stringify(
    { runtime: "nodejs22.x", handler: "index.mjs", launcherType: "Nodejs", shouldAddHelpers: false, regions: ["gru1"], maxDuration: 60, memory: 1024 },
    null,
    2,
  ),
);

// 3) Rotas e tarefas agendadas
fs.writeFileSync(
  path.join(SAIDA, "config.json"),
  JSON.stringify(
    {
      version: 3,
      routes: [
        { src: "/(.*)", headers: CABECALHOS_DE_SEGURANCA, continue: true },
        { src: "/assets/(.*)", headers: { "Cache-Control": "public, max-age=31536000, immutable" }, continue: true },
        { src: "/api/(.*)", dest: "/api" },
        { handle: "filesystem" },
        { src: "/(.*)", headers: { "Cache-Control": "no-cache" }, dest: "/index.html" },
      ],
      // Agendador da Vercel (só produção), com "Authorization: Bearer <CRON_SECRET>". Faxina 3h17 de Brasília.
      crons: [
        { path: "/api/tarefas/faxina", schedule: "17 6 * * *" },
        { path: "/api/tarefas/avisos", schedule: "*/5 * * * *" },
      ],
    },
    null,
    2,
  ),
);

// 4) Banco por último: só a PRODUÇÃO mexe no banco (a prévia não).
const producao = process.env.VERCEL === "1" && process.env.VERCEL_ENV === "production";
if (producao) {
  const endereco = process.env.DATABASE_URL_MIGRACAO || process.env.DATABASE_URL;
  if (!endereco) {
    console.error("Publicação parada: falta DATABASE_URL na Vercel (Production).");
    process.exit(1);
  }
  const { migrarBanco } = await import("./migrar-banco");
  console.log(`Banco atualizado e trancado (${await migrarBanco(endereco)} tabelas).`);
  // Anota a versão publicada ("o que mudou"), uma vez por versão.
  const versao = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);
  if (versao) {
    const postgres = (await import("postgres")).default;
    const c = postgres(endereco, { max: 1, prepare: false, onnotice: () => undefined });
    const mensagem = (process.env.VERCEL_GIT_COMMIT_MESSAGE ?? "").split("\n")[0].slice(0, 300) || null;
    await c`insert into versoes (versao, mensagem) values (${versao}, ${mensagem}) on conflict (versao) do nothing`;
    await c.end({ timeout: 5 });
  }
  // Primeiro Master: só se ainda não existir e a senha inicial estiver configurada (apagar a variável depois).
  if (process.env.MASTER_SENHA_INICIAL) {
    process.env.DATABASE_URL = endereco;
    const { criarMaster } = await import("./criar-master");
    const { fecharBanco } = await import("../servidor/banco/conexao");
    const criada = await criarMaster(process.env.MASTER_USUARIO || "master", "Administrador da plataforma", process.env.MASTER_SENHA_INICIAL);
    console.log(criada ? "Master criado (troca de senha obrigatória no primeiro acesso)." : "Master já existe.");
    await fecharBanco();
  }
} else {
  console.log("Banco: prévia - o banco de verdade não é alterado.");
}
console.log("Pronto: .vercel/output montado (páginas + função em São Paulo).");
