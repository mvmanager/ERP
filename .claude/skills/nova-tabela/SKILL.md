---
name: nova-tabela
description: Criar ou alterar tabela do banco do sistema (Drizzle + PostgreSQL com RLS) sem quebrar a separação entre fábricas nem a volta de versão. Use antes de mexer em sistema/servidor/banco/esquema.ts.
---

# Tabela nova (ou campo novo)

1. **De quem é?**
   - Dado de uma fábrica → coluna `empresa_id` **NOT NULL** com ligação para `empresas` e índice começando por ela.
   - Dado da plataforma (só o dono vê) → use `fabrica_id` (ou nenhuma) e inclua o nome em `TABELAS_DA_PLATAFORMA`
     (`servidor/banco/tranca.ts`). Tabela sem dono decidido faz a publicação parar — de propósito.
2. **Ligações** para outro cadastro da fábrica: chave estrangeira composta `(cadastro_id, empresa_id)` →
   `(id, empresa_id)` do outro (o outro precisa de `unique(id, empresa_id)`). Assim o banco recusa ligar à fábrica errada.
3. Números que não repetem (nº de pedido, orçamento, NF): `uniqueIndex` por `(empresa_id, numero)`.
   Dinheiro: `numeric(12,2)`. Datas: `timestamp with time zone`.
4. **Só acrescentar**: tabela nova, campo opcional ou com padrão, índice. Nada de apagar, renomear ou trocar tipo
   (precisa de aprovação escrita no arquivo, ver `scripts/conferir-migracoes.mjs`).
5. Gerar e registrar:
   ```bash
   cd sistema && DATABASE_URL=postgres://x@localhost/x pnpm banco:gerar --name <nome_curto>
   ```
   ```bash
   cd sistema && node scripts/conferir-migracoes.mjs --registrar
   ```
   Confira a ordem dos comandos no `.sql` (unique antes da chave estrangeira que depende dele).
6. Aplicar no banco local e rodar os testes (`TEST_DATABASE_URL=...erp_teste pnpm test`). A conferência
   `conferirSeparacao` e o teste de invasão precisam continuar verdes.
