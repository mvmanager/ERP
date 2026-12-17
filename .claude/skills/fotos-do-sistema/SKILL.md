---
name: fotos-do-sistema
description: Rodar o sistema de verdade no computador com dados fictícios e tirar fotos das telas para o usuário aprovar. Use sempre que uma tela nova ou mudada precisar ser mostrada.
---

# Fotos das telas do sistema

1. Banco local limpo com dados **fictícios** (nunca dados reais):
   ```bash
   cd sistema && service postgresql start; DATABASE_URL=postgres://postgres:teste-local@localhost:5432/erp_local pnpm banco:migrar
   ```
   Para zerar antes: `drop schema public cascade; drop schema if exists drizzle cascade; create schema public;`.
   Crie o Master com `scripts/criar-master.ts` e o resto pelos próprios caminhos do sistema (chamando as rotas com o
   ajudante `testes/ajudantes.ts`, num arquivo temporário apagado depois). Nomes do padrão fictício do CLAUDE.md
   ("Indústria Exemplo", "Caixas Modelo"…).
2. Montar e subir: `pnpm build && DATABASE_URL=... NODE_ENV=production PORT=3999 node dist/servidor.js`.
3. Playwright (já instalado; não instalar outro): janela 1440×900, `deviceScaleFactor: 2`, `locale: 'pt-BR'`;
   anotar erros de JavaScript da página (devem ser zero).
4. Salvar em `docs/fotos/NNN-nome-curto.png` seguindo a numeração (maior número + 1). Olhar cada foto antes de
   mandar (alinhamento, texto cortado, campos saindo do quadro) e corrigir o que estiver feio.
5. Mandar as fotos com SendUserFile e uma legenda curta.
