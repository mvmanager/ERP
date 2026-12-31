# ERP para indústria de papelão ondulado

> **Propriedade e dados (decisão de 30/11):** este é um produto próprio, independente da empresa onde o autor trabalha.
> **Nenhum código, regra ou dado do CRM Salute** (sistema da empresa) entra no produto: o motor de preço e a calculadora
> de caixa serão **escritos do zero**. O protótipo usa **só dados fictícios e genéricos** (Indústria Exemplo, pessoas e
> clientes fictícios, Impressoras 1–4, qualidades "onda-nº" como C-05/BC-02, tintas TIN-001…, custos de exemplo).
> As menções ao CRM Salute abaixo são **histórico de referência** (de onde vieram ideias de tela), não reaproveitamento.

Sistema de gestão novo, feito do zero para indústria de papelão ondulado.
Nome do produto ainda provisório.

Este repositório começa pelo **protótipo de telas aprovado**. O sistema de verdade
(banco de dados, servidor, login) será construído em cima dessas decisões.

## Protótipo

Abra os arquivos da pasta `prototipo/` direto no navegador (duplo clique):

| Arquivo | O que mostra |
|---|---|
| `prototipo/tela-inicial-e-comercial.html` | Tela inicial, áreas de cada módulo e a área Vendas do Comercial. Clique em **Comercial** e depois em **Vendas**. |
| `prototipo/caixinhas-de-papelao.html` | Os seis desenhos de caixa usados no efeito dos módulos. |
| `prototipo/estilos-de-tela-pesquisa.html` | Pesquisa inicial: nove estilos de organizar telas usados por outros sistemas. |

Fotos das telas estão em `docs/fotos/`. As fotos 03 a 06 são de antes da divisão em
áreas (a barra de cima mostrava só "Comercial", sem "› Vendas"); o comportamento das
janelas continua o mesmo.

Para ver o protótipo sem baixar nada: https://claude.ai/artifact/YCzMiUEY68xmuZhYumAbjy
(link privado do dono da conta).

Os números, clientes e pedidos do protótipo são **exemplos**. A busca do assistente
usa uma lista fixa de telas e relatórios; no sistema real ela consultará o catálogo
do sistema (com IA) respeitando o que cada usuário pode acessar.

## Decisões aprovadas

### Visual
- **Regra para todas as telas: compacto, sem espaço ocioso** (pedido do usuário). Quadros,
  campos e listas bem juntos, rótulos curtos, vários campos por linha, listas em uma linha por
  item. Espaço sobrando gera confusão visual.
- Cores puxadas para o papelão (kraft), com tema claro e escuro.
- Textura leve de papel no fundo e a **onda do papelão** (flute) como detalhe da marca.
- Na barra de cima aparece só o **logo**, sem o nome do sistema.

- **Fundo de todas as telas igual ao da tela inicial** (usuário, 30/11): o "papel" acinzentado também dentro das
  janelas; quadros, cartões e campos continuam no tom claro por cima (como os quadradinhos dos módulos). Foto 138.

### Tela inicial
- Saudação pequena com o nome do usuário e "Bom dia / Boa tarde / Boa noite" pelo horário.
- **Busca no sistema** pequena, à direita da saudação. O assistente:
  - encontra a tela, relatório ou ação e leva até ela;
  - quando não existe exatamente, mostra o que tem de mais próximo;
  - quando não existe nada parecido, oferece **pedir ao desenvolvedor uma análise**
    (gera um protocolo; no sistema real vai para uma fila de melhorias).
- **Módulos em destaque** (grade de cartões, estilo "aplicativos"). Cada módulo grande
  é dividido em **áreas**, porque pessoas diferentes trabalham em áreas diferentes:

  | Módulo | Áreas |
  |---|---|
  | Comercial | Vendas, Portal do representante, Crédito, Faturamento, NFe, Expedição |
  | Industrial | Engenharia industrial, Engenharia de produto, Pesagem, PCP, Segurança, Reporte de produção, Manutenção |
  | Suprimentos | Compras, Materiais |
  | Qualidade | Laboratório, Qualidade, RNC, FSC |
  | Financeiro | Administração financeira, Contas a pagar, Contas a receber |
  | Controladoria | Fiscal, Contabilidade, Custos, Ativo imobilizado |
  | Recursos Humanos | Folha de pagamento, Treinamento |
  | Suporte | Chamados, Usuários e permissões |
  | Gerencial | Relatórios |

  - Cartões **compactos** (metade do tamanho original): ícone ao lado do nome e, embaixo,
    os nomes das áreas em letra pequena. Seis cartões por linha no computador.
  - Ao passar o mouse: o cartão sobe, inclina levemente, ganha uma luz suave e uma
    **desenho que representa o módulo** entra pelo canto, no estilo papelão: caixa com
    etiqueta de preço (Comercial), fábrica (Industrial), bobina de papel (Suprimentos),
    selo (Qualidade), nota e moedas (Financeiro), balança de pratos (Controladoria),
    pessoas (Recursos Humanos), boia (Suporte), gráfico subindo (Gerencial).
    Todos os desenhos estão em `docs/fotos/11-desenhos-dos-modulos.png`.
  - **Só estes 9 módulos.** Orçamentos, Engenharia de Produto e Cadastros foram retirados:
    o que eles faziam vai virar parte de algum módulo acima (a definir).
  - Selo vermelho com a quantidade de pendências do módulo.
- A seção **Pendências** foi retirada da tela inicial (o selo vermelho nos cartões continua).
- **Meus atalhos** (abaixo dos módulos): área personalizada onde cada pessoa deixa os
  **relatórios** que mais usa, para abrir com um clique.
  - Cada atalho mostra o nome do relatório e onde ele fica (ex.: "Comercial › Vendas").
  - Botão **＋ Criar atalho** abre uma janela com a lista de relatórios, separados por
    módulo e área, com busca. "+ Adicionar" coloca nos atalhos; clicar de novo tira.
  - Só aparecem relatórios dos **módulos e áreas liberados para a pessoa**.
  - Para tirar um atalho: passar o mouse e clicar no ✕.
  - Cada pessoa vê só os próprios atalhos. No protótipo eles ficam guardados no
    navegador; no sistema real, no cadastro do usuário (aparecem em qualquer computador).

### Cada módulo na sua própria aba (padrão para todos)
- Clicar num módulo na tela inicial abre o módulo numa **aba nova** (no aplicativo
  instalado, numa **janela nova**, agrupada no mesmo ícone da barra de tarefas).
  Assim a pessoa troca de módulo com **Alt+Tab** sem largar o que estava fazendo.
- O título da aba mostra o módulo e a área (ex.: "Comercial › Vendas"), para achar fácil.
- Pedir um módulo que **já está aberto** só traz a aba dele para a frente, do jeito que
  a pessoa deixou (não abre outra cópia nem volta para o começo).
- Numa aba de módulo, o **logo** e o **"‹ Início"** levam para a aba da tela inicial.
- Trocar de área dentro do módulo acontece na mesma aba.
- Se o navegador bloquear abas novas, o módulo abre na mesma aba.
  No link de visualização do Claude o protótipo roda dentro de outra página, que não deixa
  abrir aba nova: ali o módulo abre na mesma aba e aparece um aviso.
- No sistema publicado, o ERP poderá ser **instalado como aplicativo** pelo Chrome ou
  Edge: ícone próprio na barra de tarefas e na área de trabalho, janela sem barra de
  endereço. (Não dá para mostrar isso no link do protótipo.)
- Os **atalhos de relatório** da tela inicial abrem na **mesma aba** (decidido).

### Áreas do módulo (padrão para todos)
- Clicar num módulo que tem áreas abre a **tela de áreas**, no **mesmo layout da tela
  inicial**: botão **‹ Voltar** (volta para a tela de onde a pessoa veio; se abriu direto,
  para o Início), título do módulo **pequeno** (ícone e nome na mesma linha do Voltar, sem frases de apoio) e
  uma grade de cartões compactos, um por área. Cada área também tem o **seu desenho**
  ao passar o mouse (ex.: caminhão com caixas em Expedição, capacete em Segurança,
  balança com display em Pesagem, frasco em Laboratório, crachá com cadeado em Usuários e permissões) e o selo
  de pendências de cada área.
- No sistema real, cada pessoa vê só as áreas liberadas para ela.

### Dentro de uma área (padrão para todos)
- Barra de cima baixa e colada à esquerda: logo, "‹ Áreas" (volta para as áreas do
  módulo), ícone e nome do módulo, **› nome da área** e os **tópicos** da área (cada
  um abre uma lista com seus itens).
- **Logo** → tela inicial. **Ícone do módulo** → início do módulo (tela de áreas).
- Se os tópicos não couberem numa linha, a página percebe sozinha e passa os tópicos para
  uma segunda linha (vale para qualquer quantidade de tópicos).
- Dentro da área a barra fica enxuta para caber todos os tópicos numa linha: sem relógio,
  sem o nome do usuário (só a bolinha com a inicial) e sem o aviso "mais tópicos". Em telas
  estreitas os tópicos descem para uma segunda linha; no celular as listas ocupam a largura
  da tela.
- O nome da área é só informativo: **não há troca rápida de área pela barra de cima**
  (foi retirada para não confundir com os tópicos). Para mudar de área, volta-se às áreas.
- Área sem tópicos definidos mostra "tópicos a definir".
- A área abre **vazia** (só um desenho discreto ao fundo). Nada aparece até
  a pessoa escolher um item — para não confundir quem usa.
- Cada área guarda **as suas próprias janelas**: ao trocar de área elas ficam
  guardadas e reaparecem quando a pessoa volta.
- Cada item abre numa **janela**:
  - abre **grande** (ocupando toda a área); o botão □ alterna para um tamanho menor;
  - pode ser **arrastada** pela barra de título, até passar da borda do monitor;
  - **muda de tamanho** pelo canto inferior direito (mínimo 520 × 340);
  - várias janelas abertas ao mesmo tempo; pedir uma já aberta só a traz para a frente;
  - **clicar fora** das janelas minimiza todas;
  - janelas minimizadas ficam num cantinho no **canto inferior esquerdo** (só aparecem
    as minimizadas); clicar traz de volta;
  - "–" minimiza e "✕" fecha, sempre visíveis.
- Barra de título da janela numa linha só: ícone pequeno, nome e o caminho ao lado.

### Suporte
- Módulo de administração do sistema. **Só o administrador (dono do sistema) e o TI
  veem este módulo.** Os demais usuários não enxergam o cartão do Suporte.
- No protótipo o cartão aparece para todos, só para demonstração.
- Os outros usuários abrem chamados sem entrar no módulo: pelo botão **? Ajuda** (abaixo)
  e pelo "pedir ao desenvolvedor uma análise" do assistente de busca.
- **Chamados** tem o tópico **Fila de chamados**: lista com todos os chamados (print,
  texto, quem pediu, de qual tela, data e situação), filtro por situação e, ao abrir um,
  botões para **marcar em andamento / resolvido / reabrir** e campo para **responder**.
  Responder um chamado aberto já o passa para "em andamento".
- O selo da área Chamados mostra quantos estão abertos.

### Ajuda: chamados com print da tela (em todas as telas)
- Botão **?** na barra de cima, ao lado do sino, com duas opções:
  **Abrir chamado** e **Meus chamados**.
- **Abrir chamado** liga o **modo de captura**: a tela ganha uma moldura e aparece uma
  faixa embaixo. A pessoa navega até a tela que quer mostrar (pode abrir módulo, área,
  janela) e clica em **Capturar esta tela** (ou Cancelar).
- Abre o formulário com o **print**, a **tela de onde veio** (preenchida sozinha, ex.:
  "Comercial › Vendas › Prospects e clientes"), o **tipo** (erro no sistema, dúvida,
  pedido de melhoria, acesso ou permissão) e **o que você precisa**. Dá para capturar
  outra tela antes de enviar.
- Ao enviar, gera um **protocolo** (CH-ano-número, ex.: CH-2026-0004).
- **Meus chamados**: cada pessoa vê só os seus, com a situação (Aberto, Em andamento,
  Resolvido), o print, o texto e as respostas do suporte.
- No protótipo os chamados ficam guardados só no navegador (e já vêm 3 de exemplo);
  no sistema real ficam no banco de dados e as imagens no armazenamento de arquivos.
- **Chamados:** onde chegam os pedidos de ajuda e de melhoria dos usuários (inclusive os
  pedidos de análise feitos pelo assistente de busca da tela inicial).
- **Usuários e permissões:** criar usuários e definir quais módulos e áreas cada um vê.

### Comercial › Portal do representante (tópicos definidos até agora)
- É a área **onde os próprios representantes trabalham** (externos). A administração dos
  representantes (cadastro, metas, comissões) fica em **Vendas**, onde trabalha o pessoal
  interno.
- O representante **não lança pedido e não cadastra cliente**. Ele faz **solicitações**,
  preenchendo todos os dados do cliente e do produto; o pessoal interno analisa, cadastra o
  prospect/cliente e, quando a solicitação de orçamento é aprovada, **converte em pedido**.
  (A forma de deixar isso "autêntico e dinâmico" será pensada ao desenhar a tela.)
- **Solicitações:** Solicitar orçamento · Pedir amostra · Pedir clichê · Pedir
  desenvolvimento de produto (faca, caixa nova, mudança de projeto) · Minhas solicitações
  (acompanha todas: em análise, aprovada, virou pedido).
- **Meus clientes:** Carteira de clientes (só os dele, com resumo e últimas compras).
- **Meus pedidos:** Acompanhar pedidos — **em que etapa** cada pedido está (programado,
  produção, expedição…). Sem as notas fiscais.
- **Agenda:** Agenda · Registrar visita ou contato (aparece para o interno em
  Vendas › Follow-up › Atividades dos representantes).
- **Meus números:** Minhas comissões · Minhas vendas × meta.
- **Quem trata as solicitações (decidido):**
  - **Orçamento:** representante solicita → **Controladoria › Custos** calcula custo e preço
    (motor de precificação e calculadora de caixa) → **Comercial › Vendas › Orçamentos**
    negocia, aprova e converte em pedido. O representante acompanha cada etapa em
    "Minhas solicitações".
  - **Amostra, clichê e desenvolvimento:** → **Industrial › Engenharia de produto**.
  - **Automação:** os motores (precificação, calculadora de caixa) ficam **dentro dos módulos
    internos** e trabalham sozinhos quando a solicitação chega: em Custos, o preço já vem
    calculado e a pessoa só confere e ajusta exceções. A mesma ideia pode valer para outras
    solicitações (ex.: amostra já gerar a planificação da caixa).
  - **A decidir ao desenhar a tela:** preço calculado dentro das regras vai direto para
    Vendas, ou Custos sempre confere antes? (Meio-termo comum: passa direto se estiver dentro
    das regras; para em Custos só quando foge delas.)

### Suprimentos (o que já veio de outras áreas)

### Suprimentos › Materiais (a partir do sistema atual: ~60 itens → 23)
- Estoque de **matéria-prima**. Tudo de um material fica na **ficha do material**; cada
  inventário é uma tela com as etapas dentro.
- **Operações:** Recebimento (+ justificativas para liberar) · Movimentação do estoque ·
  Remessas, transferências e devoluções · Administração do estoque (inclui implantar/alterar
  CMU) · Emissão de etiquetas.
- **Materiais:** Materiais (ficha: classificação, qualificações, crítico/importante, tipo de
  papel, embalagens × materiais, categoria FSC, alteração de subgrupo).
- **Estoque de segurança:** Previsão de consumo e estoque de segurança (inclui política por
  subgrupo; veio da Engenharia de produto) · Análise do estoque de segurança (inclui
  políticas de estoque).
- **Inventário:** Inventário rotativo (8 itens atuais) · Inventário geral (11 itens atuais).
- **Cadastros:** Classificação de materiais · Unidades de medida e conversões · Depósitos e
  localizações · Embalagens internas · Modelos de etiqueta · Controle da Polícia Federal ·
  Aprovadores de requisição · Parâmetros.
- **Consultas:** Movimentação e saldos (+ boletins) · Consumos e requisições · Materiais
  críticos · Industrialização e consignação · FSC.
- **Cadastro único:** Depósitos e localizações (Materiais) e Armazéns e localizações
  (Expedição) serão o mesmo cadastro, aparecendo nas duas áreas.

### Suprimentos › Compras (a partir do sistema atual: ~48 itens → 17)
- A compra anda em etapas (requisição → cotação → ordem de compra); cada etapa é uma tela.
  Tudo do fornecedor fica na **ficha do fornecedor**.
- **Processo de compra:** Requisições de compra (pedir, assinar, confirmar, aprovar, empenho de
  verbas) · Cotações (solicitar normal e N/N, emitir, registrar normal e simplificado,
  alterar, analisar, cancelar proposta) · Ordens de compra (registrar, imprimir, enviar por
  e-mail, alterar, validar alterações, cancelar) · Sugestão de ressuprimento · Importação.
- **Fornecedores:** Fornecedores (com endereços, nome fantasia, limite de crédito para
  compras, materiais × fornecedor/embalagem/referências e listas de preço) · Avaliação de
  fornecedores (IQF).
- **Preços e serviços:** Tabela de preços de chapas · Serviços de terceiros (inclui OS de
  terceiros para estoque, vinda do PCP, tabela de preços de serviços e confirmação da
  execução).
- **Cadastros:** Condições de pagamento · Grupos de compras · Alçadas de aprovação · Observações
  padrão para OC · Equivalência de qualidades · Parâmetros.
- **Consultas:** Gestão de entregas (inclui entregas parciais) · Gestão de compras.
- **Para outros lugares:** Transportadores → Expedição › Transporte de cargas (cadastro único
  de transportadoras). "Informe retroativo de últimas compras" parece ferramenta de
  implantação (carga de histórico) — sem menu, a confirmar.
- A pensar depois: Condições de pagamento (Compras) e Prazos de pagamento (Vendas) podem ser
  um cadastro só.

### Financeiro › Administração financeira (a partir do sistema atual: 29 itens → 15)
- **Operações:** Conta corrente · Orçamento e verbas (planejamento orçamentário + distribuição e
  transferência de verbas + cadastro de verbas) · Projetos (com o encerramento).
- **Cadastros:** Bancos e contas (bancos/portador + agências + contas) · Rubricas e
  responsáveis (grupos, rubricas, administradores, níveis, rubricas × administradores) ·
  Operações e tipos de documento · Arquivos bancários (GAE + códigos de ocorrência de retorno) ·
  Indicadores e índices financeiros · Feriados · Parâmetros.
- **Consultas:** Saldos bancários · Fluxo de caixa (inclui comparativo ingressos × desembolsos) ·
  Orçamento, verbas e projetos · Prazo médio de recebimento e pagamento.
- **"Exportar dados das contas correntes p/ contabilidade" sai do menu:** no sistema novo o
  Financeiro e a Contabilidade conversam sozinhos (lançamento automático).
- A pensar: Feriados pode ser um cadastro único da empresa, usado também pelo calendário do PCP.

### Financeiro › Contas a pagar (a partir do sistema atual: 46 itens → 17)
- CCP (conta a pagar) passa a se chamar só **conta a pagar**.
- **Contas a pagar:** Contas a pagar (registro, alteração, transformação, aprovação/conferência,
  prorrogação, revisão de vencimentos, imprimir) · Chegada de boletos e PIX (registro de
  chegada de bloquetos/PIX QR Code + leitura de arquivo de boletos) · Obrigações.
- **Pagamentos:** Agenda e autorização de pagamentos (agenda, autorização, desfazer
  agendamento, pagamentos × vencimentos) · Liquidação e retorno bancário (liquidação, retorno
  de pagamentos eletrônicos, estorno) · Cheques (avulsos, reemissão, cancelamento, cópia,
  blocos, controle) · Créditos com fornecedores (acertos, desfazer, transferir entre parceiros
  do grupo) · Fundo fixo.
- **Cadastros:** Tipos e formas de pagamento (tipos, formas e × banco) · Classificação de
  despesas · Parâmetros.
- **Consultas:** Posição de contas a pagar (consulta geral, consulta, pendentes, distribuição no
  tempo, por classificação de despesa) · Pagamentos realizados (diários, com fundo fixo,
  pré-datados, emissão de recibos) · Remessa e retorno bancário (+ bloquetos não recebidos) ·
  Títulos em cartório · DARFs no período · Saldos de créditos dos parceiros.

### Financeiro › Contas a receber (a partir do sistema atual: 41 itens → 16)
- **Títulos a receber:** Títulos a receber (registros, cancelar título, abatimentos,
  prorrogações, redestinação de portador/carteira, histórico) · Pagamento antecipado.
- **Cobrança:** Agenda de recebimentos (+ desfazer agendamento) · Cobrança bancária (retorno da
  cobrança eletrônica, instruções de alteração escritural, solicitação de baixa, reemissão de
  boletos) · Baixa de recebimentos (informe de liquidação individual e agrupado) · Cartório
  (movimentação) · Créditos com clientes (acerto, desfazer, transferir entre parceiros do grupo;
  saldos de créditos).
- **Cadastros:** Taxas bancárias (+ bancos × taxas) · Parâmetros.
- **Consultas:** Posição de títulos a receber (consulta de títulos, distribuição no tempo,
  resumo por banco, situação, pendentes, por agendar; e os "Meus relatórios" por parceiro, por
  banco e por data de emissão) · Títulos em atraso · Duplicatas e borderôs · Limites de caução
  e desconto · Remessa e retorno bancário · Faturamento × contas a receber · Alterações em
  títulos.
- **Cobrança automática (ideia para depois):** lembrete por e-mail/WhatsApp antes e depois do
  vencimento, com o boleto ou PIX.

### Controladoria › Fiscal (a partir do sistema atual: ~64 itens → 18)
- **Operações:** Escrituração (entradas + revisão do boletim de entrada + saídas + conferir notas
  próprias) · Apuração de impostos (IPI, ICMS, PIS/COFINS, exportar apuração, exclusão de
  resumos, informações adicionais E115) · Obrigações e arquivos fiscais (EFD ICMS/IPI, EFD
  Contribuições, EFD-Reinf, GIA, SINCO, DNF, ISSQN eletrônico) · Valorização dos estoques.
- **Cadastros:** Convênios de impostos e Aplicação dos convênios (vieram do Faturamento) ·
  Classificação fiscal e NCM (+ unidade e NCM Siscomex, tabela IBPT) · Alíquotas e tributações
  (alíquotas especiais e do ICMS, reduções, tributações ICMS/IPI, exclusões PIS/COFINS) ·
  Naturezas e transações de entrada (+ natureza × transação) · Impostos municipais (grupos de
  serviços e atividades, serviços, atividades, registro ISSQN) · Regras fiscais (retenção de
  tributos, regras das notas próprias, fórmulas sobre boletins) · Códigos de ajuste e
  observações · Parâmetros (inclui tabela de produtos para o DNF).
- **Consultas:** Livros fiscais (registros de entradas, saídas e inventário, apurações e
  termos) · Declarações (GI/ICMS, Sintegra, DIPJ, DFC) · Conferências fiscais (notas ×
  registros, resumo por CFOP/UF, débitos/créditos PIS/COFINS).
- **Foram para Custos:** Demonstrativo dos custos de venda · Estoque de produtos em elaboração.
- **Conferir com a contabilidade:** várias obrigações do menu atual podem não existir mais
  (Sintegra, DIPJ, GIA em alguns estados, SINCO, DNF). E a **reforma tributária (IBS/CBS)**
  precisa entrar desde o começo.

### Qualidade › Qualidade e Laboratório (a partir da "Garantia da Qualidade": 20 itens → 12)
- **Qualidade** — *Certificados:* Certificados de qualidade (veio do Faturamento).
  *Padrões:* Padrões de qualidade (proposta, análise, consenso e padrões × setores na mesma
  tela) · Lista mestra dos padrões · Arquivo inativo (controle + destruição).
  *Cadastros:* Tipos e famílias de padrões · Homologação de marcas · Parâmetros (inclui
  personalização do código do relatório). *Consultas:* Rastreabilidade de lotes (lote de
  fabricação × lotes de insumos).
- **Laboratório** (módulo Laboratório atual + parte da Garantia da Qualidade):
  *Inspeções:* Inspeção de materiais (recebimento, amostras, revalidação de AR, troca de lote
  do fornecedor) · Inspeção de produtos (produtos + amostras de acabados).
  *Ensaios:* Ensaios e amostragem (ensaios + intervalos p/ amostragem) · Ensaios por material e
  produto (material × ensaio, subgrupo × ensaio, produto × ensaio, copiar ensaios) · Métodos
  de análise · Contratipos.
  *Instrumentos:* Instrumentos de medição (cadastro + movimentação) · Aferições.
  *Consultas:* ARs e histórico de inspeção (ARs por vencimento, movimentação do AR, histórico,
  skip lote) · Rejeitados e material para testes · Inspeção de produtos (inclui
  acompanhamento por lote da onduladeira).
- **RNC** e **FSC** ficaram **para depois** (decisão do usuário).

### Controladoria › Contabilidade (a partir do sistema atual: ~52 itens → 13)
- **Operações:** Lançamentos (+ lançamentos em aberto) · **Contabilização automática** — as 10
  "Contabilização de…" (requisições, contas a receber, contas pagas, contas correntes, encontro
  de contas, movimentos de produtos, recálculos de custos e de subproduto/cola/bagaço, folha,
  ativo imobilizado) e a "Interface contábil" deixam de ser feitas à mão: cada área lança
  sozinha e aqui há um painel para acompanhar e corrigir · Períodos e exercício (abertura,
  encerramento, fechamento, reabertura, despublicar demonstrativos) · Obrigações contábeis (ECD,
  ECF, FCONT parcial, SINCO).
- **Cadastros:** Plano de contas (grupos contábeis, categorias, aglutinação, plano referencial
  ECD) · Contas de clientes, fornecedores e outros (os 7 "× Plano de contas" ficam também na
  ficha de cada um) · Históricos e lançamentos padrão · Parâmetros (inclui classificação para
  conciliação).
- **Relatórios:** Balancete (normal e referencial) · Livros contábeis (diário, razão, livro caixa,
  termos, listagem de lançamentos) · Demonstrações financeiras (balanço, DRE, DFC método direto,
  lucros/prejuízos acumulados, custo dos produtos vendidos) · Conciliação contábil (+ folha) ·
  Saldos das contas.
- Conferir com a contabilidade: FCONT e SINCO podem estar extintos.

### Controladoria › Custos (a partir do sistema atual: ~45 itens → 17)
- **Área que vai mudar bastante** (aviso do usuário): aqui entram o motor de precificação e a
  calculadora de caixa do sistema atual.
- **Reorganizado em 29/11 (usuário): Custos é a área dos PARÂMETROS** — o motor de preço, hora máquina,
  hora homem e rateios. A **calculadora de preço fica só em Vendas › Orçamentos** (saiu "Calcular preço"
  daqui) e o **Mark-up** (margens A/B/C e percentuais) **entrou nos Parâmetros do motor** › Margens.
- **Parâmetros:** Parâmetros do motor de preço (desenhado) · Custo hora das máquinas (hora máquina:
  apuração + confirmação, alimenta o motor) · Custo hora da mão de obra (hora homem: regras de rateio M.O.,
  apuração, confirmação, MLC MO, alimenta o motor) · Rateio de gastos fixos (regras C.I.F., gastos fixos não
  automatizados, MLC GF) · Centros de custo (+ aplicação, setores, altera aplicação × CC, delega domínios)
  · Mão de obra e cargos (+ cargos × mão de obra) · Parâmetros de custos. Foto 108.
- **Atualizado em 29/11 (tarde) — cada coisa no seu dono:** o motor virou **Política de preço**
  (Custos › Política de preço). Ali se **define e edita o custo de tudo** e as regras de preço; o que a coisa
  **é** fica com a área dona e aparece na Política **só para consulta** (campos travados + "Ir para lá").
  Detalhe em "Política de preço: quem cuida de cada coisa" (Telas desenhadas por dentro). Os itens "Custo
  hora das máquinas" e "Custo hora da mão de obra" foram para dentro da Política (Hora máquina, Hora homem);
  o Rateio de gastos fixos faz a apuração. "Mão de obra e cargos" vai para RH quando RH for desenhado.
- **Custo padrão:** Custo padrão (uma tela, por tipo: mão de obra, célula, máquina, serviço de
  terceiros, produto em processo, material, tipo de papel) · Pós-cálculo (alteração + pós-cálculo físico).
- **Consultas:** Demonstrativo de custos (+ por cliente, custo padrão × última compra) · Margem
  de contribuição (+ cálculo de preço por cliente) · Custos de venda e Estoque em elaboração
  (vieram do Fiscal) · Custos indiretos e consumo · Histórico de orçamentos (por
  representante, por onda, reprovados, simulações, relação).
- "Utilização da Polícia Federal" → Suprimentos › Materiais › Controle da Polícia Federal.
  Cargos também existem no RH: ao desenhar, usar um cadastro só.

### Controladoria › Ativo imobilizado (a partir do sistema atual: 29 itens → 10)
- **Bens:** Bens (implantação, confirmação de inclusão, ativação, reclassificação, apólice) ·
  Movimentação de bens (transferência interna, desmembramento, baixa total) · Construção em
  andamento.
- **Cálculos:** Depreciação e créditos (depreciação acelerada normal e incentivada, cálculo de
  depreciação/amortização/exaustão/CIAP/PIS/COFINS, desfazer cálculo).
- **Cadastros:** Grupos e classificação de bens · Leis e apólices · Parâmetros (inclui
  implantação do CIAP, PIS e COFINS).
- **Consultas:** Inventário de bens (inventário, bens do ativo, ficha do bem, aquisições,
  baixas, reclassificações) · Resumo dos cálculos (cálculos, CIAP, PIS, COFINS) · Histórico de
  movimentos.
- Ligação: as **máquinas** da Engenharia industrial são bens do ativo — ao desenhar, ligar os
  dois cadastros.

### Industrial › Engenharia industrial, Manutenção e Reporte (a partir do sistema atual)
- No sistema atual, o menu "Engenharia Industrial" é quase todo **manutenção**. Foi dividido
  (21 itens → 13), e **UO** (unidade operacional) passou a se chamar **Máquina**:
- **Engenharia industrial** — *Cadastros:* Máquinas (UO + tipos + grupos) · Motivos de
  parada · Motivos de refugo e perda · Operações e células · Roteiros de produção (os dois
  vieram da Engenharia de produto) · Parâmetros. *Capacidade:* Previsão de utilização das
  máquinas (previsão + detalhe).
- **Manutenção** — *Ordens de serviço:* Ordens de serviço (abrir, autorizar, prometer prazo,
  emitir e alocar pessoal na mesma tela) · Fila de OS a atender (inclui as pendentes).
  *Preventiva:* Programa de preventiva e lubrificação (com a agenda) · Tarefas de preventiva e
  lubrificação. *Cadastros:* Grupos de manutenção. *Consultas:* Histórico e análise de OS
  (encerradas, por máquina, por período) · Histórico dos componentes.
- **Reporte de produção** — *Apontamentos:* Ajuste de paradas e máquina ociosa. *Consultas*
  (vieram do PCP): Produção por período (relatório + volume produzido) · Paradas · Refugo
  (por OF + estratificação) · Apontamentos.

### Industrial › Pesagem e apontamentos do Reporte de produção
- **Deixados para depois** (decisão do usuário). Têm ligação com a balança e com as máquinas
  (ver "Ligação com equipamentos da fábrica").

### Industrial › Segurança (a partir do sistema atual: 15 itens → 8)
- No sistema atual cuida de **EPI e uniforme**.
- **Entregas:** Entrega de EPI e uniforme (retirada, estorno, implantação e comprovante
  assinado) · Revalidação de EPI.
- **Planejamento:** Previsão de consumo de EPI.
- **Cadastros:** EPIs por função (Funções + Função × EPI) · EPIs e uniformes por funcionário
  (Usuário × EPI/uniforme + Usuário × função) · Parâmetros.
- **Consultas:** Alertas de EPI (tempo de uso esgotado, CA vencido, retirada pendente) ·
  Consumo de EPI (curva ABC).
- Observação: funções e funcionários são dados de RH; a Segurança usa esses cadastros.
- Possíveis acréscimos (não existem hoje, a decidir): registro de acidentes/incidentes,
  inspeções de segurança, CIPA.

### Industrial › PCP (a partir do sistema atual: ~60 itens → 16)
- Tudo de uma **OF (ordem de fabricação)** fica dentro da própria OF.
- **Pedidos:** Pedidos a programar (liberar no PCP ou devolver para Vendas).
- **Ordens de fabricação:** Ordens de fabricação (gerar, alterar quantidade e chapas, recursos
  empenhados, troca de máquina, observação, histórico padrão, cancelar OF/saldo, ajustar mão
  de obra, encerrar OF da integração Aucavili) · Emissão de OF e etiquetas.
- **Programação:** Programação da onduladeira (submenus "Corrugado") · Sequenciamento da
  produção (sequenciar, alterar, cancelar).
- **Materiais:** Necessidades de materiais (explosão dos pedidos, compras para OF, sugestão de
  compra de chapas, empenhados) · Revisão de consumos (demanda independente, baixa automática).
- **Capacidade:** Horas extras e jornada · Paradas previstas (máquinas e ferramentas).
- **Cadastros:** Calendário, turnos e equipes · Regras de produção (transferência, bloqueio de
  máquina para sequenciar, lavagem de tinteiros, histórico padrão) · Corrugado · Parâmetros
  (inclui layouts do PCA e volume para carga máquina).
- **Consultas:** Painel de atividades (PCA) · Andamento das OFs · Carga máquina e utilização.
- **Foram para outras áreas:** relatórios de produção, paradas, refugo e apontamentos →
  Reporte de produção · OS de terceiros para estoque → Suprimentos › Compras (Serviços).
- **A confirmar:** "Auditor lógico operacional" (ferramenta técnica? tirar ou levar ao
  Suporte). "Meus relatórios" do PCP já é coberto pelos Meus atalhos da tela inicial.

### Industrial › Engenharia de produto (a partir do sistema atual, enxuto)
- Recebe as solicitações de amostra, clichê e desenvolvimento do Portal do representante.
  O menu atual tem 38 itens: 12 ficam aqui e 5 vão para outras áreas (o resto foi juntado).
- **Desenvolvimento:** Requisições de desenvolvimento (RD) (inclui as solicitações do Portal) ·
  Amostras.
- **Produtos:** Produtos — a **ficha técnica completa** numa tela (Produtos + Estruturas +
  Atributos extras + Extrair componentes + Alteração de subgrupo).
- **Ferramental:** Facas (com imagem e tipos de lâmina) · Clichês (fichas de impressão) ·
  Ferramental de terceiros (solicitar, acompanhar, concluir).
- **Cadastros:** Classificação de produtos (família, grupo, subgrupo, segmento de mercado,
  grupo FSC) · Corrugado (ondas, papéis e composições) · Textos padrão de advertência ·
  Parâmetros (inclui motivos e conteúdo padrão da RD).
- **Consultas:** Estrutura e onde é usado · Produtos por cliente (cliente × produto,
  relacionamentos, facas e fichas de impressão por cliente).
- **Foram para outras áreas:** Operações, Células e Roteiros de produção → Engenharia
  industrial · Estoque de segurança (previsão, alteração de consumo, parâmetros, análises) →
  Suprimentos › Materiais · Serviços de terceiros → Suprimentos › Compras.
- O usuário avisou que muita coisa daqui vai mudar; a lista pode encolher mais.
- Desenho ao passar o mouse: a caixa planificada com as linhas de corte (faca).

### Comercial › Crédito (definido, a partir do sistema atual)
- **Análises:** Análise de crédito · Liberação de pedidos pelo crédito (junta "por data de
  entrega" e "pela gerência" numa fila só) · Situação da documentação (conferir os
  documentos de todos os clientes e grupos).
- A **documentação do cliente** (contrato social, balanço etc.) fica guardada **na ficha do
  cliente**; o Crédito confere a situação de todos.
- **Consultas:** Itens reprovados pelo crédito.
- **Configurações:** Política de crédito (com o histórico de alterações dentro) · Parâmetros
  de crédito.
- O nome "pelo crédito" evita confusão com a "Liberação de pedidos" de Vendas › Pedidos.

### Comercial › Faturamento (proposta, a partir do sistema atual)
- Padrão de nomes para todas as áreas: **Eventos → Operações**, **Demonstrativos → Consultas**.
- **Cadastros:** Transações de nota fiscal · Grupos de faturamento · Mensagens padronizadas ·
  Parâmetros de faturamento. (Os convênios de impostos foram para Controladoria › Fiscal.)
- **Operações** (do antigo Eventos), em grupos:
  - **Faturamento:** Composição de faturas · Notas fiscais (especial, manual, de romaneio ou
    de devolução de cliente — escolhe o tipo na tela) · Desconto no item da nota.
  - **Embarque:** Aviso de embarque (gerar e ajustar) · Informe de material retornado ·
    Declaração de exportação.
- **Consultas:** a definir (falta o print de Demonstrativos).
- **Movidos (decidido):** Convênios de impostos e Aplicação dos convênios → Controladoria ›
  Fiscal (são regras fiscais; o Faturamento só usa) · Conferência de fretes → Expedição ·
  Certificados de qualidade → Qualidade › Qualidade (o conteúdo vem do laboratório; o
  Faturamento só pede o certificado quando a nota precisa).
- Cancelamento, estorno, inutilização de número e carta de correção **vão para NFe**.

### Comercial › NFe (proposta, a partir do sistema atual)
- Parte fiscal eletrônica das notas (o que se faz com a Receita). Junta o menu de NFe do
  sistema atual (10 itens) e os 4 que vieram do Faturamento → 7 funcionalidades.
- **Operações:**
  - **Notas:** Gerenciar notas (situação na SEFAZ, DANFE e, a partir da própria nota:
    cancelar, estornar, carta de correção) · Lotes de envio · Inutilizar número de nota
    (junta a solicitação de inutilização da NFe e a do Faturamento).
  - **Distribuição:** Distribuição das notas (envio ao cliente e transportador + histórico
    de envios) · Exportar XML.
- **Configurações** (só administrador e TI): Forma de emissão (direto na SEFAZ ou por um
  provedor externo; certificado digital) · Parâmetros de NFe (inclui os schemas de
  validação dos XMLs).
- **Preparado para provedor externo de NFe:** a emissão funciona por uma "peça de encaixe"
  — direto na SEFAZ ou por um provedor especializado (que se adapta às mudanças da
  Receita). As telas de uso (Gerenciar notas, Distribuição etc.) são as mesmas nos dois
  casos, e dá para trocar de provedor sem mexer no resto do sistema.

### Comercial › Expedição (proposta, a partir do sistema atual)
- Expedição cuida do **produto pronto, do armazém até o cliente** (inclui o armazém de produto
  acabado e o inventário dele). A matéria-prima (bobinas, chapas, insumos) fica em
  **Suprimentos › Materiais**.
- **Cadastros:** Armazéns e localizações (Armazém + SISLOC) · Embalagens (Embalagens +
  Embalagens móveis + Produto × Embalagem) · Etiquetas e volumes · Transporte de cargas ·
  Parâmetros de expedição.
- **Operações:**
  - **Estoque:** Movimentar estoque não embalado · Embalar produto · Manutenção de volumes ·
    Transformação de produtos · Transferir de localização · Reparo e reprocessamento.
  - **Entregas:** Planejar entregas · Confirmar previsão de embarque (veio de Vendas) ·
    Embarques · Conferência de fretes (veio do Faturamento).
  - **Terceiros:** Embalagens de terceiros (o antigo "Implanta movimento de embalagens de
    terceiros").
- **Inventário:** Inventário (abertura, fichas e fechamento) · Coletor e leituras (coletor +
  comprovação de leituras).
- **Consultas** (o antigo Demonstrativos + Demonstrativo de inventário): Movimentação e saldos ·
  Volumes · Embalagens de terceiros · Embarques e entregas · Inventário de produtos.
- Os submenus do sistema atual (Etiquetas e volumes, Transporte de cargas, Planejar entregas,
  Embarques, Coletor, Fichas…) serão detalhados quando desenharmos as telas.

### Comercial › Vendas (tópicos definidos até agora)
- **Orçamentos:** Orçamentos (chegam de Custos já com preço: consultar, negociar, aprovar e
  converter em pedido).
- **Cadastros** (baseado no menu do sistema atual), em grupos:
  - Prospects e clientes · Áreas de vendas · Representantes · Supervisores de vendas ·
    Metas de vendas
  - Prazos de pagamento
  - Parâmetros de vendas (inclui definir quais **atributos extras** o cliente pode ter)
- **Não terão menu próprio** (viram campos/listas de escolha **dentro do cadastro de
  prospect e cliente**): Assuntos, Grupo de empresas, Segmento econômico, Meios de
  comunicação, Tipos de bloqueio na entrega, Nosso prazo × prazo do cliente, Motivos de
  alteração de data de entrega / quantidade do pedido.
- Também ficam **dentro da ficha do prospect/cliente** (decidido): **Documentação** (contrato
  social, balanço etc., usada pelo Crédito), **Histórico do cliente**,
  **Produto × endereço de entrega**, **Unidades do cliente**,
  **Alterar nome fantasia**, **Endereços de cobrança**, **Endereços de entrega** (o cliente
  pode ter vários) e os valores dos **Atributos extras** (aba "Informações extras"). Ideia: tudo que é de um cliente específico fica na ficha dele.
- Listas de tópicos com mais de 8 itens abrem em **duas colunas**, para caber na tela.
- **Operações** (no sistema atual se chama "Eventos": são ações que a gente executa),
  com os itens separados por títulos de grupo dentro do menu:
  - **Preços:** Negociação de preço · Tabela de preços · Preço por intervalo de m²
  - **Programas do cliente:** Importação de pedidos por EDI · Analisador de programas do cliente
  - **Bloqueios:** Bloqueio de entrega de produto · Bloqueio em item de pedido
  - Confirmar previsão de embarque (manual) **foi para Expedição › Entregas**.
  - **Não entram:** Digitação, Revisão e Cancelamento de programa, Marcar programas como
    transformados, Relacionar convênios produto × prospect.
  - **Vão para a ficha do cliente:** Histórico do cliente · Produto × endereço de entrega.
  - **Vai para o Portal do representante:** Agenda dos representantes (lá se chama "Agenda").
- **Pedidos** (baseado no menu do sistema atual): Pedidos (lançar, consultar, imprimir) ·
  **Alterar pedido** · Liberação de pedidos · Cancelar item ou entrega
  - **Alterar pedido** é uma janela só que junta as 13 alterações do sistema atual: data de
    entrega e quantidade, prazo de pagamento do item, preço, OC de uma entrega, advertência
    por entrega, comissão do item, representante, endereço de entrega, endereço de
    cobrança, destinação do item, cliente do pedido, transação do item, transportador e
    tipo de frete. A pessoa abre o pedido e muda o que precisa; **cada usuário só altera os
    campos que tiver permissão**.
  - **Não entram:** Importar pedidos via arquivo EDI (já está em Operações) e Gerar
    entrega a partir de pedido horizonte planejado.
- **Comissões** (7 itens do sistema atual viraram 4):
  - **Regras de comissão:** quanto ganha cada representante, inclusive por cliente e
    produto (junta "Definir comissão de representante", "Definir comissão do supervisor" e
    "Agente × produtos").
  - **Notas de crédito de comissão:** emitir e desfazer na mesma janela.
  - **Acerto de comissões:** fechamento do período.
  - **Relatório de comissões.**
- **Follow-up** (funcionalidade própria, será criada do zero): Follow-up · Atividades dos
  representantes (os dois tratam de acompanhamento; podem até virar uma coisa só).
- **Consultas** e **Relatórios**: o antigo "Demonstrativos" (27 itens) dividido em dois.
  - **Consultas:** Entregas (consulta de entregas + plano de entregas) · Atendimentos (SAC) ·
    Ocorrências e alterações (ocorrências dos pedidos, alterações de data de entrega e de
    embarque, ocorrências de bloqueio de entrega e de preço por intervalo de m²).
  - **Relatórios:** Análise de vendas (junta vendas por representante, por representante
    meta × real, por supervisor meta × real, por grupo de produtos, comparativo e ranking) ·
    Previsão de faturamento · Evolução de preços (por produto ou por cliente) · Produtos
    não vendidos · Indicador OTIF (On Time In Full).
  - Consulta/relação de pedidos, pedidos por cliente e pedidos faturados ficam em
    **Pedidos › Pedidos** (com filtros). Últimas compras e ocorrências do cliente vão para
    a **ficha do cliente**. Relação de entregas geradas de pedidos HP **sai**.
  - "Depois vemos se tiramos algo": a lista pode encolher.
- Outros tópicos serão acrescentados conforme forem definidos.

## Mapa completo
- O mapa de todas as áreas e funcionalidades, gerado do protótipo, fica em
  `docs/mapa-de-funcionalidades.md` (atualizar sempre que o mapa mudar).

## Próximos passos
1. **Mapa de funcionalidades (fechado por enquanto; faltam Pesagem, apontamentos, RNC, FSC,
   RH, Usuários e permissões e Relatórios gerenciais):** fechar, "no grosso", os tópicos e as
   funcionalidades de **todas** as áreas de todos os módulos, a partir dos menus do
   sistema atual (prints) e de propostas onde não houver equivalente. Decidir também em
   qual módulo entram orçamentos, engenharia de produto (amostras, clicheria, facas) e os
   cadastros gerais.
   Níveis: **Módulo › Área › Tópico › Funcionalidade**.
   Decidido: o preço dos orçamentos é calculado em Controladoria › Custos e a aprovação e
   conversão em pedido ficam em Comercial › Vendas › Orçamentos; engenharia de produto
   virou área do Industrial. Falta decidir onde ficam os cadastros gerais.
2. Desenhar o conteúdo das janelas, começando por **Prospects e clientes**
   (Comercial › Vendas › Cadastros).
3. Montar o sistema de verdade:
   - aplicação em Docker, banco PostgreSQL e configurações fora do código, para poder
     trocar de hospedagem sem retrabalho;
   - **escrever do zero** o motor de precificação (decisão de 30/11: nada do CRM Salute entra no produto;
     antes o plano era trazer `shared/precificacao/` do CRM Salute, que já é feito só de cálculos e foi
     conferido contra demonstrativos de custo do ERP;
   - trazer a calculadora de caixa (eslote por cilindro de cada impressora).

## Telas desenhadas por dentro

### Prospects e clientes (Comercial › Vendas › Cadastros) — primeira versão para aprovar
- Feita **do nosso jeito** (o diferencial está nesses detalhes). O sistema atual serviu só de
  referência de campos: `docs/referencias/cadastro-prospect-cliente.md`.
- **Lista** com busca (nome, CNPJ, cidade), filtros (todos, clientes, prospects, inativos) e
  botão **＋ Novo prospect**.
- **Novo prospect começa pelo CNPJ** (aprovado): consulta a base pública da Receita e preenche
  razão social, fantasia, endereço, situação cadastral (alerta se não estiver ativa), natureza
  jurídica, porte, data de abertura, CNAE (sugere o segmento) e telefone/e-mail quando houver.
  Inscrição estadual vem do SINTEGRA (alguns estados só por serviço pago). CEP também
  preenche o endereço sozinho.
- **Cadastro em etapas:** no prospect só o essencial (CNPJ, representante, área, contato,
  interesse); fiscal, financeiro, crédito, entrega e cobrança só quando **virar cliente**.
- Reconsulta periódica da Receita: **não por enquanto** (decisão do usuário).
- **Prospect e cliente na mesma ficha:** botão **Virar cliente** — nada é recadastrado; aparecem
  as seções de fiscal, financeiro e crédito.
- **Abre num resumo**, não num formulário: faturamento 12 meses, margem, pedidos em aberto,
  atraso, crédito usado × limite, últimos pedidos e histórico. Para prospect: interesse e
  últimos contatos.
- **Seções** na lateral (no lugar das 14 abas do sistema atual): Resumo · Dados da empresa ·
  Endereços e unidades · Contatos · Comercial · Entrega e logística · Fiscal e nota ·
  Financeiro e crédito · Avisos · Informações extras · Histórico · Integrações (só TI).
- **Ver primeiro, editar depois:** os campos aparecem como texto; o botão **Editar** libera e
  mostra **Salvar / Cancelar**.
- **Avisos por setor** (no sistema atual, "Advertências") **aparecem sozinhos** na tela de cada setor quando trabalhar com
  o cliente (a de Vendas já aparece no topo da ficha).
- **Contatos** marcados para receber automaticamente cobrança, NF-e, certificado e EDI.
- **Configurações técnicas** (EDI, e-mail do certificado) ficam na seção **Integrações**, só
  para administrador e TI.
- Fotos: `docs/fotos/34-clientes-lista.png` a `37-prospect.png`.
- Ajuste pendente: no celular, a barra de cima cobre o cabeçalho da ficha ao rolar.

**Lista com quadro de filtros (usuário, 29/11):** em cima da lista, um quadro compacto:
- Sempre à vista: **busca** (nome, CNPJ, cidade ou contato) · **Representante** (Todos, um específico ou
  "Sem representante") · **Tipo** (Todos / Clientes / Prospects) · **Situação** (Ativos / Inativos / Todos),
  cada botão já mostrando quantos tem.
- **Mais filtros**: Supervisor · Área de vendas · UF · Cidade (só as da UF escolhida) · Segmento · **Última
  compra** (nos últimos 30/90 dias, sem comprar há mais de 90/180 dias, nunca comprou) · **Crédito** (com
  atraso, bloqueado, limite 90%+ usado) · **Ordenar por** (nome, última compra, mais tempo sem comprar,
  faturamento 12 meses, cidade).
- Filtros ativos viram **etiquetas** que se tiram com um clique; **Limpar filtros**; **Exportar lista**.
- Lista em **tabela**: cliente (razão e CNPJ), cidade, representante, segmento, última compra (com aviso de
  dias quando passa de 90), faturamento 12 meses, situação (+ "atraso" / "bloqueado"). Ao abrir a ficha e
  voltar, os filtros continuam. **Representante logado só enxerga a carteira dele** (servidor). Foto 111.
- **A lista começa vazia** (usuário, 29/11): escolhe os filtros e clica em **Filtrar** (ou digita na busca).
  **Limpar filtros** volta à tela vazia. Clicar num cliente abre a **ficha**. Foto 112.
- **Impressão com permissão** (usuário, 29/11): **Imprimir lista** (a lista filtrada, com os filtros
  escritos no topo) e **Imprimir ficha** = **ficha cadastral** (dados da empresa, endereço, comercial, contatos e avisos; **sem**
  limite de crédito, última compra nem faturamento — decisão do usuário, não compete a esse relatório),
  em A4 horizontal branca. Quem não tem a permissão vê o botão com cadeado, travado. As permissões
  (`imprimir lista de clientes`, `imprimir ficha do cliente`; Exportar segue a da lista) são dadas em
  **Suporte › Usuários e permissões**, conferidas no servidor, e cada impressão fica registrada (quem,
  quando, o quê). Fotos 113–114.

### Pedidos (Comercial › Vendas › Pedidos › Pedidos) — primeira versão para aprovar
- **Lista** compacta em tabela (pedido, cliente, OC, emissão, entrega, valor, etapa), busca por
  número/OC/cliente e filtros: Em aberto · No crédito · Em produção · Faturados · Todos.
- **Pedido aberto** mostra a **linha de etapas**: Lançado → Crédito → PCP → Produção → Expedição →
  Faturado → Entregue (etapa atual em destaque; vermelho quando bloqueado), o aviso do cliente,
  cliente e entrega, itens (produto, medidas, onda, **quantidade em unidades**, **peso** em kg/t,
  **preço unitário**, total e **entregas**), totais (quantidade, peso, mercadorias, IPI, total) e o **andamento** (quem fez o quê e quando). Ações: Imprimir ·
  Enviar ao cliente · Alterar (abre "Alterar pedido").
- **Novo pedido** (pela lista ou pelo botão "Novo pedido" da ficha do cliente): escolhe o
  cliente e o sistema **preenche** local de entrega, cobrança, prazo, frete e transportador do
  cadastro; mostra os **produtos que o cliente já compra** com o **último preço**; um clique
  inclui o item; totais recalculam na hora; **cada item pode ter várias entregas** (data +
  quantidade; "+ entrega"), e o sistema avisa "faltam/sobram" e não grava se a soma das
  entregas não bater com a quantidade do item; **confere o crédito** enquanto digita e, se passar
  do limite livre, o pedido vai para aprovação do Crédito ao gravar.
- **Preço por faixa de quantidade** (como a empresa trabalha): cada produto tem preço unitário
  por faixa (ex.: 1.000+, 2.000+, 5.000+, 10.000+). Ao digitar a quantidade, o preço unitário
  segue a faixa sozinho ("faixa 5.000+"); se a pessoa digitar outro preço, vira **"negociado"**
  e para de seguir a faixa. As faixas aparecem nos produtos sugeridos.
- **De onde vêm as faixas (confirmado):** do cálculo de **Custos** (motor de precificação) quando
  o orçamento é aprovado; ficam valendo para aquele **cliente + produto** até um novo orçamento.
- **Cobra-se por unidade**, mas cada item mostra o **R$/kg** (parâmetro de mercado) e o rodapé
  mostra o **R$/kg médio** do pedido.
- **Chapas** também podem ser vendidas por kg (marcadas "chapa · un ou kg"); a precificação é
  sempre conjunta (unidade e kg).
- Fotos: `docs/fotos/39-pedidos-lista.png` a `42-pedido-bloqueado.png`.

### Comissões (Comercial › Vendas › Comissões) — primeira versão para aprovar
- **Regras de comissão:** tabela com quem recebe, vale para (todos / cliente / produto / grupo),
  %, base (valor sem IPI, total da nota ou margem), quando paga (no recebimento ou
  no faturamento) e vigência. Exceções marcadas. **Supervisão não ganha comissão** (decidido).
  A regra mais
  específica vale primeiro: produto › cliente › padrão do representante.
- **Acerto de comissões:** por período, uma linha por representante (faturado, recebido,
  comissão, ajustes, a pagar, situação Aberto → Conferido → Nota gerada → Pago), com detalhe por
  nota/título e ajuste manual. "Fechar período" só depois de conferir todos; gera as notas de
  crédito e manda para Contas a pagar.
- **Notas de crédito:** lista com PDF e **Desfazer** (exige motivo, fica no histórico).
- **Como a empresa paga hoje (decidido):** comissão **no faturamento** — o que é faturado no mês
  é pago no **dia 15 do mês seguinte** (vencimento em Contas a pagar). **No futuro** passará a
  ser **no recebimento** (só o que o cliente pagou): o sistema já tem essa opção em "Quando paga";
  basta trocar nas regras.
- **Relatório:** comissão por representante nos últimos meses, total e mini-gráfico de tendência;
  exportar planilha.

### Portal do representante — primeira versão para aprovar
- O representante vê **só o que é dele** (carteira, pedidos, comissões) e **nunca custo ou
  margem**, só preço. Não lança pedido nem cadastra cliente: faz **solicitações**.
- **Solicitar orçamento:** **mesmo layout da "Solicitação de Orçamento" do CRM Salute** (ficha
  RG 23 / Rev. 06), com as **cores do nosso ERP** (decisão do usuário). Ficha em grade:
  cabeçalho (empresa · título · documento, data, **peso total**); Tipo (Cliente/Prospect) com
  "Buscar informações de cliente"; Rep. resp.; CNPJ, cliente, endereço, nº, CEP, bairro, cidade,
  UF, tel. 1 e 2, comprador(a), e-mail do comprador, concorrente, e-mail do rep., segmento, local
  de entrega ("Usar end. do cliente" ou digitado) com distância, obs., prazo de pagamento.
  **Informações do item** (Paletizado / A granel): por item — buscar produto, item, referência,
  qtde, C, L, A, código de qualidade, fechamento (COLA/GRAMPO/S/F), cores, tipo de caixa
  (MN/CV/CH/O), conjunto (componentes: caixa, colmeia, divisória, tabuleiro, separador, calço,
  cantoneira, cinta), **área bruta, peso unitário, peso total e qtde mínima calculados** e preço
  do concorrente; obs. por item; Adicionar item (até 25) e Clonar; anexos; legenda no rodapé.
  Ajustes do usuário: **documento e data em branco** (preenchidos quando a solicitação é
  enviada); **Rep. resp. = nome do usuário logado**, fixo; Tipo sem frase explicativa; **prazo de
  pagamento é campo de digitar com busca**; **CEP busca o endereço sozinho** (rua, bairro,
  cidade, UF) — no sistema de verdade a consulta passa pelo servidor (ViaCEP / BrasilAPI).
  **Novo layout aprovado (28/11/2026): "Ideia A · ficha única em blocos"** — substitui a grade do
  CRM Salute. Três quadros no topo (**1 Cliente** · **2 Contato** · **3 Entrega e condições**) e cada
  item num **cartão** dividido pelas partes da caixa: medidas e quantidade · papelão · impressão ·
  ferramentas · também cotar · preços de referência · obs.; à direita o **desenho da caixa** (pedido
  do usuário, vindo da ideia B) **proporcional às medidas digitadas**, que muda na hora: maleta
  fechada com a linha das abas, corte e vinco como bandeja aberta, chapa como placa, "outro"
  tracejado; embaixo os calculados (área, peso unit., peso total, qtde mín.) e o aviso de mínima.
  Tipo de embalagem e único/conjunto viraram botões. Campos **novos** (etiqueta azul): contribuinte
  de ICMS, frete CIF/FOB, consumo mensal previsto, faces impressas (1/2/4), cobertura da impressão
  (10–90% ou chapado), clichê e faca (novo / já existe / não precisa — clichê obrigatório com
  impressão, faca obrigatória em corte e vinco) e "também cotar" (1.000 a 20.000). As 3 ideias
  ficam em `prototipo/ideias-solicitacao-orcamento.html` (fotos 61–63).
  **Ajuste (28/11):** o representante **não informa a % de cobertura** (sempre colocaria pouco); ele só
  marca a impressão **Normal ou Chapado**. A **cobertura real (%)** é definida pela responsável na
  Fila de solicitações (passo Produto) — obrigatória para item impresso normal; chapado já entra
  como chapado.
  **Melhorias aprovadas:**
  - **CNPJ busca na Receita** e preenche razão social, endereço, telefone e e-mail; CNPJ novo vai
    como Prospect. Se o CNPJ já é da carteira dele, puxa o cadastro nosso.
  - **CNPJ de outra carteira:** aviso "já atendido por outro representante"; ele **não vê os dados**
    desse cliente e a solicitação vai primeiro para a **supervisão** decidir quem atende.
  - **Carteira de clientes** com busca (nome, CNPJ, cidade) e botão **"Gerar solicitação de
    orçamento"** em cada cliente, que abre a ficha já preenchida (no lugar de "repetir orçamento").
  - **Rascunho automático:** salva enquanto digita; ao voltar, "Rascunho recuperado" com opção de
    descartar. No sistema de verdade o rascunho fica no servidor, por usuário.
  - **Distância calculada sozinha** pelo endereço de entrega (marca "auto"; pode corrigir).
  - **Conferência antes de enviar:** o que falta barra (inclui altura obrigatória em caixa maleta);
    o que parece estranho só avisa (quantidade abaixo da mínima, conjunto sem componentes, prospect
    sem CNPJ, distância não calculada) com "Corrigir" ou "Enviar assim mesmo".
  - **Preço-alvo** por item (quanto o cliente quer pagar), ao lado do preço do concorrente.
  - **Aviso de preço pronto** no sino (e por e-mail); clicar abre a solicitação. Nela, **"Enviar PDF ao
    comprador"** com o e-mail do comprador já preenchido (PDF só com preço, nunca custo).
  - Ficaram para depois: ajuda para escolher a qualidade (virá numa funcionalidade própria), arte
    obrigatória, desenho da caixa aberta, caixas por palete, alerta de solicitação repetida.
  Mesmas regras de cálculo do CRM Salute (chapa por tipo de caixa e onda; área × gramatura da
  qualidade; qtde mín. = 500.000 / peso unit.). Campos obrigatórios conferidos ao enviar.
  Listas (segmentos, prazos, qualidades) vieram do CRM Salute. Ao enviar: protocolo SO-ano-nº
  para Custos.
- **Pedir amostra / clichê / desenvolvimento:** vai para Engenharia de produto. Clichê e amostra vão seguir o
  **layout do CRM Salute** também (aguardando os prints).
- **Minhas solicitações:** todas, com etapa (Orçamento: Enviada → Em Custos → Preço pronto →
  Aprovada → Virou pedido). Com preço pronto mostra a tabela por quantidade, **PDF para o
  cliente** e **Cliente aceitou** (avisa Vendas). Campo de conversa com quem está tratando.
- **Carteira de clientes:** só os dele; ficha resumida (compras, último pedido, crédito
  ok/atenção — sem valores de limite —, contatos, produtos que compra, últimos pedidos, avisos)
  e atalho "Solicitar orçamento" já com o cliente.
- **Acompanhar pedidos:** **agrupado por cliente** (04/12): cada cliente numa linha com nº de pedidos, quantos em
  andamento e a etapa do último; clicar abre os pedidos dele, **o mais recente em cima**, cada um com a linha de etapas;
  "Abrir todos / Recolher todos".
- **Agenda** e **Registrar visita ou contato** (vai para Vendas › Follow-up).
- **Minhas comissões** (mês, por nota, pagamento dia 15, últimos meses) e **Vendas × meta**.

### Processo de orçamento: de seis mãos para uma conferência (decidido em 28/11/2026)
**Hoje:** representante cria a solicitação → Comercial cadastra o prospect à mão → Desenvolvimento
cadastra o produto à mão → Custos precifica → Comercial gera o orçamento → representante leva ao
cliente → aprovado volta ao Comercial virar pedido (senão negociação / follow-up). Muito vai e vem e a
mesma informação digitada três vezes.

**Novo:** a solicitação do Portal é a **única digitação**. O sistema monta sozinho **pré-cadastro do
prospect** (solicitação + Receita), **cadastro do produto** (código, descrição, chapa, bobina,
**roteiro de máquinas**: escolhe a impressora de menor custo entre as que comportam a caixa e a
colagem) e o **preço por faixa de quantidade** (motor do Novo Comercial). Decisões do usuário:
- **Uma pessoa** (responsável de orçamentos) faz **as duas conferências**: produto e preço.
- **Sempre alguém confere**: nenhum orçamento sai direto, mesmo sem aviso.
- **Prospect novo = pré-cadastro**: a responsável completa o que falta (IE, contribuinte, e-mail
  de NF-e/cobrança…) e aprova; só então vira prospect em Vendas.
- **Preço-alvo não aprova desconto**: o sistema mostra se dá para chegar e **o que precisaria
  mudar** (margem B/C, quantidade, qualidade mais leve, sem impressão, à vista, combinações) para a
  responsável analisar.
- **Parâmetros por empresa, nada fixo da Salute**: máquinas (limites, velocidade, custo hora,
  equipe), papéis/qualidades, tintas, mão de obra, fatores de chapa/bobina, margens, frete, impostos.
  Outra empresa só troca os parâmetros. Motor e parâmetros no servidor; separados por empresa (RLS).
- Itens que o motor ainda não calcula (corte e vinco, bandeja, acessórios, grampo) caem como
  "sem preço automático": preço manual e tarefa automática para a Engenharia de produto.
- Faltam na solicitação, para o preço sair 100% sozinho: cobertura das cores e nº de faces,
  contribuinte de ICMS, CIF/FOB, clichê e faca novos ou existentes (a completar no formulário).

**Tela: Comercial › Vendas › Orçamentos › Central de orçamentos** (antes "Fila de solicitações" em
Custos; mudou em 28/11 — ver abaixo; primeira versão para aprovar). Lista com protocolo, representante, cliente (marca *pré-cadastro* / *outra carteira*),
itens, recebida, passo e nº de avisos. Ao abrir: 4 passos — **1 Cliente** (pré-cadastro editável,
campos que faltam destacados; ou "cliente já cadastrado" com avisos) · **2 Produto** (código e
descrição gerados, medidas, qualidade/onda/gramatura, chapa, bobina e quebra, peso, roteiro com a
impressora escolhida e a tabela "cabe? por quê? custo da rota"; pode trocar a máquina) · **3 Preço**
(custo e preço unitário, R$/kg e total por faixa 1.000/2.000/5.000/10.000 + a pedida; margem A/B/C;
composição do custo; preço do concorrente; análise do preço-alvo) · **4 Enviar** (resumo; "Aprovar e
enviar orçamento" gera o nº do orçamento (O-nº, ex.: O-912), avisa o representante no sino e por e-mail e cria o follow-up).
"Devolver com pergunta" em qualquer passo. O representante só vê as solicitações dele.

**Tela: Controladoria › Custos › Orçamentos › Parâmetros do motor de preço** (primeira versão; base
nos prints da "Sala de Controle" do Novo Comercial, do nosso jeito). Tudo que o motor usa é
**parâmetro da empresa** (outra empresa só troca os valores). Menu lateral agrupado: **Materiais**
(Papéis · Qualidades · Tintas · Colas e tinta) · **Produção** (Máquinas · Onduladeira · Mão de obra ·
Chapa e bobina · Pacote e palete) · **Comercial** (Margens A/B/C · Impostos/ICMS por UF · Frete e
financeiro · Gerais). Melhorias sobre o sistema atual: mostra **de onde vem cada valor** (papel:
última compra em Suprimentos, com botão "usar"; mão de obra: Custo hora; máquinas: Engenharia
industrial); máquina com **custo total/h = máquina + equipe** e equipe em etiquetas editáveis;
qualidades com **gramatura total calculada**; mão de obra mostra **em que máquinas é usada**;
**"Ver impacto no preço"** antes de salvar (produtos de exemplo, preço hoje × novo, %);
**salvar = nova versão** com "vale a partir de" e **motivo obrigatório**; **histórico** com quem,
quando e o que mudou (auditoria); "Desfazer". Números sem erro de casas (o sistema atual mostra
ICMS 7,000000000000001). Ao salvar, a Fila de solicitações já calcula com a nova versão.

**Decisões de 28/11 (tarde) — onde fica e quem faz:**
- A **Central de orçamentos fica no Comercial › Vendas › Orçamentos**. Com a automação, quase tudo
  que sobra é comercial (cliente, margem, preço-alvo, frete, envio, negociação, pedido); a parte
  técnica virou regra. **Uma pessoa** faz tudo.
- **Engenharia de produto só recebe as exceções**, automaticamente: faca nova / desenho de corte e
  vinco, clichê novo, amostra.
- **Custos continua na Controladoria**: custo padrão, custo hora, rateios, pós-cálculo e os
  **Parâmetros do motor** (define os números; a Central só usa).
- **Tinta sem passo técnico: % padrão por regra** (parâmetro da empresa, em Parâmetros do motor ›
  Colas e tinta): caixa com C até **1.000 mm** → **30%**; acima → **40%**; **chapado → 95%**
  (padrão inicial definido pelo usuário; depois o sistema aprende o limite com os orçamentos — ver abaixo). A Central vê "padrão (caixa até 1000 mm)" e
  **pode alterar** item a item. Máquina: o sistema escolhe pelas regras de cada máquina; pode alterar.
- **Central de orçamentos em TELA ÚNICA (28/11, pedido do usuário):** sem passos. A solicitação aparece no
  mesmo layout e a conferência fica **dentro dela**: abaixo dos dados do cliente, o **pré-cadastro**
  (só o que falta: inscrição estadual, contribuinte, e-mail de NF-e/cobrança) ou "cliente já cadastrado";
  **embaixo de cada item, uma faixa de conferência** com código do produto, chapa/bobina, **máquina**
  (sistema escolhe, pode trocar), **tinta** (padrão, pode trocar), **margem**, tabela de **preço por
  quantidade** (preço, R$/kg, custo), concorrente, **preço-alvo** (o que faz chegar) e avisos, e
  "Item conferido". Item sem preço automático (corte e vinco): preço manual. No rodapé fixo: o que falta e
  **Aprovar e enviar orçamento**.
- **Itens da solicitação compactos (28/11):** cada item em 3 linhas de campos (C · L · A · quantidade ·
  qualidade com onda · fechamento · cores / faces · impressão · clichê · faca · concorrente · alvo /
  também cotar · obs.) e desenho menor à direita com os calculados.
- **Ajustes da Central (28/11, noite):**
  - Item da solicitação em **2 linhas** (obs. e "também cotar" subiram para o espaço livre) e desenho com
    os calculados **lado a lado** à direita.
  - **Item conferido recolhe**: fica só o cabeçalho + uma linha de resumo (qtde, preço, máquina, tinta,
    markup) com **Expandir/Recolher**.
  - **Markup editável por item**: escolhe a base (A/B/C) e pode alterar **administrativa, indireta,
    comissão e lucro**; **impostos não** (fixos, vêm dos Parâmetros). Item ajustado fica marcado
    ("ajustado · fica no histórico") com "Voltar ao A". No sistema de verdade: permissão de quem pode
    ajustar e registro de quem alterou.
  - **Faixas do orçamento**: a quantidade pedida + as que o representante marcou em "também cotar"
    (**opcional**); se ele não marcou nenhuma, usa as faixas padrão dos Parâmetros (1.000/2.000/5.000/10.000).
- **Mais ajustes (28/11):** observação do item menor; **desenho da caixa em 3D** (arrasta para girar e ver
  de cima/de lado; duplo clique volta; maleta fechada com a linha das abas, corte e vinco como bandeja
  aberta, chapa como placa); botões **"▾ Mostrar item" / "▴ Ocultar item"** no item conferido; botão
  **"⤢ Ver item"** em todo item (formulário, Central e consulta): abre o item na tela inteira, com desenho
  grande e vistas (3D, Frente, Lado, De cima); fecha no "✕ Fechar" ou Esc. No "Ver item" campos, letras,
  botões e a conferência ficam **maiores** (aproveita o espaço da tela). Grade organizada em 6 colunas (medidas e
  quantidade · qualidade / fechamento · cores · obs. / faces · impressão · clichê · faca / concorrente ·
  alvo · também cotar). **Números centralizados** nos campos.
- **Quantidade editável na Central:** "Qtde a orçar" na conferência de cada item (quando o representante
  pede uma quantidade que não atendemos); fica marcado "rep. pediu X" e o preço/faixas recalculam.
- **Mesmo layout em todas as etapas (pedido do usuário):** a solicitação enviada aparece **no mesmo layout
  da Solicitação de orçamento (Ideia A), só leitura**, com o desenho da caixa: na Central de orçamentos é
  o passo **0 · Solicitação** (abre por ele, botão "Começar a conferência"); no Portal, em Minhas
  solicitações › "Solicitação enviada". Padrão para consulta; vale também para as próximas etapas e para
  as solicitações de clichê/amostra quando forem desenhadas.
- **Limite da tinta aprende sozinho (decisão do usuário):** cada orçamento aprovado na Central guarda o
  C da caixa e a % final. **Uma vez por mês (dia 1)** o sistema lê o mês anterior: média de C das caixas
  que ficaram com 30% e das que ficaram com 40% → novo limite no meio das duas. Só ajusta com o
  **mínimo de casos de cada lado** (20, configurável); chapado fica de fora. **Ajusta sozinho** e
  registra no histórico dos Parâmetros (versão feita por "Sistema (ajuste mensal)"); pode desligar.
- **Faces impressas (2 ou 4):** 2 faces = os dois lados do comprimento → área impressa **2 × C × A**;
  4 faces = também as larguras → **2 × (C + L) × A**. (O motor atual do CRM Salute usa C × A × faces,
  que em 4 faces conta as larguras como se fossem comprimentos.) **Confirmado pelo usuário (28/11):**
  área das faces = máximo possível; a **% de cobertura** diz quanto dela recebe tinta (normal ≈ 30–40%,
  chapado ≈ 95%).
  Opção "1 face" retirada. Pendente: o limite dos 30%/40% usa o C interno (hoje) ou a chapa aberta?
- **Corte e vinco (a construir):** preço **em cima da área** da caixa informada pelo cliente; na
  solicitação entram a área (ou medidas da chapa aberta) e o desenho/faca; no motor, custo do
  papelão por m² × área + máquina de corte e vinco + faca diluída. Aguardando: área em m² ou
  medidas da chapa? Quantas máquinas de corte e vinco (plana/rotativa)?

### Orçamento de produtos já cadastrados e revisões (decidido e desenhado em 28/11)
- **Produtos que o cliente já compra:** na Carteira (ficha do cliente) a lista "Produtos que compra" tem
  caixinhas, último preço, última compra e quantidade de costume → **"Gerar solicitação com os
  selecionados"**: a solicitação abre com o cliente e os itens vindos do cadastro (medidas, qualidade,
  cores, clichê "já existe"…); o representante só ajusta a quantidade/condições. Também dá para escolher
  na lista do botão "Buscar produto do cliente" de cada item. Item marcado **"✓ produto cadastrado"**;
  se mexer na especificação vira **"alterado · vira produto novo"**. Na Central: **"produto cadastrado:
  confira só o preço"** e **último preço pago × novo (%)**. Pode misturar itens cadastrados e novos.
- **Revisões de orçamento em aberto:** em Minhas solicitações, o orçamento com preço tem **"Pedir
  alteração"** → abre o mesmo layout preenchido com a faixa **"Revisão N do O-…"**, **motivo
  obrigatório** (cliente pediu desconto · mudou medida/especificação · mudou quantidade · mudou prazo ·
  mudou frete/entrega · concorrente ofereceu menos · incluir/retirar item · outro), contador de
  alterações e **campos alterados destacados**. A revisão vai para a Central marcada "Rev. N · motivo";
  lá aparece o painel **antes → depois** e o aviso "só condição comercial mudou" ou "o produto mudou".
  Ao aprovar: **Rev. N passa a valer e a anterior fica "substituída"** (o orçamento anterior vale até
  a revisão ser aprovada). O representante vê a linha do tempo das revisões. Os motivos alimentam um
  futuro relatório de "por que ganhamos/perdemos".

### Aceite do cliente → pedido (decidido e desenhado em 28/11)
- **Follow-up recomeça a cada revisão**: ao aprovar uma revisão, a cobrança de resposta volta a contar
  (aparece "recomeçou na Rev. N"); aceite fecha como **ganho**, recusa como **perdido**.
- **"Cliente aceitou" não aprova num clique** (decisão do usuário): o representante **digita o nº do
  orçamento** (tem que conferir com o vigente), marca **"verificado" em cada item** escolhendo a
  quantidade/faixa aceita e **anexa a confirmação do cliente** (e-mail, OC, print do WhatsApp, PDF…) —
  **obrigatória: a palavra do representante sozinha nunca basta**. Nº da OC opcional. **Recado de voz
  opcional** (🎙 gravar pelo microfone) para a equipe interna. Pode **desfazer** enquanto não virou pedido.
- **"Cliente recusou"**: motivo obrigatório (preço, prazo de entrega, prazo de pagamento, concorrente,
  desistiu, qualidade, outro) + observação → relatório de ganhos e perdas.
- **Vendas › Pedidos › Orçamentos aprovados** (novo): lista dos aceitos esperando virar pedido, com a
  confirmação do cliente (📎/🎙) e **alertas** (prospect sem cadastro de cliente, crédito/atraso,
  clichê ou faca novos). Abrir → tudo preenchido do orçamento (cliente, OC, entrega, prazo, frete,
  itens, quantidade e preço aceitos); ajusta só a data de entrega → **"Gerar pedido"**: entra em
  Vendas › Pedidos (segue para o Crédito), o produto novo entra no cadastro do cliente, o
  representante vê "Virou pedido N". Quem converte é sempre alguém de Vendas.
- **Aprovação parcial por item (pedido do usuário):** no aceite, cada item é marcado **✓ Aprovado** (com a
  quantidade aceita) ou **✗ Reprovado** (motivo opcional) — ex.: cliente pediu 10 itens e aprovou 3.
  Obrigatório decidir todos; pelo menos um aprovado (se nenhum, é "Cliente recusou"). Em **Orçamentos
  aprovados**, Vendas vê cada item como "✓ Aprovado → pedido" ou "✗ Reprovado pelo cliente · não entra
  no pedido", a confirmação do cliente no topo e "X de Y itens aprovados"; marca **"Informações
  verificadas"** e clica **"Gerar pedido com os itens aprovados"**: o pedido nasce **só com os aprovados**.
- **Mesmo layout do começo ao fim (pedido do usuário):** o orçamento com preço (Minhas solicitações), o
  aceite e a conversão em pedido (Orçamentos aprovados) usam **a mesma ficha da solicitação**; muda só a
  faixa de cada etapa: Central → "Conferência"; representante → "Orçamento" (revisões, follow-up) e
  "Preço" por item (faixas; no aceite: quantidade aceita + Verificado); Vendas → "Confirmação do
  cliente" e "Pedido" por item (quantidade × preço, 1ª entrega). Ações sempre na barra do rodapé.
- No sistema de verdade: anexos e áudios no armazenamento separado e protegido, sem poder apagar;
  aviso de gravação/LGPD; futuramente o **link de aprovação** para o próprio cliente aprovar.

### Corte e vinco: preço pela área aberta (explicado pelo usuário, 28/11)
- Na solicitação, com tipo **Corte e vinco**, os campos viram **"C aberta"** e **"L aberta"**: o cliente
  mede a caixa **aberta** (a chapa inteira) — a medida interna pode ser outra. A altura é opcional (só
  para o desenho; sem ela o desenho mostra a chapa aberta).
- O sistema **soma 30 mm de refile** no comprimento e na largura (parâmetro "Refile do corte e vinco",
  Parâmetros do motor › Chapa e bobina) e calcula **peso e preço sobre essa área**, pela qualidade.
- **Enquadramento na bobina** (850, 900, 950… até 1.600 mm, passo 50): testa a chapa nos dois sentidos
  (gira se der menos perda) e quantas chapas cabem na largura da bobina.
- Roteiro: onduladeira › (impressora, se tiver cor) › **máquina de corte e vinco**. A máquina entrou nos
  Parâmetros com **valores de exemplo** (1.500 cx/h, acerto 45 min, limites 1.600 × 300 mm) até o
  usuário passar os reais. Tinta no corte e vinco sobre a área aberta × cobertura.
- Na Central aparece "chapa 390×490 (aberta 460×360 + 30 mm de refile, girada para enquadrar) · bobina
  1500 (3 ch., quebra 2%) · onduladeira › Corte e vinco" — o corte e vinco agora tem preço automático.

### Chapa e corte e vinco: regras e máquinas (usuário, 29/11)
- **Chapa e corte e vinco não têm altura**: só C × L (corte e vinco = caixa aberta; chapa = a chapa).
  Campo de altura some na solicitação.
- **Fechamento**: corte e vinco pode ter cola, grampo ou sem fechamento; **chapa só sem fechamento**.
- **Chapa não tem cartonagem**: só onduladeira — sem impressão, faces, clichê ou faca.
- **Chapa impressa (caso atípico)**: botão **"Chapa impressa? Não/Sim"** no item. Com "Sim", aparecem cores,
  impressão (normal/chapado) e clichê, e a chapa passa pela impressora (sistema escolhe a mais barata que
  comporta); tinta sobre a área da chapa. Com "Não" (padrão), só onduladeira.
- **Limite da onduladeira (chapa e corte e vinco)**: largura até **1.580 mm** e comprimento até
  **3.000 mm** (gira a chapa se couber no outro sentido); passou disso, o sistema avisa que não dá.
- **Corte e vinco é feito nas impressoras que aceitam faca** (parâmetro por máquina):
  **Impressora 2** e **Impressora 3** até **2.150 × 1.150 mm** (com ou sem impressão); **Impressora 4** até
  **2.800 × 1.400 mm**, **só sem impressão**; **Impressora 1 não aceita faca**. O sistema escolhe a mais
  barata entre as que comportam. Outras máquinas de corte e vinco: o usuário vai passar depois.

### Regra de crédito (decisão do usuário, 28/11)
- O **Crédito só barra o prospect** (primeiro pedido: análise de crédito obrigatória) ou o **cliente
  bloqueado manualmente** pela área de Crédito.
- **Cliente ativo não é barrado por limite**: o pedido segue **direto para o PCP**. Atraso ou limite
  aparecem só como informação discreta ("ⓘ título em atraso: o Financeiro acompanha"); o Crédito e o
  Financeiro acompanham pela própria área.
- Comercial › Crédito: "Análise de crédito" (prospects antes do 1º pedido, revisões de limite,
  bloquear/desbloquear) e "Liberação de pedidos" só com prospects e bloqueados.
- **Mudança (08/12):** todo pedido passa antes pela **Aprovação de pedidos** do Comercial interno (abaixo). Só
  depois de aprovado é que o prospect/bloqueado vai para o Crédito; o cliente ativo vai direto para o PCP.

### Crédito do prospect ANTES de o orçamento chegar ao cliente (decisão do usuário, 21/12; fotos 269–272)
**Substitui a parte "análise no aceite / só antecipado depois do aceite" da seção abaixo.**
- **Prospect sempre passa pelo Crédito**, e antes do cliente: Solicitação → Central confere o preço → **"Conferido → enviar
  ao Crédito"** → Crédito decide → só então o orçamento vai ao representante. Assim o cliente nunca recebe uma condição
  que depois cai. **Exceção:** o representante já pediu **"À vista antecipado"** (vai direto, etiqueta "sem Crédito").
- **Crédito › Aguardando análise:** mostra a condição pedida pelo representante; o Crédito escolhe a **condição liberada**
  e o **limite** (ou "só pagamento antecipado"), com motivo.
- **Liberou o que foi pedido:** o orçamento chega ao representante com "✓ Crédito liberado".
- **Liberou menos (ou só antecipado):** ao abrir o orçamento, **aviso no meio da tela com o fundo embaçado**: condição
  pedida **riscada**, a liberada embaixo, "o Crédito liberou apenas esta condição", e os botões **Continuar com a nova
  condição** (preço recalculado com o prazo novo), **Negociar com o cliente** (fica parado em Meus orçamentos, filtro
  "Negociando condição", e **entra no Follow-up no quadradinho "Condição do Crédito"** para o interno cobrar — fonte nova do
  Follow-up) e **Cancelar solicitação**. Aparece toda vez que abrir; da 2ª vez em diante pode **minimizar** (vira uma faixa).
- **A liberação vale 90 dias** dentro do limite: novos orçamentos do mesmo prospect não voltam ao Crédito (Parâmetros de
  crédito).
- **Depois do aceite o crédito já está resolvido:** Aprovação de pedidos → **"Gerar e aprovar pedido → PCP"** com a condição
  liberada, e o prospect **vira cliente sozinho** (aviso "convertido automaticamente"). Cliente bloqueado continua passando
  pelo Crédito no pedido.
- **Pesquisa automática do CNPJ (21/12, fotos 273–275):** quando o orçamento chega ao Crédito, o sistema já pesquisou o
  CNPJ e entrega a ficha "mastigada": **Receita** (situação, abertura, capital, sócios), **protestos em cartório**,
  **certidões federal/FGTS/trabalhista**, **histórico na fábrica** (grátis) e **bureau de crédito** (Serasa/Boa Vista/Quod,
  pago por consulta, **"a contratar"** — fica desligado até a fábrica ter contrato; a chave fica no cofre do servidor).
  Cada fonte tem um sinal (✓ / ⚠ / ✕), a análise ganha um **semáforo** (verde/amarelo/vermelho, também na lista como
  coluna "Pesquisa") e uma **sugestão pelas regras da fábrica** (condição + limite + porquê) que já vem preenchida na
  decisão — **quem decide é o Crédito**. Regras e fontes em **Comercial › Crédito › Configurações › Parâmetros de crédito**:
  validade da liberação (90 dias), protesto → só antecipado, empresa com menos de 12 meses → prazo máximo 28 DD e limite
  1,2 × o orçamento, sem pontos de atenção → limite 2 × o orçamento; liga/desliga cada fonte. No sistema de verdade a
  pesquisa roda no servidor (resultados guardados na análise, com data).
- Mapa dos 4 caminhos (cliente · prospect liberado · condição reduzida · à vista antecipado): `prototipo/fluxo-orcamento-pedido.html`
  (https://claude.ai/artifact/WYbkzvP1gLbeYjTXT2QLqQ).

### Prospect com cadastro automático e Crédito que vira o prospect em cliente (decisão do usuário, 21/12; fotos 265–268)
- **Cadastro automático (sem pré-cadastro à mão):** Receita pelo CNPJ (razão social, endereço, situação) + **SEFAZ
  "Consulta Cadastro"** com o certificado digital A1 da fábrica (inscrição estadual, contribuinte); se a SEFAZ do estado
  não responder, um **serviço de reserva cobrado por consulta** (só quando faltar). Na Central aparece "✓ Cadastro
  automático" com a origem de cada dado e "corrigir"; ela só mexe nas exceções (CNPJ inapto barra, IE não encontrada,
  outra carteira). **Ao enviar o orçamento, o prospect entra sozinho em Vendas › Prospects e clientes.**
  **Certificados e serviços pagos ficam por último** (decisão do usuário): o sistema fica pronto, liga quando estiver quase
  pronto; até lá a IE é exceção que a Central completa.
- **Solicitação:** campo **"E-mail p/ NF-e e cobrança"** (padrão: o do comprador); "Contribuinte ICMS" virou automático
  (SEFAZ). Esse e-mail serve para o **Faturamento disparar sozinho a nota e o boleto** (desenhar junto com o Faturamento).
- **Comercial › Crédito = uma tela só, "Aguardando análise"** ("Análise de crédito" e "Liberação de pedidos" abrem a mesma).
  A análise do prospect **começa no aceite do cliente** (em paralelo com o Comercial). Decisão: **Liberar** (prazo em dias +
  limite R$) ou **Não libero, só pagamento antecipado** (com observação). Decidiu, sai da lista ("Decididos" recolhido).
  O Crédito não espera mais nada e nada é encerrado ali.
- **Aprovação de pedidos com prospect:** "Gerar pedido → Crédito" (fica aguardando); se o Crédito já liberou, "Gerar e
  aprovar → PCP". **Crédito liberado + pedido → aprovado, vai ao PCP e o prospect vira cliente sozinho.**
- **Só antecipado:** volta ao **representante** (Portal › Acompanhar pedidos) e ao **Comercial** (bloco na Aprovação de
  pedidos), com "Cliente aceitou antecipado → PCP" (condição à vista antecipado; vira cliente) ou "Cliente não quis"
  (pedido cancelado, continua prospect).
- **Aviso pequeno "✓ convertido automaticamente em cliente · data"** na ficha (e "convertido" na lista), histórico
  "Convertido automaticamente em cliente · motivo" e toast na hora.

### Uma conferência só: aceite → pedido aprovado (decisão do usuário, 21/12; fotos 262–264)
- **"Orçamentos aprovados" e "Aprovação de pedidos" viraram uma fila só: Vendas › Pedidos › Aprovação de pedidos.**
  Nela ficam os **aceites do cliente** (etiqueta "aceite") e os **pedidos lançados à mão** (que sempre passam pela fila).
- Abrir um aceite mostra o pedido **já montado**: confirmação do cliente (OC, anexos, recado), itens aprovados com
  **quantidade, preço e 1ª entrega editáveis** (marca "corrigido"), reprovados e sem resposta só como informação,
  **Condições do pedido** (OC, local de entrega, prazo, frete) e observação com sigla.
- **"Gerar e aprovar pedido → PCP"** (ou **→ Crédito** se prospect/bloqueado), com "Informações verificadas" e a
  permissão Aprovar pedidos: num passo só cria os produtos novos, o pedido já aprovado e o histórico com as correções
  (antes → depois). O representante vê "Virou pedido N".
- **Devolver ao representante** (motivo obrigatório): o aceite sai da fila e no Portal aparece "↩ Aceite devolvido
  pela Aprovação de pedidos: motivo" (topo da ficha e "Com quem está: com você") com **Corrigir e reenviar aceite**;
  reenviado, volta para a fila.
- Fluxo novo: Solicitação → Central confere e envia → representante envia ao cliente → Follow-up → Cliente aceitou →
  **Aprovação de pedidos (gera e aprova)** → Crédito (só prospect/bloqueado) → PCP.

### Fluxo do orçamento ao PCP (decisão do usuário, 08/12)
1. **Representante** cria a Solicitação de orçamento no Portal (Minhas solicitações mostra só o que está em análise).
2. **Interno (Central de orçamentos)** confere e revisa os preços gerados e envia.
3. O orçamento pronto cai em **Portal › Solicitações › Meus orçamentos**: lista com filtros (Aguardando resposta,
   Aceitos, Recusados, Viraram pedido); em cada um: **Imprimir**, **Baixar PDF**, **Enviar por e-mail** ao comprador,
   Pedir alteração. Fotos 175–176.
   - **PDF / impressão / e-mail levam só a quantidade solicitada** (usuário, 08/12; foto 180): uma linha por item com
     quantidade, preço un. e total. As outras faixas de quantidade ficam só na tela do representante, para ele saber o
     preço se o cliente mudar a quantidade.
   - No rodapé do orçamento: **Total**, **IPI 15%** e **Total com IPI**, igual ao pedido (usuário, 08/12; foto 181).  Sem frase de observação embaixo do total (usuário pediu para tirar).
4. Cliente fechou → representante clica **Cliente aceitou**, marca os itens fechados, anexa o comprovante do cliente
   e envia → **Vendas › Pedidos › Orçamentos aprovados** → interno clica Gerar pedido.
5. O pedido nasce na etapa **Aprovação** (nova 1ª etapa: Aprovação → Crédito → PCP → Produção → Expedição →
   Faturado → Entregue) e fica pendente em **Vendas › Pedidos › Aprovação de pedidos** (substitui "Liberação de
   pedidos" de Vendas). Lá o Comercial interno pode **Corrigir** (OC, local, prazo, frete, quantidade, preço,
   entregas — tudo vai para o histórico com antes → depois), **Devolver p/ correção** (motivo obrigatório) ou
   **Aprovar e liberar** → PCP (ou Crédito, se prospect/bloqueado). Avisos na lista: devolvido, prospect, bloqueado,
   título em atraso, aviso do cliente, soma das entregas. Fotos 177–179.
6. Quem aprova: permissão **"Aprovar pedidos"**, dada em Suporte › Usuários e permissões (próxima tela).
- Padrões adotados: o e-mail ao cliente é escolha do representante (botão Enviar por e-mail); o interno ainda pode
  registrar aceite pelo Follow-up quando o cliente responde direto à fábrica.

### Pedido: formato (pedido do usuário, 28/11 — 3 modelos para aprovar)
O pedido tem layout próprio (diferente do de Vendas): **dados cadastrais do cliente** (razão, CNPJ, IE,
endereço, cobrança), **local e endereço de entrega**, **comprador**, **representante**, **validade**
(**parâmetro da empresa**, hoje **3 meses**: da data de geração do pedido até 3 meses depois — em
Parâmetros do motor › Gerais), **itens com total por item**, **total dos itens**, **total da nota com
impostos** e **observações de cada etapa** (solicitação do representante, orçamento da Central, conversão
em pedido por Vendas — cada etapa ganha um campo de observação que aparece no pedido). Modelos em
`prototipo/ideias-pedido.html` (fotos 92–94): **A** documento formal (folha) · **B** tela com resumo ao
lado · **C** compacto em faixas. **Escolhido: Modelo A** (documento formal), com os ajustes do usuário:
- **Sem linha de ICMS**: o preço já tem o ICMS embutido; só **Total** e **Total com IPI** (IPI dos
  Parâmetros; **confirmado: 15%**, vale também na tela de pedidos).
- **Sem nº de revisão no pedido** (revisão é uso interno); aparece só "Orçamento O-…".
- **Validade** = data do pedido + N meses (parâmetro da empresa, Parâmetros do motor › Gerais; hoje 3).
- **Observações**: não vai a observação do representante; **um só campo de observação do orçamento**
  (Central e Vendas/compras escrevem nele), **cada linha com a sigla de quem escreveu** (ex.: CAR, MAT).
- Já no protótipo: Vendas › Pedidos (abrir um pedido) e logo após "Gerar pedido".
- **Buscar orçamento** (Vendas › Orçamentos): pelo nº (ex.: 912 ou O-912) ou cliente → mostra **todas as
  revisões**, qual está **ativa** e qual foi substituída, e a situação (em aberto, aceito, virou pedido).

### Política de preço: quem cuida de cada coisa (usuário, 29/11)
Regra: **o que a coisa é** fica com a área dona; **quanto custa** e as **regras de preço** ficam em
**Controladoria › Custos › Política de preço**, onde se edita tudo (com versão, "vale a partir de", motivo,
histórico e "Ver impacto no preço"). O motor só lê. Fotos 109–110.

| Na Política de preço | Editável aqui (custo / regra) | Só consulta aqui — dono |
|---|---|---|
| Custo dos insumos | Papéis (R$/kg), Tintas (R$/kg), Colas, fitas e filme (R$/kg e R$/m) | Item em Suprimentos › Materiais |
| Custo hora | **Hora máquina** (onduladeira, impressoras, colagem, paletizadora) e **Hora homem** (R$/h por função) | Equipe de cada máquina: Engenharia industrial · salários: RH › Folha |
| Regras de preço | Margens/mark-up A/B/C (adm., indireta, comissão, lucro), frete e financeiro, casas decimais, regras de tinta (cobertura e ajuste automático) | — |
| Qualidades, chapa e bobina | — | Industrial › Engenharia de produto › Corrugado |
| Pacote e palete | — | Engenharia de produto › Parâmetros |
| Máquinas e onduladeira (velocidade, acerto, limites, faca, equipe) | — | Industrial › Engenharia industrial › Máquinas |
| Consumo de cola e tinta (g/m²) | — | Engenharia industrial › Parâmetros |
| Impostos (ICMS por UF, PIS/COFINS, IPI) | — | Controladoria › Fiscal › Alíquotas e tributações |
| Gerais (validade, entrega, faixas) | — | Comercial › Vendas › Parâmetros de vendas (crédito: Comercial › Crédito) |

- **Suprimentos › Materiais** guarda todos os itens (do papel ao papel higiênico) por **grupo**: matéria-prima
  (papel, tinta, cola, amido), embalagem (filme, fita, palete), manutenção (peças, facas, clichês), consumo e
  limpeza; cada item tem a marca **"entra no custo do produto?"** — só esses aparecem para Custos e o motor.

### Follow-up (Comercial › Vendas › Follow-up) — primeira versão para aprovar (29/11)
Feito a partir dos prints do CRM Salute (alertas 24h/48h/72h úteis, prazo final de 7 dias úteis, "aguardando
conclusão", lista por representante, Registrar contato, Recém enviados/Concluídos, resultados) e melhorado:
- **Fila única por prioridade** (vencidos → prazo final → 72h → 48h → 24h → recém; dentro, o maior valor
  primeiro), com opção **"Por representante"** (cabeçalho com quantos, valor e quantos no prazo final).
  Urgência só no orçamento (fim do "tudo Urgente").
- **Faixas clicáveis** com quantidade e valor: **Para hoje** · Recém enviados · 24h · 48h · 72h úteis ·
  **Prazo final** (até o 7º dia útil) · **Vencidos** (decidir: aprovar ou reprovar) · **Agendados**.
- Cada linha: cliente (+ prospect), representante, nº do orçamento, itens e **pendentes**, **valor e
  peso**, enviado (dias úteis), **último contato** (quando, como, resultado, o que foi dito), **próximo
  contato** e situação.
- **Registrar contato**: como (ligação/WhatsApp/e-mail/visita), falou com, **resultado** (vai analisar,
  pediu revisão de preço, não atendeu, pediu para retornar depois, aprovou, reprovou), **próximo contato** e
  o que foi conversado. Com retorno marcado, o orçamento **sai da cobrança até a data** (Agendados); "não
  atendeu" sugere o próximo dia útil; "aprovou" abre o **Cliente aceitou**; "reprovou" pede o motivo.
- Clicar na linha abre **itens com desfecho por item** (aprovado/reprovado) e o **histórico de contatos**,
  com atalhos Abrir orçamento, WhatsApp e E-mail.
- **Resultados** no topo: convertido no mês (R$ e peso), reprovado e taxa de conversão; aba **Concluídos**
  com ganho / ganho parcial / perdido e motivo.
- Regras (24h/48h/72h e prazo final) em **Vendas › Parâmetros de vendas**. Representante vê só os dele
  (no Portal); interno vê todos. Fotos 115–117.
- **A ideia, nas palavras do usuário (29/11):** todo orçamento enviado entra no Follow-up e fica esperando
  **aprovação ou reprovação de cada item**; vai passando por 24h → 48h → 72h → prazo final → vencido para
  **alertar** que precisa de desfecho. O Follow-up serve para **ficar em cima do orçamento até ele ser fechado**.
- **Integrado ao representante:** o que o representante aprova ou reprova no Portal ("Cliente aceitou" /
  "Cliente recusou") **sai do Follow-up na hora**. Aceite **parcial**: itens aprovados vão para Vendas ›
  Pedidos › Orçamentos aprovados, reprovados fecham com motivo, e os **sem resposta continuam pendentes** no
  Follow-up (no Portal e em Orçamentos aprovados aparecem como "Sem resposta ainda · segue no Follow-up").
- **Aprovar / reprovar direto no card** (sem entrar no orçamento): marca item por item; aprovado exige a
  **confirmação do cliente anexada** (mesma regra do aceite do representante) e vai para Orçamentos aprovados;
  reprovado pede o motivo; o que não for marcado segue pendente. Quando não sobra item pendente, o orçamento
  vai para **Concluídos** (ganho / ganho parcial / perdido).
- **Observação** (antes "Registrar contato"): situação (em análise, cliente vai retornar, pediu revisão de
  preço, não atendeu, em negociação), falou com, observação e próximo contato. **Não fecha o orçamento**;
  com próximo contato marcado ele sai da cobrança até a data. Fotos 118–120.
- **Layout em camadas (usuário, 29/11: "mais limpo, coisas ocultas, clica para expandir"):**
  1. Ao abrir, só as **faixas fechadas** — Vencidos · Prazo final · 72h · 48h · 24h úteis · Recém enviados ·
     Agendados — cada uma com **quantos orçamentos, valor pendente e dias do mais antigo**, e a cor da faixa.
  2. Clica na faixa → aparecem os **orçamentos** numa linha limpa (cliente e representante, nº e itens,
     valor pendente e dias úteis, última observação, retorno marcado).
  3. Clica no orçamento → abre **itens com a situação**, **observações** e as ações (**Aprovar / reprovar
     itens**, **+ Observação**, abrir orçamento, WhatsApp, e-mail).
  - "Por representante": as faixas viram os representantes (com aviso de quantos no prazo final/vencidos).
  - Linha do topo: quantos para cobrar hoje e o valor; **Fechar tudo**. A busca abre as faixas sozinha.
  Fotos 121–123 (substituem o layout em tabela das fotos 115–117).
- **Versão atual — Follow-up como "tela inicial" própria (usuário, 29/11):**
  1. **Quadradinhos no formato dos módulos** da tela inicial: Recém enviados · 24h · 48h · 72h úteis em aberto ·
     Prazo final · Vencidos · Agendados · **Concluídos** · **Relatórios**. Cada um com ícone e cor, quantidade
     (selo), valor pendente e o mais antigo. Linha de resumo no alto (para cobrar hoje, pendente, convertido,
     reprovado, conversão). Busca e filtro de representante valem em todas as telas.
  2. Entra no quadradinho → **lista completa da faixa separada por representante** (abre/fecha): cliente,
     nº e itens, **enviado em (data e hora)**, **tempo em aberto** ("6 dias úteis e 5 h"), valor pendente e
     peso, última observação, retorno.
  3. Clica no orçamento → abre **no mesmo layout do orçamento original** (cliente, contato, entrega, itens com
     desenho da caixa), com a faixa **Follow-up** no alto (enviado, em aberto, situação, representante,
     pendentes, retorno), as observações, e em cada item o preço e a situação (pendente / aprovado /
     reprovado). Botões **Aprovar / reprovar itens**, **+ Observação**, WhatsApp, E-mail.
  4. **‹ Voltar** sempre no alto (orçamento → faixa → quadradinhos).
  5. **Relatórios**: totais (pendentes, valor, prazo final/vencidos, convertido, reprovado, conversão) ·
     **por situação** (cada quadradinho, com % do valor) · **por representante** (pendentes, valor, prazo
     final/vencidos, convertido, reprovado, conversão) · motivos de perda · **Imprimir** (A4 branca).
  - **Ajuste (usuário, 29/11):** botões **✓ Aprovar / ✗ Reprovar ao lado de cada item pendente**, sempre
    visíveis (reprovar abre o motivo ali mesmo). Ao marcar, aparece no alto uma barra fina: "N para aprovar ·
    N para reprovar" + confirmação do cliente (obrigatória se tiver aprovado) + OC + **Confirmar**/Desmarcar.
    **Dados gerais recolhidos** numa linha (razão, CNPJ, cidade, comprador, e-mail, prazo, frete) com "ver
    dados completos"; os **itens ficam em evidência**.
  Fotos 124–128.

### Solicitação: clonar item (usuário, 30/11)
- **Adicionar item** = linha em branco. **Clonar item** = cópia de um item já preenchido: com um item só, copia direto;
  com mais de um, abre a lista **"Qual item você quer clonar?"** (referência, medidas, qualidade, conjunto) e copia o
  escolhido para o fim da lista. Foto 146.

### Conjuntos e acessórios (decisão do usuário, 30/11)
- **Conjunto** = venda de vários componentes; a **caixa é sempre o principal** (exceto venda só de acessório).
  Acessórios: **Separador** (placa lisa em pé, divide na lateral) · **Tabuleiro** (placa lisa deitada, separa camadas)
  · **Calço vincado** (com vincos que dão forma; precisa de faca) · **Colmeia** (divisão 1 + divisão 2 encaixadas,
  formando casas; definida por "linhas × colunas" e altura; vai **desmontada ou montada**). Pode ter várias camadas
  (ex.: 2 colmeias + 1 tabuleiro numa caixa alta).
- **Códigos de 3 letras, cada um com sua numeração:** **SEP** separador · **TAB** tabuleiro · **CAL** calço vincado ·
  **DIV** divisória da colmeia · **KIT** conjunto (ex.: SEP-00009, KIT-00004). Caixa continua CX, corte e vinco CV,
  chapa CH. O KIT guarda a lista de componentes e quantidades por conjunto.
- **Preço:** cada componente é calculado **individualmente** (medidas e qualidade próprias; separador/tabuleiro como
  chapa, calço e divisórias como corte e vinco) e o **preço do conjunto = soma**. **Peso do conjunto = soma dos pesos.**
- **Colmeia (ajuste de 30/11):** ao escolher Colmeia aparecem duas linhas fixas, **Divisória 1** e **Divisória 2**, cada uma
  com **peças (por colmeia), comprimento, largura e cortes** (os encaixes onde uma divisória se conecta na outra).
  O sistema calcula as **casas** = (peças da div. 1 + 1) × (peças da div. 2 + 1) e avisa se os cortes de uma não batem
  com as peças da outra. Cada divisória é calculada como corte e vinco (precisa de faca). Foto 145.
- **Montagem da colmeia** = processo cobrado **por casa montada** (decisão de 30/11: colmeia com mais casas demora mais):
  velocidade padrão em **casas/h** (6.000 de exemplo → 6 casas = 1.000 colmeias/h; 24 casas = 250/h), acerto e equipe
  (**4 auxiliares**, normalmente manual).
- **O cliente vê só o preço total do conjunto** (orçamento e pedido impressos): descrição "CONJUNTO: CX … + 2 COLMEIAS 3×4
  MONTADAS + 1 TABULEIRO"; a abertura por componente é interna (Central). Foto 144. Custo em Política de preço › Hora máquina; velocidade em
  Política › Regras de preço › **Conjuntos**.
- **Venda de componente avulso** é **política da empresa** (liga/desliga na implantação, em Política › Conjuntos):
  desligado, separador, tabuleiro, calço e divisória **só saem dentro de conjunto** (cadeado no novo pedido, na
  carteira do representante e na ficha do produto).
- **Qualidade dos acessórios:** costuma ser a mesma da caixa (vem preenchida igual), mas o cliente pode pedir menor —
  cada componente tem a sua.
- **Onde aparece:** Solicitação (Único/Conjunto → componentes com qtde/conjunto, medidas, altura e casas da colmeia,
  montada sim/não, qualidade; peso total já somado) · **Central** (abertura do conjunto: cada componente com preço,
  subtotal e peso + total) · ao gerar o pedido, o sistema cria o **KIT** e os componentes (CX, DIV, SEP, TAB, CAL)
  "em desenvolvimento", com histórico · **Produtos** (ficha do KIT com componentes; ficha do acessório com "faz parte
  dos conjuntos"). Fotos 140–143.

### Produtos: painel e numeração (Industrial › Engenharia de produto › Produtos; usuário, 30/11)
- **Numeração = tipo + número**, gerada sozinha ao criar, seguida dentro do tipo: **CX** caixa maleta · **CV** corte
  e vinco · **CH** chapa · **AC** acessório/divisória/outro (ex.: CX-01042, CV-00317, CH-00210, AC-00045). O código
  **nunca muda nem é reaproveitado** (produto inativo guarda o número). Os códigos antigos do protótipo
  (PRD-05313, CX-1042…) foram padronizados.
- **Começa vazio** (usuário, 30/11, mesmo padrão de Prospects e clientes): escolhe os filtros e clica em **Filtrar**
  (ou digita na busca); **Limpar filtros** volta ao vazio; as listas prontas da busca geral já abrem filtradas. Foto 137.
- **Imprimir lista** (usuário, 30/11): imprime exatamente o que está filtrado, com os filtros escritos no topo, em A4
  horizontal branca; só com permissão (sem ela, botão com cadeado). O Painel de controle também imprime o histórico
  filtrado. Foto 139.
- **Painel Produtos:** todos os produtos do sistema, com busca (código, descrição, cliente, medida) e filtros por
  **tipo** (com contagem), **cliente**, **situação** (ativo, em desenvolvimento, inativo) e **onda**; colunas código,
  descrição, cliente, medidas, onda·qualidade, peso, último preço, situação. Exportar.
- **Ficha do produto:** dados técnicos, cliente e ferramental (faca, clichê, de qual orçamento nasceu), preço por
  quantidade, **onde é usado** (pedidos e orçamentos) e **quem criou e quem alterou** (antes → depois). Botões
  **Liberar produto** (em desenvolvimento → ativo), Inativar/Reativar e Editar.
- **Como o produto nasce:** (1) **sozinho**, quando Vendas gera o pedido de um orçamento aprovado com item novo — já
  com o código reservado desde a Central de orçamentos, situação **"em desenvolvimento"** e histórico "criado por";
  (2) **à mão**, em "+ Novo produto" (tipo, descrição, cliente, medidas, qualidade), mostrando o próximo código.
- Na busca geral: Produtos, e listas prontas por tipo, em desenvolvimento e inativos. Fotos 135–136.

### Histórico de cada cadastro + Painel de controle (decisão do usuário, 30/11)
- **Follow-up:** o orçamento **vencido não fecha sozinho** — fica até ser tratado. Aprova e reprova **quem tiver a
  permissão** (processos internos); sem ela, aparece 🔒.
- **Não é vigiar tudo o que o usuário faz** (nada de registrar impressões ou cliques). É o **histórico de cada
  cadastro**: em cada cliente, prospect, produto, material, solicitação, orçamento, pedido, política de preço e
  permissão fica anotado **quem criou e quando** e, a cada alteração, **quem alterou, quando e o que mudou (campo,
  antes → depois)**. Não pode ser apagado nem editado.
- **Na própria ficha:** abaixo do nome, "Criado por … em … · alterado por … em …"; na seção **Histórico**, a tabela
  "Quem criou e quem alterou" com campo, antes e depois. (Feito na ficha de Prospects e clientes; vale para todas as
  fichas novas.)
- **Suporte › Usuários e permissões › Painel de controle:** busca por cadastro (cliente, produto, material, nº do
  orçamento ou pedido), filtros **tipo de cadastro**, **criou/alterou**, **quem** e **período**; clicar mostra o antes →
  depois de cada campo. Listas prontas na busca geral: alterações de hoje, cadastros criados, histórico de clientes,
  de produtos, de materiais, minhas alterações. Fotos 133–134.
- **Regra:** toda tela nova que cria ou altera um cadastro grava o histórico (`registrar(tipo, cadastro, Criou/Alterou,
  [[campo, antes, depois]])`) e mostra o carimbo "criado por / alterado por".

### Vendas › Relatórios completos (decisões do usuário, 22/12; fotos 357–367)
Menu de Relatórios agrupado em **Vendas · Clientes · Faturamento, pedidos e comissões**. Novos (mesmo esqueleto):
- **Relatório completo do cliente** (ficha 360°: cadastro, crédito, relacionamento, faturado mês a mês, produtos que mais compra).
- **Clientes por representante** e **por supervisor** (clientes, prospects, sem compra 60 dias, último pedido, faturado).
- **Faturamento bruto e líquido**: líquido = bruto (com IPI) − IPI − ICMS − PIS/COFINS − devoluções e descontos (decisão do
  usuário); alíquotas de exemplo no protótipo.
- **Comissões (% e valor)**: base, %, valor por representante, supervisor (com a regra dele) e geral; sem a ação
  `verComissoesTodas` cada um vê só a sua. Comissões › Relatório de comissões abre este mesmo relatório.
- **Pedidos e orçamentos** (lista com valor e situação) e **Conversão de orçamentos em pedidos** (taxa em qtde e R$, dias
  até o pedido, perdidos e principal motivo).
- **Curva ABC de clientes**, **Clientes inativos e perdidos** (60/90/180 dias, com "Agendar visita" na agenda do
  representante), **Margem por pedido e cliente** (só com `verCusto`; abaixo de 15% em destaque) e **Mix de produtos**.

### Vendas › Relatórios (22/12; fotos 352–356)
Mesmo esqueleto nos 5: período (De/Até), "Agrupar por", Filtrar (começa vazio), Limpar, Imprimir; números no topo e
tabela com barra (cobre). No protótipo usam um histórico fictício de vendas jul–dez/2026; no sistema saem das notas.
- **Análise de vendas**: faturado, toneladas e pedidos por cliente, representante, supervisor, produto ou mês, % do total.
- **Previsão de faturamento**: pedidos ainda não faturados pela data de entrega, por semana, mês, cliente ou etapa; mostra
  à parte o que está atrasado e não faturado.
- **Evolução de preços**: primeiro e último preço de cada produto (ou cliente · produto) no período e a variação %.
- **Produtos não vendidos**: produtos sem nenhuma venda (em desenvolvimento ou com orçamento recusado e o motivo).
- **Indicador OTIF**: entregas no prazo e completas por cliente, representante ou mês (até a Expedição existir, pelas datas
  dos pedidos).

### SAC · Atendimento ao cliente e Ocorrências (decisões do usuário, 22/12; fotos 347–351)
- **Portal › Solicitações › Atendimento ao cliente** (representante; também "Registrar atendimento" na ficha do cliente):
  cliente (só da carteira), pedido ou orçamento do cliente, **Reclamação** (qualidade, erro na caixa/especificação,
  quantidade, atraso, avaria, nota/cobrança, devolução) ou **Pedido de alteração** (data, quantidade, local, prazo de
  pagamento, preço), o que o cliente disse e fotos. Acompanha a conversa e **encerra** depois de resolvido (ou "Não resolveu").
- **Vendas › Consultas › Atendimentos (SAC)** (interno, ação `atenderSAC`): fila por equipe do supervisor, situação e tipo,
  atrasados em destaque. No atendimento: conversa, dados do pedido (Abrir pedido / **Alterar pedido** para alterações),
  **Encaminhar** (área sugerida pelo tipo: qualidade → **Qualidade com RNC**, erro de caixa/preço → **Central de
  orçamentos**, atraso/data/quantidade → PCP, pagamento/nota → fica no **Comercial**; a área é avisada no sino e responde
  no próprio atendimento), Pedir informação, **Resolver** (solução obrigatória).
- Situações: Aberto · Em análise · Encaminhado · Aguardando representante · Resolvido · Encerrado. Prazos (Parâmetros de
  vendas): 1ª resposta 1 dia útil, solução 5 (qualidade 10), encerra sozinho 5 dias após resolvido. Atrasados também no
  **Painel do supervisor** (quadradinho "Atendimentos (SAC) atrasados"). Devolução: só registra (nota fica para o Faturamento).
- **Vendas › Consultas › Ocorrências e alterações**: junta sozinha, por cliente ou pedido, os atendimentos e o histórico
  (pedidos, crédito, cliente, orçamento). Começa vazia; Filtrar; Imprimir lista.

### Vendas › Consultas › Entregas (decisão do usuário, 22/12; foto 346)
- Entregas programadas **pelas datas dos pedidos** (até a Expedição existir): data, pedido, cliente, produto, quantidade,
  representante, etapa do pedido e situação (**Atrasada** com dias, **Esta semana**, Programada, Faturado, Entregue).
- Começa vazia; filtros de período, cliente, representante e situação; atalhos "atrasadas" e "esta semana"; Imprimir lista;
  clicar na linha abre o pedido. Com a Expedição (junto com o Industrial) ganha embarque e nota.
- **Atendimentos (SAC) e Ocorrências:** dinâmica entre representante e interno, a combinar com o usuário depois.

### Revisar orçamento em 3 modos, produto cadastrado sozinho e versões (decisões do usuário, 22/12; fotos 338–345)
- **Ficha do cliente** (Portal › Carteira e Vendas › Prospects e clientes): produtos do **grupo** (matriz e filiais),
  últimos orçamentos, últimos pedidos e **＋ Nova solicitação** já preenchida (cliente, empresa do grupo, contato, prazo).
- **Revisar…** (Meus orçamentos): escolhe o modo; abre **o mesmo layout da solicitação, travado no que não é do modo**,
  com o cartão do modo no topo e motivo obrigatório:
  - **Atualizar preço**: tudo travado; só pede à empresa para rever o preço (vencido ou não). Vai à Central como "só
    atualizar preço": o motor recalcula com os custos de hoje e a Central confere.
  - **Alterar produto**: só os itens abrem (medida, qualidade, estilo, impressão, quantidade, incluir/tirar item).
  - **Alterar condição**: só a parte de cima abre (empresa do grupo, prazo de pagamento, entrega, frete, contato).
  - Gera Rev. n com o mesmo número; a Central vê o antes → depois.
- **Produto cadastrado sozinho**: ao enviar a solicitação cada item vira produto na Engenharia, com o mesmo código que a
  Central usa, em **Em desenvolvimento** e **para avaliação**; vira **Ativo** quando o orçamento vira pedido. Item igual a
  um produto do grupo (tipo, medidas, qualidade) **não duplica**: usa o existente. Prospect: cadastra quando a Central cria
  o prospect.
- **Versões**: caixa de produto existente alterada (medida, qualidade, estilo, impressão) = **mesmo código, nova versão**
  (CX-01042 **v2**, v3…); a ficha lista as versões (o que mudou, quem, quando, origem); a v2 fica Em desenvolvimento até o
  pedido. Mudança só comercial (quantidade, preço, prazo, empresa) não cria versão.
- **Engenharia › Produtos**: filtros por tipo/estilo, cliente, **representante**, situação (Em desenvolvimento, **Para
  avaliação**, **Nova versão em desenvolvimento**), onda; botão **Avaliado**.

### Telas sem frases óbvias (decisão do usuário, 22/12; fotos 335–337)
- Saíram as frases que explicam o óbvio ("Você vê só a sua comissão", "só você vê", "aparece aqui", "dá para trocar",
  "cada gravação fica registrada", "dados fictícios"…): cerca de 52 no protótipo e 9 no sistema. Ficam avisos que mudam
  a decisão, regras em uma linha, cadeados de permissão e a orientação da tela vazia.

### Crédito: Itens reprovados e Política de crédito (decisões do usuário, 22/12; fotos 332–334)
- **Itens reprovados pelo crédito** (Crédito › Consultas): tudo o que o Crédito segurou (liberou menos, só antecipado,
  cliente bloqueado, acima do limite) com pedido → liberado, motivo, quem e **o que aconteceu depois** (aceitou, virou
  pedido, cancelou, liberado pelo Crédito/Diretoria, aguardando). Começa vazia; Filtrar, Limpar, Imprimir lista.
- **Política de crédito** (Crédito › Configurações): texto da política + regras. **Só o Administrador muda**
  (`editarPolitica`); todos os outros só consultam; cada mudança no Registro de ações.
  - **Título em atraso só avisa** (o Crédito bloqueia); opção de bloquear sozinho após N dias fica desligada.
  - **Limite revisto a cada 12 meses**: lista "para rever" com Aprovar / Manter.
  - **Aumento só sugerido**: +20% para quem paga em dia há 6 meses; o Crédito aprova com um clique.
  - **Acima do limite: o Crédito libera até 20%**; acima disso **só a Diretoria** (`liberarAcimaDiretoria`).

### Agenda do representante ligada ao Follow-up e documentos do crédito na LGPD (decisões do usuário, 22/12; fotos 311–315)
- **Portal › Agenda** (agenda e atividades): 3 abas.
  - **Agenda:** compromissos (atrasado/hoje) e próximos passos combinados; "Registrar o que foi feito" pede o que foi
    conversado e o próximo passo com data, que vira tarefa na agenda.
  - **Orçamentos em aberto:** só os que ainda esperam o cliente; em cada um, "Registrar negociação" (como, o que foi
    negociado, retornar em). Vai direto para o **Follow-up** (o Comercial vê e cobra). Quando o orçamento é concluído
    (aceite, recusa, pedido ou cancelamento) **sai desta aba** e fica em Meus orçamentos, com o quadro **"Negociação
    registrada"** guardando tudo o que foi escrito.
  - **Feitas:** histórico das atividades.
  - "Registrar visita ou contato" abre o mesmo formulário.
- **Vendas › Follow-up › Atividades dos representantes:** o interno e o supervisor veem a agenda e o que cada
  representante registrou (filtro por representante e tipo), **próximos passos atrasados** e **clientes sem visita há 60
  dias** (parâmetro).
- **Crédito › Situação da documentação (LGPD):** guarda **só o necessário** para o crédito (ex.: balanço e DRE para
  limite acima do padrão, contrato social para conferir quem assina, garantia), sempre com a **finalidade escrita**
  (obrigatória). Cartão CNPJ e certidões **não** são guardados (a pesquisa automática consulta na hora). Base legal:
  proteção do crédito e execução do contrato (LGPD art. 7º, V e X). **Só o Crédito** vê e anexa (ação `docsCredito`);
  **cada abertura fica registrada**; documento vencido **só avisa**; cada um mostra **quando será apagado**, sozinho, N
  anos depois do último pedido (Parâmetros de crédito, padrão 5; o advogado confirma o prazo).

### Vendas: Prazos de pagamento, Metas, Parâmetros, Alterar e Cancelar pedido (decisões do usuário, 22/12; fotos 304–310)
- **Prazos de pagamento** (Vendas › Cadastros): lista padrão com os mais comuns (à vista antecipado, à vista, 7 a 60 DD,
  14-28, 28-42, 30-45, 30-60, 21-28-35, 28-35-42, 28-42-56, 30-45-60, 30-60-90, 28-35-42-49-56…), cada um com parcelas,
  **prazo médio** e **custo financeiro** (automático pela Política de preço ou digitado). Cada fábrica ativa/inativa e cria
  os seus; **só o Administrador** cria e muda (ação `editarPrazos`). Todos os ativos aparecem para o representante na
  Solicitação, na Calculadora/Orçamento rápido e no Crédito. Antecipado não passa pelo Crédito.
- **Metas de vendas** (Vendas › Cadastros): estrutura com dados fictícios; mês a mês por representante, agrupado por
  equipe do supervisor, com total da equipe, ano e realizado do mês; medida em **R$ faturado ou toneladas** (Parâmetros de
  vendas); "Gerar do ano anterior + %"; lançam Administrador, Diretoria e Supervisor (só a equipe dele; ação `editarMetas`).
- **Parâmetros de vendas:** validade do **orçamento 3 meses** e do **pedido 3 meses** (editáveis); **faixas = a quantidade
  pedida + 3 maiores** (×1,5 ×2 ×3, editáveis; ex.: 5.000 → 7.500 / 10.000 / 15.000; nunca menor que a pedida; o
  "também cotar" do representante continua); **Follow-up 24h / 48h / 72h** e prazo final (editáveis).
- **Alterar pedido** (ficha do pedido › Alterar): quantidade, preço, entregas, prazo, local de entrega, frete,
  transportadora, observação. **Antes do PCP: Comercial interno** (`alterarPedido`); **no PCP ou depois: só o PCP**
  (`alterarPedidoPCP`); faturado não altera. **Preço mudou → aviso no meio da tela + motivo obrigatório.** Tudo no
  andamento do pedido e no Registro de ações; se já está no PCP, o PCP é avisado.
- **Cancelar** (ficha do pedido › Cancelar…): pedido inteiro, um item ou uma entrega, com motivo; Comercial interno
  (`cancelarPedido`) **até ser faturado**; no PCP/produção pede confirmação e **avisa o PCP** (hoje pelo sino).
- **Ideia guardada para depois (usuário, 22/12):** em cada tela/módulo, um **painel embaixo, expansível**, com busca
  inteligente em linguagem natural ("onde está o orçamento O-912", "quero alterar tal coisa") que mostra onde está e leva
  até a tela; o mesmo painel é a **caixa de avisos** do módulo (ex.: PCP recebe "pedido cancelado"). Não fazer ainda.

### Base cinza neutra e módulos sem números (decisão do usuário, 22/12; fotos 319–325)
- Base em branco e cinza neutro ("pedra"), como os sistemas de gestão; o cobre/kraft fica só nos detalhes (ícones,
  botões principais, nome da área, data, onda do papelão, borda das janelas). Tema escuro também neutro.
- Os números de aviso em cima dos módulos e das áreas saíram: os avisos importantes vão para o painel de avisos
  (ideia guardada). Ficam as etiquetas "só você" e "novo" e as contagens dentro das telas.

### Cor única, sem "coloridinho", e tema escuro cinza (decisão do usuário, 22/12; fotos 326–329)
- Todos os ícones e quadradinhos, em qualquer tela, usam o cobre da tela inicial (o Follow-up tinha uma cor por
  quadradinho). Vermelho, amarelo e verde só nas etiquetas de situação.
- Tema escuro: fundo cinza escuro, quadros, menus e linhas em preto.

### Letra firme (decisão do usuário, 22/12; fotos 316–318)
- A letra parecia "rasurada": fundo com grão de papel atrás do texto, afinamento automático e fonte fina.
- Agora: fundo liso atrás do texto, sem afinamento, fonte Inter na versão para letra pequena (tamanho óptico), texto
  comum um pouco mais encorpado (450), negrito 650 e tinta quase preta (#1a120b). Mesmas cores do papelão.

### Legibilidade no notebook e Ajuste de tela (decisão do usuário, 22/12; fotos 294–303)
Muitos representantes usam notebook (1366×768) e são mais velhos. Aprovado e aplicado no protótipo e no sistema:
- **Letra automática pela tela:** sem ninguém mexer, notebook (até 1440 px) abre na **Grande** e monitor maior na
  **Média**; acompanha o tamanho da janela. A escolha de cada pessoa fica guardada (no sistema, hoje no aparelho;
  depois no usuário).
- **Ajuste de tela** no botão **AA**: Automático (padrão), Pequena 82%, Média 90%, Grande 100%, **Extra grande 110%**,
  cada opção com "Aa" no tamanho real; Esc ou clicar fora fecha. A impressão (A4) não muda.
- **Mais contraste:** cor dos textos secundários mais escura (claro #5e4b39 / escuro #cbb79f), textos de exemplo
  dos campos sem transparência, rótulos em negrito.
- **Campos e botões mais altos:** campos 34 px, botões 32 px, botões pequenos 28 px.
- Letra grande: o menu de cima pode ocupar 2 linhas, some a palavra "Unidade" e os quadros do item da solicitação
  quebram de linha (não ficam por baixo do desenho).
- Ficaram para depois (o usuário volta ao assunto se achar necessário): representante sempre na Grande, janela inteira,
  passo a passo na solicitação, aviso no primeiro acesso (fotos 290–293).

### Check-up do fluxo solicitação → pedido (21/12; fotos 285–286)
Roteiro automático passou pelos 5 caminhos (A cliente, B prospect liberado, C condição reduzida: continuar/negociar/
cancelar, D à vista antecipado, E Orçamento rápido: verde, amarelo, cliente) e pelos casos especiais (revisão, recusa,
devolver/reenviar, aceite parcial, crédito de 90 dias, cliente bloqueado, pedido à mão, representante sem custo):
101 passos, 0 erros. Página: `prototipo/checkup-do-fluxo.html`. Corrigido: **cliente bloqueado agora aparece no
Crédito** ("cliente bloqueado", botão "Liberar este pedido", a decisão vale só para os pedidos analisados); prospect
anotado uma vez no histórico (quando nasce); nome do prospect sem "Ltda" (antes só a 1ª palavra); **numeração única
de orçamento** (Central e Orçamento rápido: maior número já usado + 1); textos antigos do Crédito. **Decidido pelo usuário (21/12, fotos 287–289):** venda direta → o orçamento vai ao Portal do
supervisor que atende e ele registra o aceite (perfil Supervisor ganhou pedir orçamento e registrar aceite);
cliente bloqueado → ao liberar aparece o aviso "Cliente bloqueado" (Desbloquear e seguir / Cancelar e manter
bloqueado, que fica na tela): só libera desbloqueado; botão "Virar cliente" só Administrador e Master (ação
`virarCliente`); **Revisar** no Orçamento rápido (na tela do emitido e em Buscar orçamento): volta à calculadora
com itens, cliente e condição, ✎ edita o item, emite Rev. n com o mesmo número (crédito refeito se o prospect
passar do limite ou mudar a condição). Também: e-mail do cliente cadastrado não puxa mais o endereço de cobrança.
Do PCP em diante ainda sem telas.

### Orçamento rápido (Vendas › Orçamentos; decisão do usuário, 21/12; fotos 278–284)
A Calculadora de preço virou **Orçamento rápido**: preço na hora (telefone, representante na rua, cliente direto) sem
esperar a Central e sem travar no Crédito. **Só interno** (ação `orcRapido`: Comercial, Supervisor, Diretoria,
Administrador); o representante não vê essa precificação e continua pela Solicitação.
- **Calcula e junta itens:** mesmo cálculo da Central; "+ Pôr na proposta" (vários itens, mesmo prazo).
- **Formaliza:** CNPJ → cliente/prospect cadastrado ou dados da Receita (vira prospect ao emitir), comprador, e-mail
  (orçamento, NF-e e cobrança). **Atendido por:** o representante do cliente; sem representante → **supervisor que
  também atende clientes (venda direta)**.
- **Emite na hora:** nasce o O-nº sem passar pela Central; PDF/Imprimir/e-mail; entra no Follow-up e segue o fluxo
  normal (aceite → Aprovação de pedidos → PCP). Assinatura do documento: quem emitiu.
- **Margem:** markup abaixo da margem C só emite com a ação `aprovarDesconto` (Supervisor, Diretoria); sem ela vira
  "Mandar à Central".
- **Crédito sem travar (prospect):** pesquisa do CNPJ na hora. **Verde e até R$ 20.000** (Parâmetros de crédito ›
  "Libera sozinho até") → liberado automaticamente (vale 90 dias). Senão o orçamento sai com **"Condição sujeita à
  aprovação de crédito"** e o Crédito analisa em paralelo (etiqueta "já enviado"); o pedido espera a decisão na
  Aprovação de pedidos. Liberou menos → aviso a quem atende (condição do Crédito).
- **Venda direta:** Parâmetros de vendas › Comissão › "Supervisor nos clientes diretos: recebe a comissão do cadastro
  dele / não recebe" (por fábrica). Lista e ficha do cliente mostram "venda direta".
- Mapa: caminho **E** em `prototipo/fluxo-orcamento-pedido.html`.

### Calculadora de preço (Vendas › Orçamentos; usuário, 29/11) — hoje parte do Orçamento rápido
- Preço **rápido, sem cadastro** e sem solicitação: alguém de Vendas digita e o preço sai na hora,
  **pelo mesmo motor da Central** (Parâmetros do motor). Não grava nada; para mandar ao cliente, faz a
  solicitação de orçamento normal.
- Campos: **tipo** (caixa maleta, corte e vinco, chapa) · **C, L, A** (A só na maleta) · **qualidade** ·
  **quantidade** · **fechamento** · **impressão sim/não**, **nº de cores** e **% de tinta** (vazio = padrão
  da empresa) · **prazo de pagamento** (inclui à vista) · **paletizado** · **contribuinte de ICMS** + **UF**
  (a alíquota vem da tabela de ICMS por UF dos Parâmetros) · **frete CIF/FOB** e distância · **markup
  desejado** (ou botões das margens A/B/C da empresa).
- Mostra: **preço unitário**, total, **R$/kg**, peso unitário e total, total com IPI, **tabela de preço por
  quantidade** (1.000 a 20.000 + a digitada) e como chegou (chapa, bobina, máquina, tinta) e avisos
  (ex.: chapa maior que a onduladeira). **Nunca mostra custo.** Foto 105.
- **Markup parte por parte** (usuário, 29/11): despesa **administrativa**, **indireta**, **financeira**,
  **comissão** e **lucro**, cada uma editável; o markup total é a soma. Botões **Margem A/B/C** preenchem
  com as margens da empresa; mexeu em qualquer parte, aparece "personalizado". A **financeira** vem do
  prazo de pagamento (1% a cada 30 dias de prazo médio, parâmetro) e se recalcula ao trocar o prazo, até a
  pessoa digitar um valor. FOB ou entrega acima de 100 km: a regra da empresa tira 3 pontos. Foto 106.

### Busca inteligente sempre atualizada (usuário, 29/11)
- A busca da tela inicial **monta o catálogo sozinha** a partir do menu de todos os módulos: **toda
  funcionalidade que entra no menu já aparece na busca** (hoje 324), com o caminho (Módulo › Área › Tópico)
  e o botão **Abrir**, que leva direto à tela. Se a tela ainda não foi desenhada, avisa "tela ainda em desenho".
- Procura pelo nome, pela descrição, pelo tópico/área/módulo e por **sinônimos** (campo "chaves" do item;
  ex.: calculadora = calcular, simular, cotação, quanto custa, markup). Foto 107.
- **Regra**: ao criar uma funcionalidade nova, dar boa descrição e sinônimos para a busca achar.
- **Também acha o que fica DENTRO das telas (29/11)** — "subtelas" (campo `subs` do item do menu), com o
  **Abrir** levando direto para lá: os quadradinhos do Follow-up (orçamentos recém enviados, 24h, 48h, 72h,
  prazo final, vencidos, agendados, concluídos, relatórios do follow-up), as partes da Política de preço
  (papéis, tintas, hora máquina, hora homem, margens, frete e financeiro, regras de tinta e as consultas) e
  **listas prontas de clientes** (sem comprar há 90+ dias, com atraso, bloqueados, prospects ativos, inativos,
  sem representante — já abrem filtradas). Hoje são 351 itens. Foto 129.
- **Regra (pedido do usuário, 29/11): sempre que fizermos algo, atualizar a busca** — item novo no menu com
  descrição e sinônimos; tela com partes internas ganha `subs` para cada parte.


### Número do orçamento curto (usuário, 29/11)
- O número do orçamento passa de "ORC-2026-0912" para **"O-912"**: a letra **O** + número seguido, com
  numeração própria (o pedido continua só o número, ex.: 4509). A letra evita confundir orçamento com
  pedido quando alguém fala "o 912".
- Na busca e no aceite do cliente basta digitar **912** (ou O-912). A revisão continua só interna
  ("O-912 · Rev. 1"); no documento impresso e no pedido aparece só "O-912". A letra O aparece na fonte
  do texto (redonda) para não ser confundida com zero. Foto 104.

### Impressão de orçamento e pedido: A4 com fundo branco (usuário, 29/11)
- **Na tela**, o pedido continua nas cores do sistema (papelão). **Ao imprimir**, orçamento e pedido
  saem em **folha A4 deitada (horizontal) com fundo branco**, texto preto/cinza, sem as cores do sistema.
- Botão **Imprimir** abre uma **prévia da folha A4** com "Imprimir" e "Fechar"; o navegador também
  deixa salvar como PDF (é o mesmo PDF que vai ao comprador).
- Onde imprimir: **Pedido** (Vendas › Pedidos › abrir pedido › Imprimir); **Orçamento** (Portal do
  representante › Minhas solicitações › Ver PDF, e Vendas › Orçamentos › Buscar orçamento › Imprimir).
- O **orçamento impresso** segue o formato do pedido (Modelo A): cliente, entrega, comprador,
  representante, prazo, itens com **preço unitário por quantidade** (a pedida em negrito), validade de
  30 dias, observações com sigla, nota "ICMS incluso, IPI 15% não incluso". Sem nº de revisão e sem custo.
  Fotos 102 (pedido) e 103 (orçamento).

### Representantes (Comercial › Vendas › Cadastros; desenhado em 01/12)
- **Lista** começa vazia: filtros Tipo (representante externo / vendedor interno), Área, Supervisor, Situação + busca
  (nome, sigla, CPF/CNPJ, empresa, cidade) → **Filtrar**; Limpar filtros; **Imprimir lista** (com permissão) do que está
  filtrado. Colunas: nome + empresa, tipo, área e estados, supervisor, nº de clientes na carteira, vendido × meta, situação.
- **Ficha:** Dados (nome, sigla, tipo, CPF ou CNPJ, razão social da empresa do representante, telefone, celular, e-mail,
  cidade-base, desde) · Comercial (área, supervisor, estados, segmentos) · **Comissão padrão %** e conta onde é paga
  (interno: folha) — só quem tem permissão vê; exceções ficam em Comissões › Regras · Acesso ao Portal (usuário) ·
  Números do mês (vendido, meta, % atingido, orçamentos em aberto, conversão) · **Carteira** (clientes e prospects) ·
  Histórico (quem criou/alterou, antes → depois). Fotos 147–150.
- **Novo representante:** campos obrigatórios nome, tipo, CPF/CNPJ, e-mail, área, supervisor; área e supervisor
  escolhidos de lista (virão dos cadastros de Áreas e Supervisores).
- **Transferir carteira:** escolhe para quem + motivo; cada cliente transferido ganha uma linha no histórico dele.
- **Inativar não apaga** e exige transferir a carteira antes (nenhum cliente fica sem representante); inativar corta
  o acesso ao Portal. Pode reativar.
- **Meta e faturado (decisão do usuário, 01/12):** meta é **opcional e decisão da empresa**, em **Vendas › Cadastros ›
  Parâmetros de vendas › Metas**: liga/desliga e escolhe se a meta é medida por **valor total faturado (R$)** ou por
  **peso faturado (t)**. O faturado (R$ e peso) é **automático**, vem das notas fiscais emitidas no mês (devolução e
  cancelamento descontam). A ficha mostra sempre faturado R$ e peso; com meta ligada, mostra também a meta na unidade
  escolhida e o % atingido; desligada, só o faturado. A meta de cada representante por mês será lançada em Metas de
  vendas (a desenhar). Mudança no parâmetro fica no histórico. Fotos 151–153.
- **Código do representante (antiga "área de vendas"; decisão do usuário, 01/12):** não há cadastro separado de áreas
  e o nome "área" **não é usado** (o usuário escolheu **"Código"**). Cada representante tem um **código** (ex.: Cód. 15 =
  Eduardo Nunes), gerado sozinho (próximo número livre), editável e sem repetir. A ficha do representante é o "documento":
  empresa, representante e dados dele. A lista é ordenada pelo código e a busca aceita "cód 15". O cliente mostra o código
  **automaticamente** a partir do representante (nada digitado duas vezes); o filtro "Código do repr." dos clientes usa isso. O antigo campo de nome
  ("SP Interior", "MG Sul") virou **Região** (opcional, para agrupar relatórios). O item "Áreas de vendas" saiu do menu;
  a busca por "área de vendas" abre Representantes. Fotos 156–157.
- **Confirmado pelo usuário (01/12):** dois tipos — **representante externo** (o mais comum; empresa própria, CNPJ,
  só comissão, paga na conta da empresa dele) e **vendedor interno** (algumas empresas têm; funcionário, CPF, **salário
  fixo pela folha/RH + percentual menor**). **Comissão padrão por tipo** é decisão de cada empresa em **Parâmetros de
  vendas › Comissão padrão por tipo** (exemplo: externo 5%, interno 2%); vem sugerida ao cadastrar e pode ser mudada em
  cada representante; mudança fica no histórico. **Um representante por cliente.** Fotos 154–155.

### Tamanho das janelas (decisão do usuário, 02/12)
- Toda funcionalidade abre numa janela com **90% da área**, centralizada (sobra uma margem em volta). **90% é o tamanho
  padrão e o maior pelo botão.** O botão do quadradinho (ou duplo clique no título) alterna entre os 90% e o **tamanho
  mínimo permitido** (520×340). Maior que 90% só se a pessoa **esticar pelo canto**. No celular continua inteira.
  Fotos 158–159.

- **Três tamanhos (07/12, foto 168):** o botão ao lado do X agora troca em ciclo **Grande (90%) → Médio (65%) → Pequeno (mínimo) → Grande**; aparece um aviso com o tamanho escolhido e a dica do botão diz qual vem depois. Esticar pela borda continua livre.
- **Grande maior (08/12, foto 174):** o tamanho Grande (e o de abertura) agora ocupa quase a tela toda, deixando só uma brecha de 14 px nas laterais e 10 px em cima e embaixo. Médio (65%) e Pequeno (mínimo) continuam iguais.
- **Médio e Pequeno maiores (08/12):** Médio passou de 65% para **78%** da área e Pequeno do tamanho mínimo para **55%**. O mínimo ao esticar pelo canto continua o mesmo.

### Tamanho da letra (pedido do usuário, 07/12)
- Telas mais compactas, parecidas com ERP de mesa: a tela inteira é reduzida (letra, campos e espaços juntos), cabendo
  mais informação sem rolar. Botão **"AA"** na barra de cima alterna **Pequena (82%, padrão) → Média (90%) → Grande
  (100%)**; cada pessoa escolhe (no sistema real, guardado no cadastro dela). Janelas continuam com 90% da área,
  arrastar e esticar acompanham o mouse. **A impressão não muda** (sempre tamanho normal). Fotos 162–163.
- **Fundo mais claro dentro dos módulos e funcionalidades** (usuário, 07/12): quando se entra num módulo, o fundo e as
  janelas ficam num creme bem claro (#fbf8f3) em vez do bege; a tela inicial continua como antes. Só no tema claro
  (o escuro não muda). Foto 164.

### Item da solicitação de orçamento organizado por lógica (pedido do usuário, 07/12)
- Os campos do item ficam em quadros numerados, na ordem em que se pensa a caixa: **1 · Medidas (mm)** (C, L, A) →
  **2 · Material e acabamento** (qualidade com onda/gramatura, fechamento, faca) → **3 · Impressão** (cores, normal/
  chapado, faces, clichê; na chapa: "Chapa impressa?") → **4 · Quantidade e preço** (quantidade, também cotar,
  concorrente R$/un., alvo R$/un.) → **Obs. do item** na linha inteira. Desenho e área/peso continuam à direita.
  Em "Ver item" (tela cheia) os mesmos quadros, maiores. Fotos 165–166.

- **Mais compacto (07/12, foto 167):** o item ocupa só **duas linhas** — em cima 1 Medidas · 2 Material e acabamento · 3 Impressão; embaixo 4 Quantidade e preço e a Obs. do item ao lado. Campos mais baixos e estreitos e desenho menor, para caber mais itens na tela. Em "Ver item" continua grande.

- **Parte do preço na Central também em quadros (07/12, foto 169):** a Conferência de cada item segue a numeração do item: **5 · Produção** (qtde a orçar, máquina, tinta; embaixo código, chapa e bobina) · **6 · Formação do preço** (markup base, administrativa, indireta, comissão, lucro; embaixo a soma, financeiro e impostos) · **7 · Preço por quantidade** (tabela) · **8 · Comparação e avisos** (último preço, concorrente, alvo, frete). "Item conferido" fica no alto, à direita. Na tela cheia, mesmos quadros em tamanho grande.
- **Mais compacto (07/12, foto 170):** a conferência ficou em **três colunas** — 5 Produção em cima do 6 Formação do preço · 7 tabela de preço por quantidade · 8 Comparação e conferência (com o botão **Item conferido** no título do quadro). A faixa separada "Conferência" saiu; campos mais baixos. Ocupa cerca de 30% menos altura.
- **Correção (07/12):** na Formação do preço, o preço agora muda **enquanto se digita** o percentual (administrativa, indireta, comissão, lucro) — antes só mudava ao sair do campo e parecia que o markup não fazia efeito. A soma do markup vai até **60%** (acima disso o preço sairia negativo); o sistema avisa e segura no limite.
- **Espaço para quem tem mais informação (07/12, foto 171):** na Central, os quadros Cliente · Contato · Entrega viram **uma linha de resumo** ("▸ Dados da solicitação": razão social, CNPJ, cidade, segmento, comprador, entrega, frete, prazo, embalagem, peso total); clique em **ver tudo** para abrir os quadros completos. Abre sozinho quando uma revisão mudou algum desses dados. Assim os itens e a conferência de preço ficam com a maior parte da tela.
- **Espaço proporcional dentro do item (07/12, foto 172):** Medidas, Material e acabamento e Quantidade e preço ficam mais largos (os campos esticam); **Impressão** e **Obs. do item** ocupam só o necessário. Vale para a Solicitação (Portal) e para a Central.
- **Informação centralizada (07/12, foto 173):** títulos, rótulos e valores ficam centralizados dentro de cada quadro (1 a 8), inclusive a tabela de preço por quantidade e a comparação.

### Suporte › Usuários e permissões (pedido do usuário, 08/12; fotos 182–187)
- **Perfis e permissões** = os **modelos** (Administrador, Comercial interno, Central de orçamentos, Representante externo,
  Vendedor interno, Supervisor de vendas, Crédito, PCP, Engenharia de produto, Só consulta). Cada perfil define:
  - **O que pode fazer:** cada ação especial com **✓ Autoriza / ✕ Não autoriza** (ex.: Aprovar pedidos, Corrigir pedido na
    aprovação, Gerar pedido, Alterar markup, Ver custo, Imprimir listas, Liberar crédito, Editar Política de preço,
    Criar usuários…), agrupadas por módulo;
  - **O que vê:** cada área de cada módulo em **Não vê / Vê (só consulta) / Edita**;
  - **Clientes que enxerga:** só a própria carteira (representante), equipe (supervisor) ou todos;
  - **2 etapas** (código no celular) opcional ou obrigatório (obrigatório para Administrador e TI).
  - Editar um perfil muda para todos que o usam (a tela mostra quem); "Copiar como novo" cria outro a partir dele.
- **Usuários:** lista com filtros (começa vazia → Filtrar; Imprimir lista). **Novo usuário**: nome, e-mail (= login),
  setor, celular, perfil, representante vinculado (código). A **senha provisória** é gerada e enviada por e-mail; no
  1º acesso a pessoa cria a dela (mín. 10 caracteres); ninguém vê a senha, nem o administrador. Bloqueia após 5 senhas erradas.
  - **Exceção por pessoa:** na ficha/novo usuário, as ações vêm do perfil e dá para autorizar ou tirar só daquela pessoa
    (fica marcada "exceção · no perfil: …"; botão Voltar ao modelo). As áreas vêm só do perfil.
  - Ficha: Editar, Redefinir senha, Desativar/Reativar (não apaga o histórico) e **Ver o sistema como** a pessoa (no
    protótipo aplica as permissões dela para testar, ex.: sem "Aprovar pedidos"; faixa embaixo "Voltar ao meu usuário").
  - Tudo vai para o histórico (tipo **Permissão**, antes → depois) e para o Painel de controle.
- **Por módulo também (usuário, 08/12; foto 188):** as permissões viraram uma árvore **Módulo › Área › Ações**. Cada módulo tem
  **Não acessa / Vê tudo / Edita tudo** (muda todas as áreas de uma vez) e cada área **Não vê / Vê / Edita**. Se o módulo ou a
  área fica sem acesso, **todas as ações de lá ficam não autorizadas automaticamente** (aparece "🔒 N ações não autorizadas
  porque a área está em Não vê"), inclusive exceções da pessoa. Ex.: tirar a Engenharia de produto → "Criar e alterar
  produto" e "Imprimir lista de produtos" ficam não autorizados. Módulo sem acesso fica recolhido numa linha.
- **Autoriza / Não autoriza em todos os níveis (usuário, 08/12; fotos 189–190):** módulo (ex.: Comercial) → submódulo (Vendas,
  Portal do representante, Crédito…) → funcionalidade, sempre com **✓ Autoriza / ✕ Não autoriza** (saiu o "Não vê / Vê / Edita").
  Não autorizou o submódulo → todas as funcionalidades dele ficam não autorizadas ("🔒 N funcionalidade(s) não autorizada(s)
  junto com o submódulo"); autorizou → abre as funcionalidades para escolher uma a uma. Vale no **perfil** e também na
  **ficha do usuário** (exceção só daquela pessoa no módulo, submódulo ou funcionalidade, marcada em amarelo).
- **Sempre atualizado sozinho (regra do usuário, 08/12; fotos 191–192):** os módulos e submódulos vêm da lista de módulos e
  **as funcionalidades vêm do próprio menu** — os mesmos dados que a busca inteligente lê. Criou um módulo, submódulo ou
  funcionalidade no menu → já aparece em Usuários e permissões (e na busca), sem trabalho extra. Cada funcionalidade é uma
  etiqueta verde (✓ autoriza) ou vermelha (✕ não autoriza), agrupada pelo tópico do menu; clicar troca. Embaixo ficam as
  **ações especiais** (botões dentro das telas, ex.: Aprovar pedidos), que são as únicas cadastradas à mão (lista ACOES).
  No "Ver o sistema como", funcionalidade não autorizada não abre ("🔒 … não tem autorização para …").
- No sistema de verdade as permissões são conferidas **no servidor** a cada leitura e gravação (não basta esconder botão).
- **Construído no sistema de verdade (20/12/2026; fotos 241–246):** Suporte › Usuários e permissões com as abas **Usuários**
  (lista começa vazia → Filtrar; ficha com dados, perfil, árvore com exceções em amarelo, Voltar ao modelo, Redefinir senha,
  Desativar/Reativar, **Ver o sistema como** só leitura por 1 hora, histórico antes → depois) e **Perfis e permissões** (10
  modelos criados sozinhos em cada fábrica, editar, Copiar como novo, Apagar se ninguém usa). Catálogo em
  `sistema/compartilhado/permissoes.ts` + `funcionalidades.ts` (307 funcionalidades do menu, 25 ações especiais); o servidor
  confere em cada função (`servidor/permissoes.ts`, `exigirAcao`), a tela inicial e as áreas só mostram o que a pessoa pode.
  Administrador da fábrica pode tudo. Ninguém muda o próprio perfil, as próprias permissões ou se desativa.
- **Decisão de 20/12/2026 (fotos 247–251): o Suporte é só do Master.** Nas fábricas não existe mais o módulo Suporte:
  - **"Usuários do sistema"** é um módulo só do **Administrador** da fábrica (cria pessoas, perfis e permissões);
  - tudo o que ele faz aparece para o Master em **Centro de controle › Registro de ações**, com o filtro "Só Usuários do sistema";
  - a **Ajuda** (botão "?" e o menu do nome, "Falar com o suporte") abre chamado que vai direto para o Master; o administrador da fábrica não resolve nada técnico.
  - **Suporte só do Master (esclarecido 21/12):** o módulo **Suporte** aparece na tela inicial **só para o Master** (etiqueta "só você", contorno tracejado) com 4 áreas: **Chamados** (a Ajuda de todas as fábricas cai aqui), **Fábricas** (assinantes: plano, mensalidade, usuários, fim do contrato), **Registro de ações** (tudo o que os administradores fizeram em Usuários do sistema, por fábrica) e **Erros e segurança** (erros, senhas erradas, acessos negados, alarme). As fábricas não veem: a árvore de permissões delas não mostra o Suporte e o "Ver o sistema como" esconde o módulo. No sistema de verdade é o painel do Master, agora com o título "Suporte · centro de controle da plataforma" (fotos 254–257).
  - **Fábricas e filiais (decidido e construído 21/12):** árvore Plataforma (Master) › Fábrica (assinante) › **Unidades** (matriz + filiais, outros CNPJs do mesmo dono) › Usuários › Carteira. O **Master** cadastra as unidades na ficha da fábrica (toda fábrica nasce com a matriz; CNPJ único; matriz não desativa). O **administrador** escolhe em cada usuário as **Unidades que vê** (todas, inclusive as novas, ou só as marcadas); a lista de usuários mostra a coluna Unidades. **Cadastros** (clientes, produtos, representantes, preços) são do grupo; **movimento** (estoque, produção, pedidos, NF-e, contas) é de cada unidade, com a terceira tranca no banco; relatórios juntam ou separam. Na barra, **seletor de unidade** ("Todas as minhas" ou uma) para quem vê 2 ou mais. Fotos 258–261. Integrações futuras: a unidade escolhida vai para o pedido, a NF-e (CNPJ emissor), o estoque e o financeiro.
  - **Tela de entrada escura × sistema claro (decidido 21/12):** fica assim (a entrada é a "fachada"; por dentro o claro cansa menos a vista; o que liga as duas é o logo, a letra e o dourado/kraft; o tema escuro continua no solzinho), com **passagem suave de meio segundo** ao entrar (véu da cor do céu que some; desligado se o aparelho pedir menos movimento).
  - **Os 9 tipos de usuário** (perfis-modelo de cada fábrica, padrão fechado pelo usuário em 20/12): Administrador, Comercial, Representante externo, Supervisor de vendas, PCP, Projeto e Desenvolvimento, Diretoria, Industrial e **Financeiro** (criado pelo usuário: Crédito, Faturamento, Expedição, NF-e, Suprimentos, Financeiro, Controladoria e RH; ações Liberar crédito, Alterar limite e Bloquear cliente). O Comercial também vê Suprimentos › Compras e Materiais. Saíram Central de orçamentos, Vendedor interno, Crédito e Só consulta. O padrão de cada um é ajustado na página `prototipo/padrao-de-permissoes.html` (https://claude.ai/artifact/X3hS5SAK7yS9XNou2uWhLR).

### Comercial › Vendas › Supervisores de vendas (usuário, 08/12; fotos 193–198)
- **O que é:** pessoa **interna** que cuida de um grupo de representantes (a "equipe"). Cada representante tem **um só
  supervisor**. O supervisor vê e mexe nas coisas da equipe (carteira, orçamentos, pedidos, follow-up) conforme o perfil
  "Supervisor de vendas" em Usuários e permissões.
- **Lista em quadros** (um por supervisor): equipe (códigos), faturado no mês, meta × real (se a meta estiver ligada),
  orçamentos em aberto e comissão sobre a equipe (só com a permissão de ver comissão). Avisa se algum representante ficou
  sem supervisor. Imprimir lista (A4 horizontal branca).
- **Ficha:** tabela da equipe com **Passar para** outro supervisor e **＋ Colocar representante na equipe** (sai da equipe antiga);
  **Comissão do supervisor — as duas opções**: *Não recebe* · *% sobre a equipe toda* · *% por representante* (digitado na
  tabela), com o valor do mês; **Também atende clientes? — as duas opções**: *Não, só supervisiona* · *Sim, também vende*
  (o sistema cria/liga um cadastro de **Vendedor interno** com código e carteira próprios; as comissões "como vendedor"
  e "sobre a equipe" aparecem separadas); **Aprovação de pedidos**: pode aprovar de todos, mas a tela abre em "Minha equipe";
  histórico (quem criou/alterou).
- **Novo supervisor:** escolhe uma pessoa interna que já tem usuário; o perfil dela passa a "Supervisor de vendas".
- Inativar só depois de passar a equipe para outro; voltar para "só supervisiona" só depois de transferir a carteira própria.
- **Aprovação de pedidos** ganhou os botões *Minha equipe · Todos · Equipe X*. **Relatório de comissões** ganhou o quadro
  "Comissão dos supervisores". O campo Supervisor da ficha do Representante usa a lista deste cadastro.

### Comercial › Vendas › Follow-up › Painel do supervisor (ideia aprovada pelo usuário, 08/12; fotos 199–204)
- Tudo o que o supervisor precisa acompanhar da equipe numa tela só, em **quadradinhos com número** (vermelho = precisa de atenção).
  Abre em **Minha equipe** (para quem é supervisor); dá para ver **Todas as equipes** (gerente) ou outra equipe e filtrar por representante.
- **Orçamentos:** pendentes (sem resposta, do mais antigo), fechados e perdidos (taxa de fechamento e motivos de recusa),
  vencendo (validade nos próximos 7 dias), pedidos de desconto (revisões de preço).
- **Clientes:** sem comprar há X dias (padrão 60), comprando menos (queda de X% contra a média dos 3 meses, padrão 30%),
  prospects parados (sem orçamento e sem contato há mais de 10 dias), com problema (título em atraso, bloqueio de crédito).
- **Pedidos e entregas:** pedidos em andamento por situação (marca entrega atrasada) e entregas dos próximos 7 dias.
- **Desempenho:** meta × real (quanto falta e quanto precisa por dia útil; some se a empresa não usa meta), comparativo
  da equipe (faturado, orçamentos, taxa de fechamento, clientes ativos e sem comprar) e follow-up atrasado por representante.
- Clicou no quadradinho → lista com **Imprimir lista** (com permissão), **Exportar planilha** e **ações rápidas**:
  Cobrar o representante (aviso fica no histórico dele), Agendar contato (vai para a agenda do representante),
  Transferir cliente (com a permissão "Transferir carteira"; registra no histórico do cliente) e Abrir o orçamento no Follow-up.
- **Parâmetros de vendas › Painel do supervisor:** dias "sem comprar", % de queda, resumo semanal por e-mail (segunda de
  manhã, só a equipe de cada supervisor) e aviso no sininho.

### Negociação de preço e BID (usuário, 22/12; fotos 368–376)

- **Pedir desconto** é o 4º modo do **Revisar…** (Portal › Meus orçamentos). O produto fica travado e o representante informa, por item, o **preço-alvo** do cliente, o preço do **concorrente** (opcional) e o motivo.
- O pedido cai na **Central de orçamentos › aba Negociações**, com os mesmos conferentes da Central.
- Por item, a Central vê o preço atual, o que o cliente quer, o concorrente, o preço **possível** e quanto falta. Ela mexe em **despesa administrativa, indiretos, comissão e lucro**:
  - **Mandar contraproposta** com o preço possível;
  - **Aceitar o preço do cliente**;
  - **Recusar** com motivo.
- **O representante só pede o desconto** (preço que o cliente quer); não vê markup nem despesas e não escolhe de onde sai.
- **Comissão menor:** a Central decide; o representante só recebe o aviso "Sua comissão cai de 5% para 4%" e aceita (fecha e segue) ou recusa.
- **Recusou → tratativa interna** (nada fecha sozinho; o representante vê só "em análise na fábrica"). A Central e a Diretoria veem o quadro **Para a decisão** (pedido com desconto, quanto a fábrica cedeu e quanto a comissão cederia em p.p. e R$, cliente novo ou da carteira, recusas anteriores do representante), a **Orientação** (análise + argumentos prontos para falar com o representante) e as **Anotações** da conversa interna. Decide quem tem `aprovarDesconto`: **Fábrica cobre a diferença** (comissão cheia, Rev. n), **Mandar de novo ao representante** (aviso com "a fábrica também reduziu a margem dela"), **Seguir só com despesas** ou **Recusar o desconto**. Tudo vai para o relatório **Comissão recusada em negociação** (situação Em tratativa / Decididas, coluna Decisão da empresa; só com `verComissoesTodas`).
- **Abaixo da margem mínima (C)**, só quem tem *aprovar desconto* decide. Os outros mandam para aprovação.
- **Fim da negociação:** a **revisão** do orçamento (Rev. n) é gerada sozinha com o preço novo. O preço muda só nos itens que tiveram pedido de desconto. Tudo fica no histórico do orçamento e o representante recebe aviso.
- **BID** é a concorrência de um cliente grande que cota todos os produtos para um contrato semestral ou anual.
  - Na solicitação: caixa "BID" com contrato semestral/anual, prazo de resposta e **planilha do cliente** (monta os itens sozinha; a quantidade é o volume mensal previsto).
  - Na Central: **aba BID destacada**, com a **margem BID (D)** já aplicada. A margem D é mais agressiva e editável na Política de preço › Margens.
  - **BID ganho:** ao gerar o pedido, vira **contrato com preço fixo** no período (Vendas › Operações › **Contratos (BID)**). Os pedidos são lançados contra o contrato, sem nova cotação, e a tela mostra o consumido × previsto.
- **Tabela de preços:** o preço não sai de uma tabela fixa. O sistema calcula pelo **produto/processo**, depois pela **quantidade** e por fim pelo **cliente** (frequência de compra). A forma de mostrar isso ainda está em conversa.
- **Preço por m²:** saiu do menu. O preço é por unidade e por kg; o m² fica só como informação.
- **EDI** (o cliente manda o arquivo da programação e vira pedido sozinho): **para depois**.

### Preços vigentes, reajuste e bloqueios (usuário, 22/12; fotos 384–389)

- **Preços vigentes** (Vendas › Operações; antes "Tabela de preços"). O preço continua saindo do cálculo (produto/processo → quantidade → cliente); esta tela só junta o **último preço válido** por cliente e produto.
  - Origem: **Contrato (BID)**, válido até o fim do contrato; ou o **último pedido**, válido por 3 meses.
  - Colunas: R$/un, R$/kg e R$/m² (só informativo), válido até ("vence em X d" / "vencido") e último reajuste.
  - Começa vazia, com filtros de cliente, representante e produto e botão Imprimir.
  - **Pedido lançado à mão** puxa o preço vigente sozinho, com aviso da origem.
- **Reajuste em lote** (só com `reajustarPrecos`: Administrador e Diretoria).
  - Funciona sobre o que está filtrado: % + motivo obrigatório (papel, energia, frete, mão de obra, outro).
  - **Prévia** antes × depois, depois **Confirmar**.
  - **Contratos de preço fixo ficam de fora**.
  - Os representantes afetados recebem aviso, e tudo vai para o histórico.
- **Bloqueio de entrega de produto** e **Bloqueio em item de pedido** (só com `bloquearEntrega`: Administrador, Comercial e PCP).
  - Pedem o motivo (arte em revisão, cliente pediu para segurar, ferramenta, qualidade, outro) e uma observação.
  - **Não cancelam** nada. O **PCP é avisado** ao bloquear e ao liberar.
  - A etiqueta **🔒 bloqueado** aparece nas Entregas, na ficha do pedido e no Portal › Acompanhar pedidos.
  - Liberar exige motivo. Sem a permissão, a tela mostra só a lista.

### Pedir amostra / Pedir clichê e setores Amostras e Clicheria (usuário, 22/12; fotos 390–396)

- **No Portal**, Pedir amostra e Pedir clichê são **dois menus**, os dois **só para item novo** (sem busca de produto cadastrado). Os campos dos prints mandados pelo usuário foram só referência; o desenho é nosso.
  - Cabeçalho: representante e data automáticos; cliente ou prospect, CNPJ, comprador, e-mail do cliente e pagamento.
  - **Vários itens** por solicitação. Cada item tem referência, medidas internas, onda, qualidade, tipo de caixa, fechamento (sem, cola, grampo), cores, item novo ou alteração (com "o que está sendo alterado") e **conjunto** com os componentes.
  - **Serviço a executar**:
    - Amostra: Custo · Desenho (A4) · **Produzir** (não é peça de teste: o cliente já aprovou o preço e é para fazer o produto; usuário, 22/12).
    - Clichê: Custo · Produzir · Desenho (A4) · Clichê · Faca.
  - Observações e até 5 anexos. No clichê, para produzir, a **arte do cliente é obrigatória**.
  - Numeração **CA-0001** (amostra) / **CC-0001** (clicheria), em sequência (usuário, 22/12). Só envia com os obrigatórios preenchidos.
- **Setores** em Industrial › Engenharia de produto › **Amostras** e **Clicheria**:
  - **Painel** em quadradinhos: Novas, Em custo, Aguardando cliente, Em desenho/produção, Devolvidas, Atrasadas (prazo de 5 dias úteis).
  - **Consulta** que começa vazia, com filtros e Imprimir lista. **Histórico** de tudo em cada solicitação.
  - Na solicitação: **Assumir** → **Custo pronto** (o representante é avisado com o valor) → o representante registra **Cliente aprovou/reprovou** → Em desenho/produção → **Concluir**.
  - **Devolver ao representante** com motivo. Ele usa **Corrigir e reenviar**, e a solicitação volta como Rev. 1, 2… com o histórico guardado.
  - **Cálculos da Clicheria** (só o setor vê o detalhe): clichê novo ou aproveitamento, borracha ou cyrel, faca plana ou rotativa, arranjos por batida, anotações, valor sem acréscimo e com acréscimo (20% de exemplo, parâmetro). O representante vê só o valor final.
  - **Execução da amostra**: quem faz, data prevista, peças, custo e anotações.
  - Ações `atenderAmostra` / `atenderClicheria` para Administrador, Projeto e Desenvolvimento e Industrial. Sem a ação, só a consulta.
- **Visual escolhido (22/12): B · Passo a passo** (`prototipo/ideias-amostra-clicheria.html`, https://claude.ai/artifact/B9nGSq8BrQcLYW6Jyd6jwz).
  - Representante: Cliente → Itens → Serviços → Arquivos → Revisar, com resumo sempre ao lado (cliente, itens com desenho, serviços, arquivos, e-mail do representante).
  - Cada item tem botões de clicar (tipo, onda, fechamento, cores, novo/alteração, único/conjunto), qualidade, Duplicar/Remover e desenho da caixa ao vivo.
  - Passo com erro fica em vermelho, e o "Falta" do rodapé leva ao passo certo.
  - Setor: chips por etapa (com Atrasadas) + lista; a linha escolhida abre a prévia ao lado com itens, arquivos, cálculos/execução, ações, motivos rápidos de devolução e histórico. A aba Consulta fica como estava.
- **Painéis dos setores melhorados** (usuário, 22/12: sem painel geral; fila única, quem pega assume):
  - Números no alto: em aberto, novas hoje, atrasadas, cliente precisa até amanhã, concluídas no mês, média até o custo.
  - Busca por nº, cliente ou referência, filtro por representante e **Pegar próxima** (assume a mais urgente livre).
  - Lista **ordenada pela urgência**: atrasadas → data que o cliente precisa → mais antiga. Colunas Precisa até, Com quem, Na etapa (dias).
  - Prévia com quadro **Prazo** e **Mensagem ao representante** (aparece na solicitação dele e no sino).
  - Aviso no sino quando passa do prazo. Prazos por etapa em **Parâmetros de engenharia de produto**: assumir 1, custo 2, desenho/produção 5 dias úteis; acréscimo da clicheria 20%.
- **Pedir desenvolvimento saiu do menu** (usuário, 22/12): Pedir amostra (item novo ou alteração, custo, desenho, produzir) e Pedir clichê (clichê e faca) já cobrem.

### Industrial › PCP: motor de programação (24/12; fotos 473–496; falta o usuário ajustar)
Teste pedido pelo usuário: o módulo inteiro montado de uma vez, para ele ajustar depois. Só no protótipo, com dados fictícios.
- **Caminho:** Pedidos a programar → gerar OF → onduladeira → cartonagem → acabamento. O motor sugere; o PCP escolhe a opção, arrasta, trava, libera.
- **Tempos de troca da onduladeira (28/12, valores do usuário):** bobina **15 min**, onda **15 min**; as duas no mesmo pedido acontecem **ao mesmo tempo** (vale a mais demorada, também no papel perdido). Cada empresa muda em **PCP › Cadastros › Parâmetros de PCP** (inclusive desligar "Bobina e onda trocam ao mesmo tempo"). Os demais tempos (papel 3, corte 2, parada 5) e os metros perdidos por troca ainda são exemplos.
- **Comparar opções (28/12, fotos 497–498):** vale para a programação inteira, não só o dia. **Tempo total** = rodando + trocas; **Parada em trocas** = parte desse tempo com a máquina parada; **Papel perdido** = refile (sobra lateral da bobina) + metros perdidos em cada troca; **Passam do prazo** = pedidos que passam do limite da máquina; **Termina** = fim do último. Botão "Mudar tempos de troca" abre os Parâmetros com "‹ Voltar para a programação".
- **Conjugação clara (28/12, pedido do usuário, fotos 499–501):** conjugado = duas OFs lado a lado na mesma bobina. Na lista vira **um bloco só** (faixa "Conjugado · OF A + OF B", barra cobre, uma linha por OF com medida interna, vincos, chapas e peso próprios, e o desenho da bobina). OF repartida mostra onde está o resto ("3.000 de 3.500 · 500 rodam sozinhas 22/12 08:00"). Resumo do dia com link "1 conjugação", mapa com "2 juntos", contagem por dia na semana, pares em Comparar opções e faixa **CONJUGADO** com desenho na folha do operador (vale sem cor). O bloco abre, arrasta, libera e separa como um item só; ao separar, a OF pode formar par com outra.
- **Folha só com o essencial (28/12, pedido do usuário: "muita informação, embaralhado"; fotos 502–503):** substitui a folha de 12 colunas. Um quadro por bobina (o título se repete na folha seguinte); por OF: ordem, início, OF, qualidade, chapas e quantas na largura, corte × largura, vincos; embaixo cliente · produto · medida interna e os papéis de fora para dentro numa linha. Letra de 12 pontos ou mais; a OF não se divide entre folhas; conjugado com faixa e barra lateral. **Saíram** (continuam na tela): fim, limite, nº do pedido, refile, metros e quilos, papel por camada, forma de planejamento, desenho da bobina. Com a prévia aberta, só o documento é impresso, também por Ctrl+P (vale para todos os documentos).
- **O que ainda depende de uma pessoa na onduladeira (levantamento, 28/12):** todo dia: gerar OF; escolher o dia e o jeito e montar; **conferir estoque de papel e largura de bobina (a maior falta: o motor não olha o estoque)**; liberar e imprimir; informar produzido em cada OF. Quando acontece: decidir atraso e encaixe de urgência; cadastrar parada, feriado e horário; manter tempos de troca e composição dos papéis. Opcional: arrastar, travar, separar. **Ordem sugerida para diminuir (esperando o usuário escolher):** 1) conferir estoque de papel; 2) operador informar no tablet; 3) gerar OF sozinho.
- **"Liberar o dia" na onduladeira (decidido pelo usuário em 31/12; fotos 504–507):** pergunta antes, com resumo (OFs, peso, bobinas, hora em que termina, quem passa do prazo), e o botão **Liberar e abrir a folha** já abre a folha do operador, só com o que está liberado. Trava a ordem do dia, passa o pedido para Produção e anota no histórico. Se há dia anterior sem liberar, avisa que o dia escolhido **passa na frente** (o liberado roda sempre primeiro). Imprimir antes de liberar sai marcado **NÃO LIBERADA** (ou PARTE NÃO LIBERADA). Liberar uma OF só, pela linha, continua direto. O tablet do operador ficou para depois. Cartonagem e acabamento ainda liberam sem perguntar.
- **Desfazer a liberação (↩, corrigido em 31/12):** o pedido volta de Produção para PCP quando sai a última OF liberada dele e nada foi produzido; fica no histórico do pedido e da programação.
- **Dia apertado na cartonagem (28/12):** quando agrupar por cor atrasaria um pedido, só aquele dia segue o prazo; os outros continuam por cor (antes a máquina perdia o agrupamento na semana inteira).
- **Opções comparadas lado a lado** (tempo, trocas, papel perdido, prazo). Onduladeira: **Por medida (sugerida)**, subindo ou descendo · Por onda (todas, B, C, BC) · Mais conjugação · Por data · Menor custo. Cartonagem: **Por cor (sugerida)** · Por medida (mesma caixa ou faca) · Por data · Menor custo. Acabamento: Caixa igual · Junto com a caixa · Por data.
- **Conjugação** só com mesma onda, mesmo corte do facão e papel compatível.
- **Prazo:** 7 dias úteis (parâmetro), pronto 1 dia útil antes; o limite de cada setor sai de trás para a frente. Pedido novo não faz outro perder a entrega.
- **Cartonagem** só libera o que já saiu da onduladeira; o resto é "previsto".
- **Encaixe de urgência:** encaixar sem atrapalhar · passar na frente · parar a máquina agora, com horários, quem piora, troca, papel e custo (só com `verCusto`). Motivo obrigatório; avisa o Comercial se alguém piorar.
- **Informar produzido** (boas, refugo, início, fim, parada, motivo, operador) é a ponte até o Reporte de produção.
- **Fiz assim, por este motivo** (o usuário confirma ou muda):
  1. **Por medida é a sugerida** (regra do usuário: medida é o fator principal; dentro dela, mesma onda, mesmo papel, depois o que muda menos papel). "Menor custo" (hora de máquina + papel) é só para comparar: testa vários jeitos e melhora a ordem.
     **Escada de medidas (usuário, 25/12):** botão Subindo (850, 900, 950…) ou Descendo (1.600, 1.550…), sem pular, cada medida num bloco só; vale em Por medida, Por onda (dentro de cada onda) e Mais conjugação. O prazo não quebra a escada: a tela avisa quem passa do prazo e o PCP decide em **Rodar primeiro**. Só saem da escada: urgente, Rodar primeiro, travada e o que foi movido à mão.
     **Tela da onduladeira, 3ª versão (usuário, 25/12):** abre **vazia**; a pessoa escolhe dia, ver Dia ou Semana, "Aproveitar setup por" (medida, onda, conjugação, data, menor custo), subindo/descendo e onda, e clica em **Montar programação**. Programa **um expediente por vez**: 08:00 às 17:24 com 1 h de almoço, segunda a sexta (8h24 por dia; muda em Calendário, por máquina). Entram no dia primeiro os que vencem antes, depois os que aproveitam a bobina já escolhida, até encher; nenhum pedido atravessa de um dia para o outro. A escada recomeça a cada dia. **Mapa do dia** (faixa por bobina, setup riscado, almoço) e **mapa da semana** (um dia por linha, % ocupado; clicar abre o dia). Linha curta e detalhes só ao clicar; botão **Liberar o dia**; imprime o dia aberto.
     **Desenho aprovado pelo usuário (25/12: "gostei de como ficou").**
     **Ajustes da onduladeira (usuário, 28/12; fotos 494–496):** cada OF mostra na lista a composição do papel (capa de fora → capa de dentro) e a **medida interna** (só maleta normal). **Folha do operador:** ver "Folha só com o essencial" abaixo. **Mudar horário** tem "‹ Voltar para a programação" (mesma tela e dia; avisa horário não salvo), nas três telas. **Letra:** Automático = Grande em qualquer tela, no protótipo e no sistema.
     **Cartonagem e acabamento no mesmo desenho (usuário, 26/12; fotos 476, 478, 490–493; falta ele ver):** abre vazia; Dia ou Semana; Impressora (ou Processo) "Todas" mostra uma faixa por máquina, clicar abre a máquina com mapa e lista curta. **Cor é a sugerida** (escolha do usuário): entra no dia o que vence antes e o que aproveita a cor; no dia, a cor que já está na máquina sai primeiro e depois da mais clara para a mais escura, cada cor num bloco só, salvo chapa que ainda não chegou ou o pedido que completa o dia. **O pedido que não cabe para às 17h24 e continua no próximo expediente, sem novo acerto** (escolha do usuário; "continua amanhã" / "continuação", com quantidade e peso de cada dia). O acerto não fica pela metade: só começa hoje se der para acertar e rodar pelo menos 10 minutos (decisão minha). "Rodar primeiro" vale nas três telas. Um turno por dia; segundo turno fica para depois.
     **Vincos da onduladeira (usuário, 25/12):** caixa maleta sai da onduladeira já vincada: **aba · altura · aba**, na largura da chapa. Aba = L ÷ 2 + acréscimo da aba (2 mm simples, 4 mm dupla: **confirmados pelo usuário em 25/12**, em Parâmetros do motor › Chapa); a altura fica com o resto, então os três somam a largura. L ímpar: 1 mm a mais numa das abas. Corte e vinco: "na faca"; chapa: "sem vinco". Aparece na lista, no desenho da bobina (com refile e conjugados) e na folha impressa.
     **Papel por pedido e do dia:** cada camada (capa externa, miolo B, capa do meio, miolo C, capa interna) com papel, gramatura, metros e peso; o miolo gasta mais metros pelo fator da onda (B 1,32 · C 1,45). "Papel do dia" soma por bobina e papel, com a perda das trocas; sai também na impressão. Qualidade sem composição é avisada (faltavam B-06 e C-07, completadas com exemplo). A soma do papel dá de 4% a 8% menos que a gramatura da qualidade (cola e arredondamento).
     **Almoço editável por máquina** (começa / termina) em Calendário, com atalho "Mudar horário" na onduladeira; jornada acima de 6 h exige pelo menos 1 h.
     **Regra reforçada pelo usuário (25/12): toda tela abre vazia**, inclusive as de programação (Pedidos a programar, Onduladeira, Cartonagem, Acabamento e Carga abrem com um botão para mostrar).
  2. Por medida aceita bobina até 5 pontos de perda maior, para juntar mais pedidos na mesma largura.
  3. Conjugação aceita 1 papel diferente (roda com o melhor dos dois) e até 3 dias úteis de diferença de prazo.
  4. Descanso de 2 h da chapa antes de imprimir.
  5. 1 dia útil reservado para a cartonagem e 1 para o acabamento.
  6. Data combinada no pedido vale mais que os 7 dias úteis.
  7. Tempos de troca e velocidades do acabamento são **exemplos**.
  8. Urgente mantém a prioridade em todos os setores até ficar pronto.
  9. O custo do encaixe conta só o setor onde ele entra.
  10. Depois de mexer à mão, OF nova entra no fim da fila até clicar em "Refazer o resto".
- **Só no menu:** Ordens de fabricação, Emissão de OF e etiquetas, Necessidades de materiais, Revisão de consumos, Horas extras, Regras de produção, Corrugado, Painel de atividades. O motor ainda não confere estoque de papel.
- **Testes:** `docs/checkup/checkup-pcp.js` (contas do motor e cliques como Administrador, PCP, Comercial e Representante).

### Escopo das entregas (decisão do usuário, 15/12)
- **Entrega 1 · primeiro cliente** (a empresa onde o usuário trabalha, que usa contabilidade e RH por fora): todos os
  módulos, menos Contabilidade e Folha/Treinamento. **RH › Cargos e salários entra**, feito por último.
- Sem Contabilidade nessa entrega: o sistema **exporta para o contador** (XML, livros fiscais, SPED Fiscal, lançamentos financeiros).
- **Lançamento no mercado:** só depois de concluir **Contabilidade e RH completo** (e Ativo imobilizado).
- Construção em fases, na ordem do caminho da fábrica: plano completo em `docs/plano-primeira-versao.md`.

## Integrações entre módulos (anotadas até agora)
**Regra:** ao desenhar ou construir qualquer tela, as integrações dela são anotadas aqui **na
mesma hora**. Lista viva: cada tela desenhada acrescenta aqui o que recebe e entrega. Quando todos os
módulos tiverem suas funcionalidades, faremos uma **revisão geral de integrações**.

| De | Para | O quê |
|---|---|---|
| Portal do representante (solicitação de orçamento) | Controladoria › Custos | dados do cliente e do produto para calcular |
| Custos (motor de precificação) | Vendas › Orçamentos | orçamento com faixas de preço |
| Vendas › Orçamentos (aprovado) | Pedidos | faixas de preço por cliente + produto |
| Portal (amostra, clichê, desenvolvimento) | Industrial › Engenharia de produto | solicitações |
| Central de orçamentos (enviado) | Portal › Meus orçamentos | orçamento pronto para imprimir, baixar PDF, enviar por e-mail |
| Portal › Meus orçamentos (Cliente aceitou) | Vendas › Pedidos › Aprovação de pedidos (fila única, 21/12) | itens fechados + comprovante |
| Vendas › Pedidos (Gerar pedido / Novo pedido) | Vendas › Pedidos › Aprovação de pedidos | pedido na etapa Aprovação |
| Aprovação de pedidos (aprovado) | PCP (cliente ativo) ou Crédito (prospect/bloqueado) | pedido liberado |
| Aprovação de pedidos (devolvido) | Representante / Vendas | motivo da correção |
| Vendas › Pedidos (etapa PCP, um por entrega) | PCP › Pedidos a programar | produto, quantidade e data; cancelado ou bloqueado sai da programação sozinho |
| PCP › Pedidos a programar (Devolver) | Vendas › Aprovação de pedidos | motivo; pedido volta à etapa Aprovação + aviso |
| PCP › Programação da onduladeira (liberada) / todas as OFs prontas | Vendas › Pedidos, Expedição | pedido passa a Produção / Expedição |
| PCP › Encaixe de urgência | Vendas (Avisos do Sirion) | pedidos com prazo piorado |
| Engenharia de produto / motor de preço | PCP | chapa aberta, **vincos (aba · altura · aba)**, composição do papel, bobina, máquinas possíveis, peso, velocidade |
| Reporte de produção (futuro) | PCP | boas, refugo, início, fim, parada, máquina, operador (hoje "Informar produzido") |
| PCP › Papel do dia | Suprimentos › Materiais (futuro) | papel, gramatura, largura, metros e kg por dia; volta: saldo de bobinas e falta de papel |
| Suporte › Usuários e permissões | Aprovação de pedidos | quem pode aprovar (permissão "Aprovar pedidos") |
| Suporte › Usuários e permissões | Todos os módulos | o que cada usuário vê (áreas) e pode fazer (ações), carteira que enxerga |
| Usuários do sistema (sistema) | Tela inicial, áreas de cada módulo e todas as funções do servidor | submódulos, funcionalidades e ações autorizadas da pessoa (perfil + exceções), conferidos no servidor |
| Usuários do sistema (administrador da fábrica) | Centro de controle › Registro de ações (Master) | cada pessoa, perfil, exceção, senha e "ver como" feito pelo administrador |
| Ajuda · Falar com o suporte (todos da fábrica) | Centro de controle › Chamados (Master) | chamado com título, tipo, prioridade e texto; resposta volta para a pessoa |
| Vendas › Representantes | Usuários | representante vinculado ao usuário (código) → carteira própria |
| Usuários e permissões | Painel de controle | histórico de criação/alteração de usuários e perfis (tipo Permissão) |
| Vendas › Representantes | Prospects e clientes, Follow-up, Comissões, Portal | quem é o representante, carteira, % padrão de comissão, acesso ao Portal |
| Vendas › Representantes (código) | Prospects e clientes, relatórios, comissões | código do representante do cliente vem do representante |
| Vendas › Representantes (transferir carteira) | Ficha do cliente / histórico | troca do representante do cliente, com motivo |
| Faturamento (NF-e emitidas) | Vendas › Representantes, Metas | faturado do mês em R$ e em peso por representante |
| Vendas › Parâmetros de vendas (Metas) | Representantes, Metas, Portal, Relatórios | usa meta? medida por valor faturado ou peso |
| Vendas › Parâmetros de vendas (Comissão padrão) | Vendas › Representantes (cadastro novo) | % sugerido para externo e interno |
| RH › Folha (futuro) | Vendas › Representantes | vendedor interno: salário fixo pela folha; a comissão entra na folha |
| Follow-up, Metas de vendas | Vendas › Representantes | orçamentos em aberto, conversão, meta do mês |
| Vendas › Representantes | Financeiro › Contas a pagar (futuro) | conta da empresa do representante para pagar comissão |
| Ficha do cliente | Pedidos | entrega, cobrança, prazo, frete, transportador, avisos |
| Ficha do cliente (crédito) ↔ Crédito | Pedidos | limite livre; pedido acima do limite vai para aprovação |
| Avisos do cliente | todas as áreas (Expedição, Faturamento, Produção…) | aviso automático ao trabalhar com o cliente |
| Pedidos | PCP › Pedidos a programar | pedido liberado pelo crédito |
| PCP / Produção / Expedição / Faturamento | Pedidos (etapas) | andamento do pedido |
| Pedidos (andamento) | Portal › Meus pedidos | etapa de cada pedido do representante |
| Faturamento | NFe | notas para transmitir |
| Todas as áreas | Contabilidade | lançamentos automáticos |
| Engenharia industrial (máquinas) ↔ Ativo imobilizado | — | mesma máquina, um cadastro ligado |
| Materiais ↔ Expedição | — | depósitos e localizações (cadastro único) |
| Compras ↔ Expedição | — | transportadoras (cadastro único) |
| Ajuda (chamados) | Suporte › Chamados | print, texto, protocolo |
| Faturamento (notas do mês) — no futuro Contas a receber (recebimentos) | Vendas › Comissões › Acerto | base de cálculo da comissão |
| Comissões › Regras | Acerto de comissões | % por representante, cliente e produto |
| Pedidos › Alterar pedido | Comissões | comissão específica de um item |
| Acerto (fechar período) | Notas de crédito de comissão + Financeiro › Contas a pagar | valor a pagar a cada representante, vencimento dia 15 do mês seguinte |
| Notas de crédito (desfazer) | Contas a pagar | retira o valor |
| Acerto / Notas | Portal › Minhas comissões | o que cada representante vê |
| Devoluções (Faturamento) | Acerto | estorno de comissão |
| Portal › Solicitar orçamento | Vendas › Central de orçamentos | cliente, produto, medidas, quantidades, anexos |
| Portal › Solicitar orçamento (cliente novo) | Vendas › Prospects e clientes | dados para cadastrar (CNPJ, contato) |
| Serviço de CEP (ViaCEP/BrasilAPI, via servidor) | Portal › Solicitar orçamento (e todo campo de CEP) | rua, bairro, cidade, UF |
| Receita (BrasilAPI/ReceitaWS, via servidor) + Vendas › Prospects e clientes | Portal › Solicitar orçamento | dados do CNPJ; se já é nosso, de qual carteira |
| Portal › Solicitar orçamento (CNPJ de outra carteira) | Vendas › Supervisão | decide quem atende antes de ir para Custos |
| Serviço de mapas (via servidor) | Portal › Solicitar orçamento | distância da entrega até a fábrica (frete) |
| Central de orçamentos (preço pronto) | Sino de notificações + e-mail do representante | aviso com link para a solicitação |
| Portal › Minhas solicitações | E-mail do comprador (cliente) | PDF do orçamento (só preço) |
| Vendas › Prazos de pagamento (cadastro) | Portal › Solicitar orçamento | lista para buscar o prazo |
| Central de orçamentos (preço pronto) | Portal › Minhas solicitações | preço unitário por quantidade (sem custo/margem) |
| Portal › "Cliente aceitou" | Vendas › Orçamentos | aprovar e converter em pedido |
| Portal › Solicitar orçamento | Vendas › Central de orçamentos | todos os dados (cliente, itens, prazo, entrega, alvo; impressão normal/chapado — a % de cobertura é a responsável que define) — sem redigitar |
| Engenharia de produto › Produtos do cliente + Pedidos (última compra) | Portal › Carteira / Solicitar orçamento | produtos cadastrados, último preço, última compra, qtde de costume |
| Portal › Pedir alteração (revisão) | Vendas › Central de orçamentos | revisão N com motivo e antes → depois |
| Central (revisão aprovada) | Portal › Minhas solicitações + Follow-up | nova revisão vigente; anterior substituída; follow-up recomeça |
| Motivos de revisão | Gerencial › Relatórios (futuro) | por que ganhamos/perdemos |
| Portal › Cliente aceitou (nº + verificado + confirmação anexada) | Vendas › Pedidos › Aprovação de pedidos | itens/quantidade/preço aceitos, OC, anexos, recado de voz |
| Aprovação de pedidos › Gerar e aprovar pedido (21/12) | Vendas › Pedidos já aprovado → Crédito (prospect/bloqueado) ou PCP; Engenharia de produto (cadastro do produto novo) | pedido completo, sem redigitar |
| Solicitação (e-mail p/ NF-e e cobrança) | Faturamento (disparo automático da nota e do boleto, a desenhar) | e-mail do cliente |
| Central › Aprovar e enviar (prospect) | Vendas › Prospects e clientes (cadastro automático: Receita + SEFAZ) | prospect completo |
| Central › Conferido → enviar ao Crédito (prospect, 21/12) | Comercial › Crédito › Aguardando análise | prospect, valor, condição pedida |
| Vendas › Orçamento rápido (interno, 21/12) | Follow-up + Meus orçamentos de quem atende + Crédito (prospect: automático ou em paralelo) + Aprovação de pedidos | orçamento O-nº sem a Central, itens, condição, quem atende |
| Vendas › Prazos de pagamento | Solicitação, Orçamento rápido, Central/motor de preço (custo financeiro), Crédito | condições ativas, prazo médio, custo financeiro |
| Vendas › Metas de vendas | Portal › Vendas × meta, Painel do supervisor, Relatórios | meta mês a mês (R$ ou t) por representante/equipe |
| Solicitação de orçamento (envio) | Engenharia › Produtos | produto novo Em desenvolvimento / versão nova (v2) / produto existente do grupo |
| Vendas › Aprovação de pedidos (pedido gerado) | Engenharia › Produtos | produto e versão passam a Ativo |
| Portal › Revisar (3 modos) | Central de orçamentos, Follow-up | Rev. n com o modo (só preço / produto / condição) e o antes → depois |
| Portal › Atendimento ao cliente / Vendas › Atendimentos (SAC) | Qualidade (RNC), Central de orçamentos, PCP, Vendas › Alterar pedido, Painel do supervisor, Ocorrências | reclamação/alteração, área responsável, conversa, solução |
| Crédito › Política de crédito | Liberação de pedidos, Aprovação de pedidos, ficha do cliente (limite) | regras de atraso, revisão/aumento do limite, quem libera acima do limite |
| Crédito › Itens reprovados | Follow-up, Painel do supervisor, Relatórios | o que foi segurado, motivo e desfecho |
| Vendas › Pedidos › Alterar / Cancelar | PCP (aviso), Portal › Acompanhar pedidos, Registro de ações | o que mudou (antes → depois), motivo, item/entrega cancelados |
| Receita, protestos, certidões, histórico da fábrica, bureau (a contratar) | Crédito › Pesquisa automática do CNPJ (21/12) | sinais por fonte, semáforo, sugestão de condição e limite |
| Crédito (decisão) | Portal › Meus orçamentos (orçamento liberado; aviso se a condição mudou) · Follow-up › Condição do Crédito (se o representante negociar) | condição liberada, limite, motivo |
| Crédito › Liberar | Pedido → PCP; Prospects e clientes (vira cliente com limite e prazo) | decisão, limite, prazo |
| Crédito › Só antecipado | Portal › Acompanhar pedidos e Aprovação de pedidos (perguntar ao cliente) | condição; aceitou → PCP e vira cliente; não quis → pedido cancelado |
| Portal › Cliente recusou | Follow-up (perdido) + Relatórios (futuro) | motivo da perda |
| Central de orçamentos (passo Cliente) | Vendas › Prospects e clientes | pré-cadastro aprovado vira prospect |
| Central de orçamentos (passo Produto) | Engenharia de produto › Produtos | produto cadastrado (código, ficha, roteiro de máquinas) |
| Central de orçamentos (exceções: faca, corte e vinco) | Engenharia de produto | tarefa: faca/projeto/corte e vinco |
| Custos › Política de preço (por empresa) | Central de orçamentos | máquinas, papéis, mão de obra, margens, impostos |
| Central de orçamentos (Aprovar e enviar) | Vendas › Follow-up | orçamento enviado entra na fila sozinho (recém enviado) com valor, itens e representante; numa revisão, a contagem recomeça (já funciona no protótipo, 29/11) |
| Vendas › Follow-up (Registrar contato) | Ficha do cliente › Histórico + Portal do representante | contatos, resultado e próximo contato |
| Vendas › Follow-up (aprovou / item aprovado) | Portal › Cliente aceitou → Vendas › Pedidos › Aprovação de pedidos | aceite com nº e confirmação do cliente |
| Vendas › Follow-up (reprovou / item reprovado) | Relatório de ganhos e perdas (futuro) | motivo da perda |
| Vendas › Parâmetros de vendas | Vendas › Follow-up | faixas 24h/48h/72h úteis e prazo final |
| Vendas › Orçamentos aprovados (Gerar pedido de conjunto) | Engenharia de produto › Produtos + PCP (futuro) | KIT + componentes (CX, DIV, SEP, TAB, CAL) e a etapa de montagem |
| Política de preço › Conjuntos | Novo pedido, Carteira do representante, Produtos | permite ou não vender acessório avulso |
| Central de orçamentos (item novo) | Engenharia de produto › Produtos | código do produto reservado (CX/CV/CH/AC + nº) |
| Vendas › Orçamentos aprovados (Gerar pedido) | Engenharia de produto › Produtos | produto novo criado "em desenvolvimento", com cliente, medidas, qualidade, preço e origem |
| Engenharia de produto › Produtos (Liberar) | PCP / Pedidos | produto liberado para produção |
| Todas as telas que criam ou alteram cadastros (todos os módulos) | Suporte › Usuários e permissões › Painel de controle + a própria ficha | quem criou, quem alterou, quando, campo antes → depois |
| Vendas › Representantes / Supervisores / Áreas de vendas | Prospects e clientes (filtros) | quem atende cada cliente; o representante só vê a carteira dele |
| Vendas › Supervisores de vendas | Representantes (campo Supervisor), Aprovação de pedidos (filtro Minha equipe), Comissões (comissão dos supervisores) | equipe de cada supervisor e regra de comissão (% geral ou por representante) |
| Faturamento (notas) | Supervisores de vendas | faturado de cada representante → comissão do supervisor e meta × real da equipe |
| Follow-up, Pedidos, Faturamento, Crédito/Contas a receber, Prospects e clientes | Vendas › Painel do supervisor | orçamentos pendentes/fechados, pedidos e entregas, última compra e compras do mês, títulos em atraso e bloqueios |
| Painel do supervisor (Cobrar / Agendar / Transferir) | Representante (avisos e agenda), Prospects e clientes (representante do cliente) | cobrança registrada, contato agendado, transferência com histórico |
| Parâmetros de vendas › Painel do supervisor | Painel do supervisor, e-mail semanal, sininho | dias sem comprar, % de queda, resumo ligado/desligado |
| Supervisores de vendas (também vende) | Vendas › Representantes | cadastro de Vendedor interno com código e carteira própria |
| Supervisores de vendas (novo) | Suporte › Usuários e permissões | perfil da pessoa passa a "Supervisor de vendas" |
| Faturamento (notas) | Prospects e clientes (filtros e lista) | última compra e faturamento 12 meses |
| Comercial › Crédito / Contas a receber | Prospects e clientes (filtros e lista) | título em atraso, bloqueado, limite usado |
| Engenharia industrial › Máquinas (velocidade, acerto, limites, faca, equipe) | Política de preço (consulta) → motor de preço | o motor escolhe a máquina e calcula o tempo |
| Engenharia de produto › Corrugado (qualidades, chapa, bobina) | Política de preço (consulta) → motor de preço | composição, gramatura, acréscimos, refiles |
| Controladoria › Fiscal › Alíquotas | Política de preço (consulta) → motor de preço | ICMS por UF, PIS/COFINS, IPI |
| Suprimentos › Materiais (itens que "entram no custo") | Política de preço › Custo dos insumos | lista de papéis, tintas, colas, filme, fita (custo editado em Custos) |
| Custos › Política de preço (margens, papéis, tinta, hora máquina/homem) + Fiscal (ICMS por UF) | Vendas › Orçamentos › Calculadora de preço | preço rápido sem cadastro (só leitura; não grava nada) |
| Suprimentos › Compras (última compra de papel) | Parâmetros do motor › Papéis | sugestão de custo (botão "usar") |
| Suprimentos › Materiais (custo padrão das tintas) | Parâmetros do motor › Tintas | R$/kg das tintas |
| Custos › Custo hora (mão de obra, máquinas) + RH › Folha | Parâmetros do motor › Mão de obra / Máquinas / Onduladeira | R$/h |
| Controladoria › Fiscal | Parâmetros do motor › Impostos | ICMS por UF, PIS/COFINS, IPI |
| Engenharia industrial (máquinas) + Custo hora | Parâmetros do motor | limites, velocidade e custo hora das máquinas |
| Central de orçamentos (Aprovar e enviar) | Vendas › Orçamentos + Portal (sino/e-mail) + Vendas › Follow-up | orçamento ORC, aviso ao representante, cobrança em 5 dias |
| Portal › Pedir amostra / clichê / desenvolvimento | Industrial › Engenharia de produto | solicitação com anexos |
| Engenharia de produto (andamento) | Portal › Minhas solicitações | etapa da amostra/clichê/desenvolvimento |
| Ficha do cliente + Pedidos | Portal › Carteira | resumo do cliente, sem custo e sem limite de crédito |
| Pedidos (etapas) | Portal › Acompanhar pedidos | etapa de cada pedido do representante |
| Portal › Registrar visita | Vendas › Follow-up › Atividades dos representantes | o que foi conversado e próximo passo |
| Metas de vendas (Vendas › Cadastros) + Faturamento | Portal › Vendas × meta | meta e realizado |
| Portal › Revisar › Pedir desconto | Central › Negociações (preço-alvo, concorrente, motivo) | Orçamento do representante |
| Central › Negociações | Revisão do orçamento (Rev. n com preço novo), aviso ao representante, histórico | Política de preço (margens A/C, comissão) |
| Solicitação marcada BID | Central › aba BID com margem D | Planilha do cliente (itens) |
| Aprovação de pedidos (BID ganho) | Contratos (BID): preço fixo no período, consumo × previsto, pedidos contra o contrato → PCP | Aceite do cliente |
| Preços vigentes | Preço puxado no pedido lançado à mão; aviso de reajuste aos representantes | Pedidos, Contratos (BID) |
| Bloqueios (produto / item) | Aviso ao PCP; etiqueta em Entregas, ficha do pedido e Portal › Acompanhar pedidos; histórico | Produtos, Pedidos |
| Portal › Pedir amostra / Pedir clichê | Engenharia de produto › Amostras / Clicheria (fila, painel, consulta) | Carteira do representante |
| Amostras / Clicheria | Custo pronto e conclusão → aviso ao representante (Minhas solicitações); clichê/faca concluído → Ferramental do cliente; valor do custo para a Central usar no orçamento | Solicitação do representante |

## Ligação com equipamentos da fábrica (plano)
- O sistema poderá receber dados de **máquinas** (velocidade, metros, caixas, paradas),
  **balança**, **leitores de código de barras / impressoras de etiquetas** e **sensores**
  instalados em máquinas antigas.
- Como o sistema fica na nuvem, um **pequeno computador na fábrica (gateway)** lê os
  equipamentos na rede local e envia os dados. No começo **só leitura** (o sistema não
  comanda as máquinas).
- Ordem sugerida: balança → código de barras e etiquetas → onduladeira → demais máquinas.
- Usos: Industrial › Reporte de produção e Manutenção automáticos, Pesagem sem digitação,
  faixa "Fábrica agora" da tela inicial com dados reais.
- Para começar será preciso a lista das máquinas (marca, modelo, ano, se têm CLP/IHM).
- Construir o sistema já preparado para receber esses dados.

## Segurança (regra de construção)
- Protótipo: só visual, dados fictícios.
- Sistema de verdade: dados e regras sensíveis **só no servidor**; a tela recebe só o que o
  usuário pode ver; permissões conferidas no servidor a cada ação; segredos (certificado
  digital, senhas de serviços, chaves) em cofre de segredos, nunca no código; senhas com hash;
  HTTPS; custos/margens/precificação nunca vão para a tela de quem não pode ver; auditoria de
  alterações sensíveis.
- **RLS (segurança por linha) no banco desde o início** (decidido): o próprio banco só devolve
  as linhas que cada um pode ver — separa as **empresas** (nenhuma vê dados de outra), a
  **carteira de cada representante** e as **comissões**. É uma segunda tranca, além da
  conferência no servidor.

### Segurança automática na construção (decidido)
- Gitleaks antes de cada envio de código e na checagem automática do GitHub; Opengrep e
  verificação de bibliotecas a cada mudança (falha grave barra); OWASP ZAP toda noite no
  ambiente de testes; revisão completa antes de cada versão
  (`docs/seguranca/checagem-de-seguranca.docx`).
- Testes automáticos de isolamento (empresa × empresa, representante × carteira, rota por ID).
- Validação de entradas no servidor, limite de tentativas de login, verificação em duas etapas
  obrigatória para administrador e TI, auditoria, backup criptografado com teste de restauração.

## Hospedagem (plano)
- **Decisão do usuário (15/12/2026): Supabase (banco e arquivos) + Vercel (site), região São Paulo**, na mesma
  conta do outro sistema do usuário (mv-everton), como projetos separados. Substitui o plano anterior
  (Render na construção → Google Cloud na produção).
- **Custo a mais do ERP:** ~R$ 60/mês na construção; ~R$ 150–400/mês com o primeiro cliente usando;
  ~R$ 900–1.500/mês no lançamento no mercado (banco maior + backup minuto a minuto), dividido entre os clientes.
- Travas de gasto ligadas (limite no Supabase e na Vercel), 2 etapas nas contas, segredos (certificado NF-e,
  SEFAZ) no cofre de segredos. Tarefas longas (NF-e, relatórios pesados) podem pedir um "trabalhador" à parte.
- Construído sem prender ao fornecedor (PostgreSQL comum, configurações fora do código), para poder mudar
  no futuro se o sistema crescer.


### Painel Sirion (busca + avisos) — 22/12
Botão no canto inferior direito de todas as telas, com o número de avisos pendentes; abre no centro (~80%) com o fundo embaçado. **Buscar** em forma de conversa: mensagem inicial explicando o que dá para encontrar; a pessoa pergunta do jeito dela (entende sinônimos e erros de digitação) e a resposta mostra o caminho com **Ir até a área** (o painel minimiza e a conversa continua de onde parou); relatório com Abrir/Imprimir/Baixar; não achou → Pedir ao suporte. **Avisos** estilo caixa de entrada (substitui o sino): pendente/visualizado, filtros por assunto, Abrir, Marcar como lido. **Follow-up:** lembrete todo dia ao representante a partir de 24 h úteis sem resposta; o supervisor da equipe recebe junto a partir de 48 h úteis (e no vencido); para só quando o cliente aceita ou recusa. Integrações: recebe avisos de todos os módulos (Central, PCP, Engenharia, SAC, Preços, Follow-up); entrega pedidos ao Suporte (Master).


### Plano do Follow-up (aba Plano do Sirion) — 22/12
Com o Follow-up aberto, o painel Sirion abre na aba **Plano**: quanto está parado (em aberto, parado 24 h+, vence esta semana, vencidos), o que isso representa (% da meta do mês, quanto deve virar pedido pela conversão, meta fechando metade, perda se vencerem), onde está parado (faixas, maiores clientes, ranking por representante) e o **plano de ação de hoje** (cobrar, decidir vencidos, conversar com representante) com Feito e Abrir; imprimível. Cada um vê o seu: representante só os dele, supervisor a equipe, Comercial/Diretoria a empresa toda. Também em Vendas › Relatórios › Plano do Follow-up. Integrações: lê Follow-up, Metas de vendas, histórico de vendas (faturado do mês) e equipes dos supervisores.


### WhatsApp do representante (mensagem pronta) — 22/12
Botão **WhatsApp** abre a conversa com o representante já com a mensagem escrita (cobrar orçamento parado, decidir vencido, conversar sobre a carteira, ou geral), usando o link do próprio WhatsApp, sem custo. Fica no Plano do Follow-up, no cabeçalho do orçamento no Follow-up e na ficha do representante; só para quem não é o próprio representante. Integrações: lê o celular do cadastro de Representantes; grava "conversa aberta" no histórico do orçamento. Envio automático pelo WhatsApp Business oficial (pago) fica para o fim.


### Mapa do Comercial em linhas (23/12)
`prototipo/mapa-do-comercial.html` (https://claude.ai/artifact/3UaddX1kGomiChUwrEPc58): 8 linhas (principal, Crédito do prospect, Negociação, BID → Contrato, Amostra e clichê, Orçamento rápido, Depois do pedido, SAC), cada parada com quem faz, onde e o que entrega; tabela comparando as linhas e tabela de integrações. Check-up de 23/12: 119 telas, 815 cliques, 0 erros.
