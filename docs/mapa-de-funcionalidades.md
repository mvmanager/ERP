# Mapa de funcionalidades

Gerado a partir do protótipo em 29/11/2026. Níveis: **Módulo › Área › Tópico › Funcionalidade**.
Situação: **31 áreas**, **25 com funcionalidades definidas**, **310 funcionalidades** (✓ = tela já desenhada por dentro).
As decisões e o porquê de cada agrupamento estão no `README.md`.

## Comercial

### Vendas

- **Cadastros:** Prospects e clientes ✓ · Áreas de vendas · Representantes · Supervisores de vendas · Metas de vendas · Prazos de pagamento · Parâmetros de vendas
- **Orçamentos:** Central de orçamentos ✓ · Buscar orçamento ✓ · Calculadora de preço ✓
- **Operações:** Negociação de preço · Tabela de preços · Preço por intervalo de m² · Importação de pedidos por EDI · Analisador de programas do cliente · Bloqueio de entrega de produto · Bloqueio em item de pedido
- **Pedidos:** Orçamentos aprovados ✓ · Pedidos ✓ · Alterar pedido · Liberação de pedidos · Cancelar item ou entrega
- **Follow-up:** Follow-up ✓ · Atividades dos representantes
- **Comissões:** Regras de comissão ✓ · Notas de crédito de comissão ✓ · Acerto de comissões ✓ · Relatório de comissões ✓
- **Consultas:** Entregas · Atendimentos (SAC) · Ocorrências e alterações
- **Relatórios:** Análise de vendas · Previsão de faturamento · Evolução de preços · Produtos não vendidos · Indicador OTIF

### Portal do representante

- **Solicitações:** Solicitar orçamento ✓ · Pedir amostra ✓ · Pedir clichê ✓ · Pedir desenvolvimento de produto ✓ · Minhas solicitações ✓
- **Meus clientes:** Carteira de clientes ✓
- **Meus pedidos:** Acompanhar pedidos ✓
- **Agenda:** Agenda ✓ · Registrar visita ou contato ✓
- **Meus números:** Minhas comissões ✓ · Minhas vendas × meta ✓

### Crédito

- **Análises:** Análise de crédito · Liberação de pedidos pelo crédito · Situação da documentação
- **Consultas:** Itens reprovados pelo crédito
- **Configurações:** Política de crédito · Parâmetros de crédito

### Faturamento

- **Cadastros:** Transações de nota fiscal · Grupos de faturamento · Mensagens padronizadas · Parâmetros de faturamento
- **Operações:** Composição de faturas · Notas fiscais · Desconto no item da nota · Aviso de embarque · Informe de material retornado · Declaração de exportação

### NFe

- **Operações:** Gerenciar notas · Lotes de envio · Inutilizar número de nota · Distribuição das notas · Exportar XML
- **Configurações:** Forma de emissão · Parâmetros de NFe

### Expedição

- **Cadastros:** Armazéns e localizações · Embalagens · Etiquetas e volumes · Transporte de cargas · Parâmetros de expedição
- **Operações:** Movimentar estoque não embalado · Embalar produto · Manutenção de volumes · Transformação de produtos · Transferir de localização · Reparo e reprocessamento · Planejar entregas · Confirmar previsão de embarque · Embarques · Conferência de fretes · Embalagens de terceiros
- **Inventário:** Inventário · Coletor e leituras
- **Consultas:** Movimentação e saldos · Volumes · Embalagens de terceiros · Embarques e entregas · Inventário de produtos

## Industrial

### Engenharia industrial

- **Cadastros:** Máquinas · Motivos de parada · Motivos de refugo e perda · Operações e células · Roteiros de produção · Parâmetros de engenharia industrial
- **Capacidade:** Previsão de utilização das máquinas

### Engenharia de produto

- **Desenvolvimento:** Requisições de desenvolvimento (RD) · Amostras
- **Produtos:** Produtos ✓
- **Ferramental:** Facas · Clichês · Ferramental de terceiros
- **Cadastros:** Classificação de produtos · Corrugado · Textos padrão de advertência · Parâmetros de engenharia de produto
- **Consultas:** Estrutura e onde é usado · Produtos por cliente

### Pesagem — *a definir*

### PCP

- **Pedidos:** Pedidos a programar ✓ · Encaixe de urgência ✓
- **Ordens de fabricação:** Ordens de fabricação · Emissão de OF e etiquetas
- **Programação:** Programação da onduladeira ✓ · Programação da cartonagem ✓ (era Sequenciamento da produção) · Programação do acabamento ✓
- **Materiais:** Necessidades de materiais · Revisão de consumos
- **Capacidade:** Horas extras e jornada · Paradas previstas ✓
- **Cadastros:** Calendário, turnos e equipes ✓ · Regras de produção · Corrugado · Parâmetros de PCP ✓
- **Consultas:** Painel de atividades (PCA) · Andamento das OFs ✓ · Carga máquina e utilização ✓

### Segurança

- **Entregas:** Entrega de EPI e uniforme · Revalidação de EPI
- **Planejamento:** Previsão de consumo de EPI
- **Cadastros:** EPIs por função · EPIs e uniformes por funcionário · Parâmetros de segurança
- **Consultas:** Alertas de EPI · Consumo de EPI (curva ABC)

### Reporte de produção

- **Apontamentos:** Ajuste de paradas e máquina ociosa
- **Consultas:** Produção por período · Paradas · Refugo · Apontamentos

### Manutenção

- **Ordens de serviço:** Ordens de serviço · Fila de OS a atender
- **Preventiva:** Programa de preventiva e lubrificação · Tarefas de preventiva e lubrificação
- **Cadastros:** Grupos de manutenção
- **Consultas:** Histórico e análise de OS · Histórico dos componentes

## Suprimentos

### Compras

- **Processo de compra:** Requisições de compra · Cotações · Ordens de compra · Sugestão de ressuprimento · Importação
- **Fornecedores:** Fornecedores · Avaliação de fornecedores (IQF)
- **Preços e serviços:** Tabela de preços de chapas · Serviços de terceiros
- **Cadastros:** Condições de pagamento · Grupos de compras · Alçadas de aprovação · Observações padrão para OC · Equivalência de qualidades · Parâmetros de compras
- **Consultas:** Gestão de entregas · Gestão de compras

### Materiais

- **Operações:** Recebimento · Movimentação do estoque · Remessas, transferências e devoluções · Administração do estoque · Emissão de etiquetas
- **Materiais:** Materiais
- **Estoque de segurança:** Previsão de consumo e estoque de segurança · Análise do estoque de segurança
- **Inventário:** Inventário rotativo · Inventário geral
- **Cadastros:** Classificação de materiais · Unidades de medida e conversões · Depósitos e localizações · Embalagens internas · Modelos de etiqueta · Controle da Polícia Federal · Aprovadores de requisição · Parâmetros de materiais
- **Consultas:** Movimentação e saldos · Consumos e requisições · Materiais críticos · Industrialização e consignação · FSC

## Qualidade

### Laboratório

- **Inspeções:** Inspeção de materiais · Inspeção de produtos
- **Ensaios:** Ensaios e amostragem · Ensaios por material e produto · Métodos de análise · Contratipos
- **Instrumentos:** Instrumentos de medição · Aferições
- **Consultas:** ARs e histórico de inspeção · Rejeitados e material para testes · Inspeção de produtos

### Qualidade

- **Certificados:** Certificados de qualidade
- **Padrões:** Padrões de qualidade · Lista mestra dos padrões · Arquivo inativo
- **Cadastros:** Tipos e famílias de padrões · Homologação de marcas · Parâmetros de qualidade
- **Consultas:** Rastreabilidade de lotes

### RNC — *a definir*

### FSC — *a definir*

## Financeiro

### Administração financeira

- **Operações:** Conta corrente · Orçamento e verbas · Projetos
- **Cadastros:** Bancos e contas · Rubricas e responsáveis · Operações e tipos de documento · Arquivos bancários · Indicadores e índices financeiros · Feriados · Parâmetros financeiros
- **Consultas:** Saldos bancários · Fluxo de caixa · Orçamento, verbas e projetos · Prazo médio de recebimento e pagamento

### Contas a pagar

- **Contas a pagar:** Contas a pagar · Chegada de boletos e PIX · Obrigações
- **Pagamentos:** Agenda e autorização de pagamentos · Liquidação e retorno bancário · Cheques · Créditos com fornecedores · Fundo fixo
- **Cadastros:** Tipos e formas de pagamento · Classificação de despesas · Parâmetros de contas a pagar
- **Consultas:** Posição de contas a pagar · Pagamentos realizados · Remessa e retorno bancário · Títulos em cartório · DARFs no período · Saldos de créditos dos parceiros

### Contas a receber

- **Títulos a receber:** Títulos a receber · Pagamento antecipado
- **Cobrança:** Agenda de recebimentos · Cobrança bancária · Baixa de recebimentos · Cartório · Créditos com clientes
- **Cadastros:** Taxas bancárias · Parâmetros de contas a receber
- **Consultas:** Posição de títulos a receber · Títulos em atraso · Duplicatas e borderôs · Limites de caução e desconto · Remessa e retorno bancário · Faturamento × contas a receber · Alterações em títulos

## Controladoria

### Fiscal

- **Operações:** Escrituração · Apuração de impostos · Obrigações e arquivos fiscais · Valorização dos estoques
- **Cadastros:** Convênios de impostos · Aplicação dos convênios · Classificação fiscal e NCM · Alíquotas e tributações · Naturezas e transações de entrada · Impostos municipais (ISS) · Regras fiscais · Códigos de ajuste e observações · Parâmetros fiscais
- **Consultas:** Livros fiscais · Declarações · Conferências fiscais

### Contabilidade

- **Operações:** Lançamentos · Contabilização automática · Períodos e exercício · Obrigações contábeis
- **Cadastros:** Plano de contas · Contas de clientes, fornecedores e outros · Históricos e lançamentos padrão · Parâmetros contábeis
- **Relatórios:** Balancete · Livros contábeis · Demonstrações financeiras · Conciliação contábil · Saldos das contas

### Custos

- **Política de preço:** Política de preço ✓ · Rateio de gastos fixos · Centros de custo · Mão de obra e cargos · Parâmetros de custos
- **Custo padrão:** Custo padrão · Pós-cálculo
- **Consultas:** Demonstrativo de custos · Margem de contribuição · Custos de venda · Estoque em elaboração · Custos indiretos e consumo · Histórico de orçamentos

### Ativo imobilizado

- **Bens:** Bens · Movimentação de bens · Construção em andamento
- **Cálculos:** Depreciação e créditos
- **Cadastros:** Grupos e classificação de bens · Leis e apólices · Parâmetros do ativo imobilizado
- **Consultas:** Inventário de bens · Resumo dos cálculos · Histórico de movimentos

## Recursos Humanos

### Folha de pagamento — *a definir*

### Treinamento — *a definir*

## Suporte

### Chamados

- **Chamados:** Fila de chamados ✓

### Usuários e permissões

- **Controle:** Painel de controle ✓
- **Usuários:** Usuários · Perfis e permissões

## Gerencial

### Relatórios — *a definir*
