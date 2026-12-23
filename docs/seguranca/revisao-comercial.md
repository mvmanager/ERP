# Revisão de segurança do Comercial (Vendas, Portal, Crédito) — 22/12/2026

Feita antes de construir o Comercial no sistema de verdade (Fase 1). Teste automático no protótipo entrando como
cada um dos 9 tipos de usuário e conferência do código do sistema (`sistema/`).

## 1. O que cada tipo abre no Comercial (+ Política de preço)

| Tipo | Telas que abre | Bloqueadas | Pontos sensíveis |
|---|---|---|---|
| Administrador | 119 | 0 | tudo |
| Diretoria | 119 | 0 | vê custo, muda markup e Política de preço; **não** muda a Política de crédito (só Administrador) |
| Comercial | 99 | 20 | **não** vê custo, **não** muda markup, **não** abre a Política de preço; vê as comissões de todos |
| Supervisor de vendas | 60 | 59 | equipe dele; desconto abaixo da margem C; comissão dos representantes |
| Financeiro | 59 | 60 | Crédito (liberar, limite, bloquear, documentos) e Política de preço |
| PCP | 71 | 48 | pedidos e entregas; altera pedido já no PCP |
| Projeto e Desenvolvimento | 48 | 71 | amostras, clicheria, produtos |
| Representante externo | 12 | 107 | **só o Portal**: nunca custo, margem, comissão dos outros, crédito |
| Industrial | 0 | 119 | nada do Comercial |

## 2. Achados e correções (feitas no mesmo dia)

| # | Achado | Gravidade | Correção |
|---|---|---|---|
| 1 | A ação "Editar Política de preço" e "Mudar a política de crédito" tinham **a mesma chave** (`editarPolitica`). Quem podia uma podia a outra: a Diretoria acabava mudando a Política de crédito, que é só do Administrador. O erro existia no protótipo **e no sistema de verdade**. | 🟠 | Chave nova `editarPoliticaPreco` (Administrador, Diretoria, Financeiro); Política de crédito só Administrador. Teste novo no sistema: **toda ação tem chave única e os modelos só usam ações que existem** (`sistema/testes/regras.test.ts`). |
| 2 | A Política de preço salvava sem conferir a permissão. | 🟠 | Salvar exige `editarPoliticaPreco`; quem salvou vem do usuário logado (antes ficava fixo um nome). |
| 3 | Na Central de orçamentos, quem não tinha "Alterar markup" conseguia mexer nas margens. | 🟡 | Margens travadas (🔒) sem a permissão. |

Sistema de verdade depois da correção: **64 testes passando** (com banco PostgreSQL real), tipos sem erro.

## 3. Regras para a construção do Comercial (Fase 1)

Toda tela/rota do Comercial cumpre a "Definição de pronto" de `padrao-de-seguranca-do-erp.md` e mais:

1. **Custo, margem e markup só saem do servidor para quem tem `verCusto`**; a resposta para o representante não leva
   nem o campo (não basta esconder na tela). Relatório de margem, Central (quadros 5 e 6), Orçamento rápido e
   Política de preço.
2. **Preço sempre recalculado no servidor** pelo motor (ataque 4): orçamento, revisão, negociação, pedido manual,
   reajuste em lote. Valor vindo da tela é ignorado; abaixo da margem C só com `aprovarDesconto`.
3. **Carteira no banco (RLS)**: representante só os clientes dele; supervisor só a equipe; o resto conforme o tipo.
   A varredura de invasão ganha "representante A com números do representante B".
4. **Comissão**: cada um recebe só a sua; ver de todos só com `verComissoesTodas` / `repsVerComissao`.
5. **Crédito e documentos (LGPD)**: só `docsCredito` abre documentos; cada abertura registrada; limite e
   liberação só com `alterarLimite` / `liberarCredito`; acima do % do Crédito só `liberarAcimaDiretoria`.
6. **Toda ação especial (lista ACOES) conferida no servidor com `exigirAcao`**, inclusive as que no protótipo só
   dependem de abrir a tela: gerar/corrigir/aprovar pedido, enviar orçamento, alterar markup, registrar aceite,
   liberar crédito, alterar limite, bloquear cliente, reajustar preços, bloquear entrega.
7. **Quantidade, prazo e itens validados** (ataque 5): sem negativo, zero ou gigante; produto e cliente da mesma
   fábrica; uma negociação/desconto aplicado uma vez só (ataque 7).
8. **Anexos** (aceite do cliente, arte do clichê, documentos do crédito): tipo real do arquivo, tamanho, nome
   trocado, guardado fora do site (ataque 12).
9. **WhatsApp e e-mail**: o link é montado no servidor com o celular do cadastro; o texto não leva custo nem margem.
10. **Histórico**: preço, limite, comissão, margens, política e permissões sempre com antes → depois no registro de
    ações (o Master vê todas as fábricas).

## 4. Separação entre fábricas

Já garantida no alicerce (RLS por fábrica e por unidade + varredura de invasão). Cada tabela nova do Comercial entra
com `empresa_id` (a publicação barra se faltar) e na varredura. Cadastros do grupo (clientes, produtos, preços
vigentes) × movimento por unidade (orçamentos, pedidos) conforme README › Fábricas e filiais.

## 5. Os 14 ataques no Comercial

| Ataque | Onde aparece no Comercial | Situação |
|---|---|---|
| 1 página restrita, 2 trocar número, 8 virar admin | todas as telas e rotas | ✅ alicerce + regra 3 e 6 |
| 3 chave exposta, 13 .env | Receita/SEFAZ/bureau, WhatsApp Business (futuro) | ✅ só no servidor + Gitleaks |
| 4 mudar preço, 7 desconto repetido | orçamento, negociação, pedido, reajuste | 📐 regras 2 e 7 |
| 5 pedido falso | pedido, solicitação, aceite | 📐 regra 7 |
| 6 pagamento falso | (Financeiro, depois) | 📐 |
| 9 adivinhar código | entrada (Etapa 2b) | 🟡 |
| 10 IA | Painel Sirion (sem IA hoje) | ✅ busca sem IA |
| 11 script no campo, 14 comando na busca | observações, nomes, busca do Sirion | ✅ texto escapado + consultas parametrizadas |
| 12 arquivo disfarçado | aceite, clichê, crédito | 📐 regra 8 |
