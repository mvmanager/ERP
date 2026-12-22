# Comercial — o que já temos e o que falta (atualizado 22/12/2026)

Módulo Comercial: **6 áreas · 93 funcionalidades** · **30 já desenhadas por dentro no protótipo (32%)** — Vendas 15/35, Portal 12/12, Crédito 3/6, Faturamento 0/10, NF-e 0/7, Expedição 0/23.
Legenda: ✅ desenhada e completa · 🟡 desenhada, mas simples (precisa de mais definição) · ⬜ só o nome no menu.

## 1. Vendas — 28 de 35

| Tópico | Funcionalidade | Situação |
|---|---|---|
| Cadastros | Prospects e clientes (ficha completa, quadro de filtros, imprimir lista e ficha com permissão) | ✅ |
| | Representantes (lista com filtros, ficha, comissão padrão, carteira, transferir, inativar) | ✅ |
| | Áreas de vendas → resolvido: **código** dentro do cadastro do representante (nome "área" não é usado) | ✅ |
| | Supervisores de vendas (equipe, comissão, também vende) + Painel do supervisor (Follow-up) | ✅ |
| | Prazos de pagamento · Metas de vendas (22/12) | ✅ |
| | Parâmetros de vendas (metas, comissão padrão, painel do supervisor, comissão nos clientes diretos) | ✅ (validade orçamento/pedido, faixas pedida + 3 maiores, prazos do Follow-up: 22/12) |
| Orçamentos | Central de orçamentos (conferência numa tela só, pré-cadastro de prospect, envio) | ✅ |
| | Buscar orçamento (todas as revisões, qual está ativa, imprimir) | ✅ |
| | Orçamento rápido (ex-Calculadora; só interno: calcula, junta itens, emite PDF sem a Central, crédito automático/paralelo, venda direta pelo supervisor; 21/12) | ✅ |
| Operações | ✅ Negociação de preço (Central › Negociações) · ✅ Contratos (BID) · ✅ Preços vigentes + reajuste em lote · ~~Preço por intervalo de m²~~ (saiu: m² só informativo) · ⏸ EDI e Analisador (para depois) · ✅ Bloqueio de entrega de produto · ✅ Bloqueio em item de pedido | ✅ |
| Pedidos | **Aprovação de pedidos — fila única (21/12)**: aceites do cliente + pedidos lançados à mão; pedido montado e editável, Gerar e aprovar → PCP/Crédito, Devolver ao representante (substituiu Orçamentos aprovados + a aprovação separada) | ✅ |
| | Pedidos (lista, ficha, novo pedido, documento Modelo A, impressão A4) | ✅ |
| | Alterar pedido · Cancelar pedido, item ou entrega (22/12) | ✅ |
| Follow-up | Follow-up (quadradinhos por prazo, faixa por representante, orçamento no layout original, aprovar/reprovar por item, observação, relatórios) | ✅ (falta aprovar 2 regras) |
| | Atividades dos representantes (agenda da equipe, negociações, atrasados, sem visita; 22/12) | ✅ |
| Comissões | Regras de comissão · Notas de crédito · Acerto de comissões · Relatório de comissões | ✅ |
| Consultas | Entregas (pelas datas do pedido; 22/12) | ✅ |
| | Atendimentos (SAC) · Ocorrências e alterações (22/12) | ✅ |
| Relatórios | Análise de vendas · Previsão de faturamento · Evolução de preços · Produtos não vendidos · Indicador OTIF · Completo do cliente · Clientes por representante/supervisor · Faturamento bruto e líquido · Comissões % e valor · Pedidos e orçamentos · Conversão · Curva ABC · Inativos · Margem · Mix (22/12) | ✅ |

## 2. Portal do representante — 12 de 12 (Pedir amostra/clichê/desenvolvimento ainda simples)

| Tópico | Funcionalidade | Situação |
|---|---|---|
| Solicitações | Solicitar orçamento (prospect com CNPJ, itens com desenho e peso, revisões, Cliente aceitou/recusou) | ✅ |
| | Pedir amostra · Pedir clichê (vários itens, serviços, anexos; setores Amostras e Clicheria na Engenharia de produto; 22/12) | ✅ |
| | Pedir desenvolvimento de produto | 🟡 formulário simples (falta definir) |
| | Minhas solicitações (etapas, preço pronto, PDF, aceite) | ✅ |
| Meus clientes | Carteira de clientes (só os dele, gerar orçamento de produtos já cadastrados) | ✅ |
| Meus pedidos | Acompanhar pedidos (etapa de cada pedido) | ✅ |
| Agenda | Agenda e atividades (compromissos, próximos passos, negociação dos orçamentos em aberto; 22/12) | ✅ |
| | Registrar visita ou contato (vai ao Follow-up › Atividades dos representantes) | ✅ |
| Meus números | Minhas comissões · Minhas vendas × meta | ✅ |

## 3. Crédito — 6 de 6 (22/12)
Aguardando análise com pesquisa do CNPJ · Liberação de pedidos · Parâmetros de crédito · **Situação da documentação**
(LGPD: só o necessário, finalidade, acesso do Crédito, apagar N anos após o último pedido) · **Itens reprovados pelo
crédito** (consulta com desfecho) · **Política de crédito** (atraso só avisa; revisão do limite a cada 12 meses; aumento
só sugerido; acima do limite Crédito até 20%, Diretoria acima).

Regra **já decidida** (28/11): o Crédito só barra **prospect no 1º pedido** e **cliente bloqueado manualmente**;
cliente ativo segue direto para o PCP (atraso/limite só como informação).

## 4. Faturamento — 0 de 10 (decidido 22/12: desenhar junto com o Industrial)
Transações de nota fiscal · Grupos de faturamento · Mensagens padronizadas · Parâmetros de faturamento ·
Composição de faturas · Notas fiscais · Desconto no item da nota · Aviso de embarque · Informe de material retornado ·
Declaração de exportação.

## 5. NFe — 0 de 7 (junto com o Industrial)
Gerenciar notas · Lotes de envio · Inutilizar número de nota · Distribuição das notas · Exportar XML ·
Forma de emissão · Parâmetros de NFe. *(Exige homologação na SEFAZ e certificado digital no sistema de verdade.)*

## 6. Expedição — 0 de 23 (junto com o Industrial)
Cadastros (armazéns, embalagens, etiquetas e volumes, transporte, parâmetros) · Operações (estoque não embalado,
embalar, volumes, transformação, transferir localização, reparo, planejar entregas, previsão de embarque, embarques,
conferência de fretes, embalagens de terceiros) · Inventário (inventário, coletor) · Consultas (movimentação e
saldos, volumes, embalagens de terceiros, embarques e entregas, inventário de produtos).

## Decisões que ainda esperam o usuário
1. ~~Vencido fecha sozinho?~~ **Não fecha** (fica até ser tratado). ~~Quem aprova?~~ **Quem tiver a permissão**;
   toda ação assinada e consultável no **Painel de controle** (Suporte). Falta: juntar "Atividades dos representantes"?
2. **Outras máquinas de corte e vinco** (nomes e limites — usar dados genéricos no protótipo).
3. Layout de **Pedir amostra** e **Pedir clichê** (referência de campos, com dados fictícios).
4. Aprovação da **Política de preço** (Controladoria › Custos).

## O que falta para virar sistema de verdade (além das telas)
- **Base do sistema:** servidor e banco de dados (PostgreSQL com separação por empresa — RLS), login, usuários e
  permissões (Suporte › Usuários e permissões, ainda a definir), histórico de alterações, backup.
- **Motor de preço e calculadora de caixa reescritos do zero** (regra de 30/11), rodando no servidor.
- **Integrações:** consulta de CNPJ e CEP, envio de e-mail (orçamento em PDF, avisos), WhatsApp, avisos no sino.
- **PDF de verdade** do orçamento e do pedido; anexos guardados em armazenamento separado.
- **Ligações com outros módulos:** pedido → PCP e Engenharia de produto (produtos, facas, clichês); Faturamento →
  Contas a receber e Fiscal; Expedição ↔ estoque (Suprimentos/Industrial).
- **Segurança** desde o início (ferramentas automáticas, testes de isolamento) e **checagem** antes de usar.

## Sugestão de ordem (para ter um "Comercial vendável" cedo)
1. **Fechar o que falta do núcleo de vendas:** Representantes, Áreas, Supervisores, Prazos, **Parâmetros de vendas**;
   Alterar/Cancelar pedido e Liberação; Crédito (análise do prospect e bloqueio); Atividades dos representantes.
2. **Construir de verdade** esse núcleo (cadastros → solicitação → Central → follow-up → aceite → pedido → crédito),
   funcionando **ao lado** do ERP atual do cliente (o pedido pode ser exportado para ele).
3. Depois: Consultas e Relatórios de Vendas; Operações (tabela de preços, negociação, EDI).
4. Por último no Comercial: **Faturamento, NF-e e Expedição** (os mais pesados, ligados ao fiscal e ao estoque).
