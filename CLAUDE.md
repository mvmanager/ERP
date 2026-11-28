# ERP para indústria de papelão — instruções para o Claude

## Ao iniciar uma conversa nova neste projeto

Antes de qualquer outra coisa, diga ao usuário onde o projeto parou e qual é o
próximo passo, com estas palavras (pode adaptar levemente):

> O protótipo da **tela inicial**, das **áreas de cada módulo** e do **Comercial › Vendas** está salvo
> aqui no repositório (`prototipo/tela-inicial-e-comercial.html`, link para ver:
> https://claude.ai/artifact/KrHFXtBn5s9YtySNMPGRM1, fotos em
> `docs/fotos/` e todas as decisões no `README.md`).
>
> O **mapa de funcionalidades** "no grosso" está fechado por enquanto: 24 das 31 áreas,
> ~308 funcionalidades, em `docs/mapa-de-funcionalidades.md` (decisões no `README.md`).
> Ficaram para depois: Pesagem, apontamentos do Reporte, RNC, FSC, RH (Folha e
> Treinamento), Suporte › Usuários e permissões e Gerencial › Relatórios.
>
> Agora estamos na fase de **construção**: desenhar cada tela por dentro e montar a base do
> sistema de verdade. Já desenhadas no protótipo: a **ficha de Prospects e clientes**
> (aprovada), **Pedidos** e **Comissões** (Vendas), o **Portal do representante** (com a
> Solicitação de orçamento) e a **Central de orçamentos** (Comercial › Vendas: uma pessoa confere
> cliente, máquina e preço montados pelo sistema; tinta por % padrão; Engenharia de produto só nas
> exceções).
> A Solicitação de orçamento ganhou o layout novo aprovado ("Ideia A", com desenho da caixa
> proporcional às medidas e os campos que o motor precisa).
> Também desenhados os **Parâmetros do motor de preço** (Custos; por empresa, com versões, histórico
> e "ver impacto"). Próximo: preço de **corte e vinco pela área** (aguardando respostas), aprovação
> dos Parâmetros e clichê/amostra (aguardando prints do CRM Salute).
> Ver README › Telas desenhadas por dentro.
> Regra: o sistema atual é só referência de campos; o desenho é do nosso jeito.

Depois disso, siga o que o usuário pedir. Quando o próximo passo mudar, atualize
esta seção para a conversa seguinte saber de onde continuar.

## Contexto

- Sistema de gestão (ERP) novo, feito do zero para indústria de papelão ondulado.
  Nome do produto ainda não definido (no protótipo não aparece nome, só o logo).
- O usuário fala português e não é programador: explique em linguagem de negócio,
  sem jargão técnico, e mostre as telas com fotos/prints quando mudar algo visual.
- Ele prefere ver e aprovar o visual no protótipo antes de construir de verdade.
- Níveis do sistema: **Módulo › Área › Tópico › Funcionalidade** (o usuário chamava
  funcionalidade de "característica"). As decisões ficam no `README.md` e o mapa completo
  em `docs/mapa-de-funcionalidades.md` (gerado a partir dos dados do protótipo).
- O usuário autorizou mover funcionalidades para o setor mais apropriado e avisar quando
  algo parecer fora do lugar.
- **Regra de desenho: telas compactas, sem espaço ocioso** (quadros e campos juntos, rótulos
  curtos, vários campos por linha). Vale para tudo.
- **Regra: mapear integrações no ato.** Ao desenhar ou construir qualquer tela, anotar na
  mesma hora, na tabela "Integrações entre módulos" do README, o que ela recebe e entrega para
  outras áreas (de onde vem cada dado e para onde vai). Não deixar para depois.
- **Integrações entre módulos:** à medida que cada tela é desenhada, anotar no README
  (seção "Integrações entre módulos") o que ela recebe e entrega para outras áreas. Quando os
  módulos tiverem suas funcionalidades desenhadas, fazer uma **revisão geral de integrações**
  (pedido do usuário) para conferir que tudo se conecta e nada é digitado duas vezes.
- Todas as decisões de tela já aprovadas estão no `README.md`. Siga-as em telas novas
  (cores de papelão, módulos que abrem vazios, itens abrindo em janelas móveis etc.).

## Origem e reaproveitamento

- O sistema atual da empresa é o CRM Salute (`mvmanager/crm-salute`). Daqui só se
  aproveita o **motor de precificação** do Novo Comercial (`shared/precificacao/`
  naquele repositório) e a calculadora de caixa (`shared/calculadoraCaixa.ts`).
- O resto é construído do zero neste repositório.

## Segurança (regra de construção)

- O protótipo é só visual, com dados fictícios; não tem segredo nem dado real.
- No sistema de verdade, **tudo que é sensível fica no servidor (back-end)**; a tela só recebe
  o que aquele usuário pode ver. A tela nunca é confiável: o servidor confere tudo de novo.
- Segredos (certificado digital NFe, SEFAZ, banco, e-mail, chaves de API) num cofre de
  segredos / variáveis de ambiente; **nunca** no código, no repositório ou no front-end.
- Senhas de usuário com hash forte; HTTPS sempre.
- Custos, margens e o motor de precificação rodam no servidor; o representante vê preço, nunca
  custo. Comissões: cada um recebe só a sua.
- Permissões (módulo, área, carteira do representante, campos editáveis) conferidas **no
  servidor** a cada leitura e gravação — não basta esconder botão.
- Histórico/auditoria de alterações sensíveis (preço, limite de crédito, comissão, permissões).
- **RLS (Row Level Security) no PostgreSQL desde o início** (decisão do usuário): segunda tranca
  no próprio banco. Obrigatório para **separar as empresas** (cada linha tem a empresa dona;
  nenhuma empresa vê dado de outra). Usar também para **carteira do representante** e
  **comissões**. Acesso de manutenção do TI separado e controlado.

## Checagem de segurança (pedido do usuário)

- **Quando o sistema estiver pronto** (antes de ir para os usuários) e a cada versão importante,
  fazer a checagem de `docs/seguranca/checagem-de-seguranca.docx` (versão texto: `.md`):
  Gitleaks → Opengrep (e Bandit se houver Python) → revisão atrás das falhas "banco sem tranca",
  "chave exposta", "input sem tratamento" e "rota entregando dado pelo ID", listando arquivo por
  arquivo e linha por linha → OWASP ZAP no ambiente de testes.
- Se o usuário pedir "o documento de checagem de segurança", enviar esse .docx.
- **Segurança desde o primeiro dia (pedido do usuário: o sistema terá muitos dados).** Na
  construção, deixar as ferramentas trabalhando sozinhas:
  - **Gitleaks** antes de cada commit (pre-commit) e na CI: segredo no código barra o envio.
  - **Opengrep** + auditoria de dependências (ex.: npm audit / Dependabot) na CI a cada mudança;
    falha grave ou biblioteca vulnerável barra o merge. **Bandit** se houver Python.
  - **OWASP ZAP** (baseline) toda noite contra o ambiente de testes, com relatório.
  - Revisão completa com o pedido do documento antes de cada versão.
  - **Testes automáticos de isolamento**: empresa A não vê dados da empresa B; representante não
    vê cliente de outro; rota por ID sem permissão devolve erro. Falhou, barra o merge.
  - Validação de toda entrada no servidor; limite de tentativas de login; **2 etapas (2FA)**
    obrigatório para administrador e TI; auditoria de ações sensíveis; backup automático
    criptografado com teste de restauração.

## Hospedagem (plano)

- Construção na Render (mesma conta do sistema atual), com dados fictícios.
- Migração para Google Cloud, região São Paulo, quando estiver pronto.
- Construir pensando nessa mudança: Docker, PostgreSQL, configurações fora do
  código e arquivos enviados num armazenamento separado.
