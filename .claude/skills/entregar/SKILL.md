---
name: entregar
description: Fechar uma entrega do ERP - conferir, testar, registrar no CLAUDE.md, commit na branch de trabalho e na main, e esperar a checagem do GitHub. Use ao terminar qualquer mudança.
---

# Entregar

1. Na pasta `sistema/` (se mexeu no sistema):
   ```bash
   pnpm check && pnpm lint && TEST_DATABASE_URL=postgres://postgres:teste-local@localhost:5432/erp_teste pnpm test && pnpm build
   ```
   (Postgres local parado? `service postgresql start`.) Nada de pular teste.
2. Atualizar o topo do `CLAUDE.md` com uma frase do que foi feito (e o que falta) — o próximo chat depende disso.
   Mudou segurança? Acrescentar em `docs/seguranca/padrao-de-seguranca-do-erp.md` no mesmo dia.
3. Commit em português, sem nome de modelo, com as linhas de coautoria do sistema.
4. Regra do usuário: **branch de trabalho e `main`**:
   ```bash
   git push -u origin <branch> && git checkout main && git pull origin main && git merge --no-edit <branch> && git push origin main && git checkout <branch>
   ```
5. Esperar a "Verificação" do GitHub (`gh api repos/mvmanager/erp/actions/runs?head_sha=<sha>`) e só dizer "pronto"
   com os 3 trabalhos verdes (testes+invasão, segredos+bibliotecas, Semgrep).
6. Mandar ao usuário as fotos novas e um resumo em linguagem de negócio.
