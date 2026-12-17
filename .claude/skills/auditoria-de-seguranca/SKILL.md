---
name: auditoria-de-seguranca
description: Auditoria de segurança completa do sistema (11 áreas) e a checagem antes de cada versão. Use quando o usuário pedir auditoria, "atue como especialista em segurança", ou antes de uma versão importante.
---

# Auditoria de segurança

- Prompt do dono: `docs/seguranca/prompt-de-auditoria.md` (11 áreas, uma por vez, formato de cada problema).
  Ajustar o "Contexto do sistema": React + tRPC + Drizzle + PostgreSQL (Supabase) com RLS + Vercel.
- Postura pedida pelo usuário: **atuar como especialista**; o que for grave (🔴/🟠) corrigir na hora, com teste
  provando que antes falhava e agora não.
- Checagem antes de versão: `docs/seguranca/checagem-de-seguranca.md` (Gitleaks → Semgrep/Opengrep → revisão
  "banco sem tranca / chave exposta / entrada sem tratamento / rota por número" → OWASP ZAP no ambiente de teste).
- Rodar também a skill `conferir-separacao`.
- Tudo o que for aprendido entra em `docs/seguranca/padrao-de-seguranca-do-erp.md` no mesmo dia.
- Resultado ao usuário: tabela por área (🔴🟠🟡🟢), o que foi corrigido, o que ele precisa fazer.
