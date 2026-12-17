---
name: nova-tela
description: Construir uma tela ou função nova no sistema de verdade (pasta sistema/) seguindo a Definição de pronto de segurança e as regras de desenho do ERP. Use antes de criar qualquer rota tRPC ou tela React nova.
---

# Tela nova no sistema (Definição de pronto)

Leia antes: `docs/seguranca/padrao-de-seguranca-do-erp.md` (seção "Definição de pronto") e `sistema/LEIAME.md`.

## Servidor (`sistema/servidor/rotas/`)
- Tela de fábrica usa `naFabrica` (ou `adminDaFabrica`); painel do dono usa `doMaster`. **Nunca** `naPlataforma` novo
  (o teste `testes/modoPlataforma.test.ts` barra; se for mesmo preciso, justificar e atualizar a lista).
- Toda consulta filtra **também** por `eq(tabela.empresaId, ctx.pessoa.empresaId)` (duas trancas: programa + banco).
- Busca por número: filtrar por número **e** fábrica; não achou → `NOT_FOUND` ("não encontrado", nunca "proibido").
- Todo cadastro ligado que chega (cliente, produto, usuário…) é conferido como da mesma fábrica antes de gravar.
- Validação com Zod no servidor, mensagens em português, tamanho máximo igual ao da coluna (`compartilhado/limites.ts`).
- Criou/alterou cadastro → `registrar(...)` (histórico) na mesma transação.
- Lista que cresce: filtro/período no banco, índice nas colunas usadas, teto (ex.: 500) + aviso na tela.
- Datas em `sql\`\`` cru: passar texto ISO (`data.toISOString()`), nunca o objeto Date.
- Exportação para planilha protegida contra fórmula; arquivo: tipo/tamanho conferidos, link temporário.

## Tela (`sistema/tela/src/`)
- Visual do protótipo (`tela/src/visual/`), telas compactas, listas de consulta começam vazias + "Filtrar".
- Clique que grava muda a tela na hora (atualização otimista) e desfaz se o servidor recusar.
- Componentes prontos em `tela/src/ui.tsx` (Secao, Quadro, Etiqueta, SenhaMostrada, dinheiro, dataHora…).
- Atualizar a busca e Usuários e permissões quando existirem (regras do CLAUDE.md).

## Provas
- A varredura de invasão (`testes/invasao.db.test.ts`) pega a rota nova sozinha; se a tela tem dado novo da fábrica,
  acrescente um dado marcado da fábrica B no `beforeAll` para a varredura procurar.
- Teste próprio com banco de verdade para a regra de negócio.
- Anotar no README › "Integrações entre módulos" o que a tela recebe e entrega.
- Depois: skill `fotos-do-sistema` e `entregar`.
