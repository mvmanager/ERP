# Onde paramos (29/12/2026) — ler primeiro

Folha curta para quem abre um chat novo. O histórico completo está no `CLAUDE.md`; as regras de cada tela, no `README.md`.
Ao fim de cada entrega, **atualizar esta folha** (ela substitui o que estiver mais antigo em outro lugar).

## 1. Pergunta para fazer primeiro ao usuário

Ele perguntou: *"O que acontece quando clica em liberar dia e fala que está liberado para produção?"* e pediu para
**refazer esta pergunta no chat novo**. Responder em linguagem simples e perguntar (com `AskUserQuestion`, pode marcar mais de uma):

**O que "Liberar o dia" faz hoje** (Industrial › PCP › Programação da onduladeira):
- Trava a ordem das OFs daquele dia: trocar o jeito de programar não mexe mais nelas.
- As OFs vão para o bloco "Liberadas para produção", com **Informar** (o que foi produzido) e **↩** (desfazer).
- O pedido passa de PCP para **Produção**, e o Comercial vê isso em Pedidos.
- Fica anotado no histórico.
- **Não** pede confirmação, **não** imprime e o **operador não recebe nada**.

**O que você quer que aconteça ao liberar?**
1. **Confirmar antes** (recomendado): resumo curto com quantas OFs, toneladas, bobinas e quem passa do prazo.
2. **Já abrir a folha para imprimir** (recomendado): ninguém imprime uma programação que não foi liberada.
3. **Tela do operador:** as OFs liberadas aparecem num tablet ao lado da máquina; ele começa, termina e informa ali.
4. **Deixar como está.**

**Defeito a corrigir junto, qualquer que seja a resposta:** ao desfazer a liberação (↩), o pedido continua como "Produção"
em vez de voltar para PCP. Código: `pcpLiberar` e o botão `data-pcp-volta` em `pcpEventos`.

## 2. Situação de cada parte

| Parte | Situação |
|---|---|
| **Comercial** (Vendas, Portal, Crédito) | Desenhado e conferido no protótipo. **O usuário ainda vai fazer a revisão final antes de aprovar** |
| **PCP › Onduladeira** | Quase fechada. Falta ele dizer se a folha impressa nova está boa e responder a pergunta acima |
| **PCP › Cartonagem e Acabamento** | Montadas no mesmo desenho da onduladeira. **Ele ainda não olhou**; quer fechar a onduladeira antes |
| **PCP › Pedidos a programar, Encaixe de urgência, Andamento, Carga, Parâmetros, Calendário** | Montadas; ele ainda não marcou aprovado, ajustar ou refazer |
| **Sistema de verdade** (`sistema/`) | Só o alicerce: entrada, painel do Master, usuários e permissões, filiais. **Nada do Comercial nem do PCP foi construído** |
| **Segurança de entrada** | Aprovada no protótipo; construir na Etapa 2b |

**Estratégia (22/12):** fecha um módulo no protótipo → usuário aprova → constrói no sistema → enquanto isso desenha o próximo.
**Não construir o Comercial no sistema antes da aprovação dele.**

## 3. Onduladeira: o que já foi decidido

- **Um expediente por vez:** 08:00 às 17:24, 1 h de almoço, segunda a sexta. Muda em "Mudar horário".
- **Por medida é o padrão**, subindo ou descendo. Também por onda, mais conjugação, por data e menor custo.
- **Tempos de troca (28/12):** bobina 15 min e onda 15 min, **ao mesmo tempo**. Cada empresa muda em PCP › Cadastros › Parâmetros de PCP.
- **Comparar opções:** tempo total, parada em trocas, papel perdido (refile + trocas), quem passa do prazo, quando termina, quais conjugadas.
- **Conjugado num bloco só (28/12):** faixa "Conjugado · OF A + OF B", uma linha por OF e o desenho da bobina.
- **Folha impressa só com o essencial (28/12):** um quadro por bobina; início, OF, qualidade, chapas, corte × largura, vincos,
  cliente, produto, medida interna e papéis. Letra de 12 pontos ou mais. O resto fica na tela.
- **Vincos:** aba · altura · aba, com 2 mm na onda simples e 4 mm na dupla (confirmados).
- **Conjugação:** mesma onda, mesmo corte e papel compatível.

As decisões que tomei sozinho, para ele confirmar, estão no `README.md` › "Industrial › PCP: motor de programação".

## 4. Trabalho humano na onduladeira (levantamento que ele pediu)

| Trabalho | Quando | Dá para diminuir? |
|---|---|---|
| Gerar a OF | Todo dia | Sim, sozinha quando o pedido é aprovado |
| Escolher o dia e o jeito, e montar | Todo dia | Em parte, abrindo com o último jeito usado |
| **Conferir papel e bobina no estoque** | Todo dia | Sim, com Materiais. **Maior falta de hoje** |
| Liberar e imprimir | Todo dia | Melhor continuar com uma pessoa |
| Informar o produzido | Cada OF | Sim, operador no tablet |
| Decidir atraso e encaixe de urgência | Quando acontece | Não |
| Cadastrar parada, feriado e horário | Quando muda | Não |
| Manter tempos de troca e composição dos papéis | Às vezes | Em parte, comparando com o tempo real |

**Três melhorias esperando ele escolher** (nenhuma feita), na ordem sugerida: 1) estoque de papel; 2) tablet do operador; 3) OF automática.

## 5. Outras perguntas abertas

1. A folha impressa nova está boa? A onduladeira fecha?
2. Aprovação final do Comercial.
3. Tempos que ainda são **exemplo**: troca de papel (3 min), corte e vinco (2), parar e retomar (5) e metros perdidos em cada troca.
4. Precisa de segundo turno? O almoço menor que 1 h depende de acordo com o sindicato.
5. Quais são as **outras máquinas de corte e vinco**?
6. Enquanto só Vendas estiver no sistema novo, como o pedido chega ao sistema antigo: arquivo ou digitação?
7. Vincos de meia caixa e de outros modelos ainda não existem.

## 6. O que vem depois, em ordem

1. Resposta sobre "Liberar o dia" → ajustar → fechar a onduladeira.
2. Ele olha a cartonagem, depois o acabamento e as outras telas do PCP.
3. Revisão final e aprovação do Comercial.
4. No sistema: Etapa 2b (segurança de entrada), Etapa 3 (cadastros-base), depois o Comercial (Fase 1).
5. Restante do Industrial, com Faturamento, NF-e e Expedição. Plano em `docs/plano-primeira-versao.md`.

## 7. Como ele gosta de trabalhar

- Não é programador: português simples, frases curtas, **exemplo concreto**. Muita informação o deixa perdido.
- Quer **ver no protótipo navegável**, sempre no **mesmo link atualizado**, e ajustar depois.
- Telas **abrem vazias**, letra **grande**, só o essencial, sem frase óbvia; cinza neutro com cobre só nos detalhes.
- Toda tela tem um jeito de **voltar**. A folha do operador precisa se explicar sozinha.
- Só dados **fictícios**. Nada do CRM Salute entra aqui.
- Cada entrega vai para o ramo de trabalho **e para a `main`**. Pull request só se ele pedir.
- Este projeto cuida **só do ERP**; o mv-everton tem chat próprio.

## 8. Onde está cada coisa

| O quê | Onde |
|---|---|
| Protótipo | `prototipo/tela-inicial-e-comercial.html` · link: https://claude.ai/artifact/GkW4m8ELy1hy7sbRaEgKyi |
| Mapa do Comercial em linhas | `prototipo/mapa-do-comercial.html` · https://claude.ai/artifact/3UaddX1kGomiChUwrEPc58 |
| Segurança de acesso | `prototipo/seguranca-de-acesso.html` · https://claude.ai/artifact/FLzd1tYMVu3KYL28aibUgg |
| Decisões de cada tela | `README.md` |
| Fotos | `docs/fotos/` (as últimas: 494 a 503, onduladeira) |
| Sistema de verdade | `sistema/` e `sistema/LEIAME.md` |
| Regras de segurança | `docs/seguranca/padrao-de-seguranca-do-erp.md` e `docs/seguranca/revisao-comercial.md` |
| Conferências automáticas | `docs/checkup/` |

**Atualizar o link do protótipo:** `get_artifact` com o código `7f8bf94e-8622-45b0-89f1-017b290fb1e9` para pegar a versão atual e
depois `publish_files` nesse mesmo código, com o arquivo servido como `index.html`. De outra conta pode não abrir: aí criar um novo
e trocar o link aqui, no `CLAUDE.md` e no `README.md`.

**Conferências do protótipo** (rodar sempre que ele mudar; podem rodar ao mesmo tempo):

```bash
NODE_PATH=$(npm root -g) node docs/checkup/checkup-pcp.js
```

```bash
NODE_PATH=$(npm root -g) node docs/checkup/checkup-comercial.js
```

Último resultado (28/12): PCP 280 certas e 0 erradas; Comercial 119 telas, 815 cliques e 0 falhas.
Também há `checkup-fluxo-1.js`, `-2.js` e `-3.js` (do pedido de orçamento ao PCP) e `checkup-busca.js` (busca do Painel Sirion).
