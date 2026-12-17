# Sistema (construção de verdade) — Fase 0

O protótipo visual continua em `../prototipo/`. Aqui está o sistema de verdade.

## Como está organizado
- `servidor/` — API (tRPC + Express). Tudo que é sensível roda aqui.
  - `banco/esquema.ts` — tabelas. `banco/tranca.ts` — RLS (a tranca por fábrica no próprio banco).
  - `banco/conexao.ts` — `naEmpresa(id, ...)` e `naPlataforma(...)`: todo acesso ao banco passa por eles.
  - `trpc.ts` — camadas: `publica`, `logada`, `naFabrica` (transação trancada na fábrica), `adminDaFabrica`, `doMaster`.
  - `rotas/` — `entrada` (login), `plataforma` (painel do Master), `fabrica`.
- `tela/` — as telas (React). Visual copiado do protótipo aprovado (`tela/src/visual/`).
- `compartilhado/` — o que tela e servidor usam igual (módulos/áreas, regra de senha, tamanhos).
- `drizzle/` — mudanças do banco (só acrescentam; `pnpm banco:conferir`).
- `testes/` — testes; os `*.db.test.ts` usam um banco local de verdade.

## Regras (ver `../docs/seguranca/padrao-de-seguranca-do-erp.md`)
- Toda tela de fábrica usa `naFabrica`/`adminDaFabrica`: o banco só deixa ver e gravar a fábrica da pessoa.
  Mesmo assim, toda consulta também filtra por `empresa_id` (as duas trancas, sempre).
- Tabela nova precisa de `empresa_id` (ou entrar na lista da plataforma em `tranca.ts`), senão a publicação para.
- Função nova entra sozinha na varredura de invasão (`testes/invasao.db.test.ts`).
- Mudança do banco: `pnpm banco:gerar --name <nome>` e depois `node scripts/conferir-migracoes.mjs --registrar`.

## Rodar no computador
```bash
pnpm install
DATABASE_URL=postgres://postgres:teste-local@localhost:5432/erp_local pnpm banco:migrar
DATABASE_URL=postgres://postgres:teste-local@localhost:5432/erp_local pnpm tsx scripts/criar-master.ts master
pnpm build && DATABASE_URL=... NODE_ENV=production PORT=3999 node dist/servidor.js
TEST_DATABASE_URL=postgres://postgres:teste-local@localhost:5432/erp_teste pnpm test
```

## Publicar (Vercel + Supabase, São Paulo)
Projeto Vercel com "Root Directory" = `sistema`. Variáveis (só em Production):
`DATABASE_URL` (pooler do Supabase, porta 6543), `DATABASE_URL_MIGRACAO` (conexão direta, 5432),
`CRON_SECRET` (32+ caracteres), e na primeira vez `MASTER_SENHA_INICIAL` (apagar depois do primeiro acesso).

## Avisos por e-mail (opcional)
Os avisos (chamado urgente, alarme de invasão, contrato perto do fim, mensalidade atrasada) aparecem sempre no centro de
controle. Para recebê-los também por e-mail, crie uma conta no Resend (resend.com), confirme o domínio
`mvmanager.com.br` e coloque na Vercel (só Production): `RESEND_API_KEY`, `AVISOS_EMAIL` (seu e-mail),
`AVISOS_REMETENTE` (ex.: `Centro de controle <avisos@mvmanager.com.br>`) e `ENDERECO_DO_SISTEMA` (endereço do ERP).
A tarefa `/api/tarefas/avisos` roda a cada 5 min (agendador da Vercel, com `CRON_SECRET`).
