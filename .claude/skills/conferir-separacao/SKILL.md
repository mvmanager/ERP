---
name: conferir-separacao
description: Conferir que os dados de cada assinante (fábrica) estão totalmente separados - banco, rotas, testes e conferência ao vivo. Use quando o usuário perguntar se os dados estão separados/protegidos ou depois de mexer em tabelas e rotas.
---

# Conferir a separação entre assinantes

1. Banco (local ou o do ar, só leitura): para cada tabela em `public`, RLS ligado e regra certa:
   - tabelas com `empresa_id` → `empresa_id = app.empresa` (ou modo plataforma);
   - `TABELAS_DA_PLATAFORMA` → só modo plataforma (a fábrica não vê contrato, mensalidades, sessões, erros);
   - papel `erp_app` sem superusuário e sem `bypassrls`; `anon`/`authenticated` sem acesso.
2. Código: `grep -rn "naPlataforma(" sistema/servidor` — só os lugares da lista em `testes/modoPlataforma.test.ts`.
   Rotas de fábrica usam `naFabrica`/`adminDaFabrica` e filtram por `empresaId` também no programa.
3. Testes com banco de verdade:
   ```bash
   cd sistema && TEST_DATABASE_URL=postgres://postgres:teste-local@localhost:5432/erp_teste pnpm vitest run testes/invasao.db.test.ts testes/modoPlataforma.test.ts
   ```
   A varredura chama todas as funções logado na fábrica A com números da B e confere que nada da B aparece nem muda.
4. Conferência ao vivo: centro de controle › **Separação dos assinantes** (`conferirSeparacao` em
   `servidor/rotas/plataforma/separacao.ts`). Achou algo novo para conferir? Acrescente lá e no teste.
5. Contar ao usuário em linguagem de negócio: o que foi conferido, o que estava certo, o que foi corrigido.
