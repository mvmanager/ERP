# Aula 1 — O que é um agente de IA (e como fazer o primeiro)

## A ideia em uma frase
**Assistente** responde quando você pergunta. **Agente** trabalha sozinho: acorda na hora certa, busca as
informações, pensa, faz a tarefa e te avisa.

## As 4 peças de todo agente
| Peça | O que é | No nosso primeiro agente |
|---|---|---|
| 1. **Gatilho** | O que faz ele acordar | Todo dia às 7h (o "despertador" da Vercel) |
| 2. **Ferramentas** | O que ele consegue ler e fazer | Ler as demandas do Everton no banco; mandar a mensagem |
| 3. **Cérebro** | O modelo de IA (Claude) via API | Lê a lista e escreve um resumo: o que é urgente, por onde começar |
| 4. **Instruções** | As regras de como agir (o "prompt" fixo) | "Seja curto, em português, comece pelo mais atrasado, no máximo 10 linhas" |

Sem uma das peças não é agente: sem gatilho é só um chat; sem ferramentas a IA não enxerga nada; sem
instruções ela inventa o formato; sem cérebro é só um relatório comum.

## Regra de ouro (vale para todos os agentes)
1. **Nem tudo precisa de IA.** Buscar "quais demandas estão atrasadas" é uma conta exata: o sistema faz.
   A IA entra onde precisa **pensar ou escrever** (priorizar, resumir, sugerir).
2. **A IA não decide sozinha o que é sério.** Ela sugere; quem aprova é uma pessoa (dinheiro, cliente, contrato).
3. **Cada fábrica/cliente só vê o seu.** O agente usa as mesmas trancas de segurança do sistema.
4. **Custo com trava.** A API cobra por uso (centavos por resumo); a conta tem limite de gasto.
5. **A chave da IA fica no cofre** (variáveis da Vercel), nunca no código nem no chat.

## O primeiro agente: "Resumo do dia" do mv-everton
Todo dia às 7h, para cada pessoa que tem demandas: busca atrasadas, que vencem hoje e aguardando retorno →
o Claude escreve um resumo curto com a ordem sugerida → manda pelo canal escolhido.

**Decisões do dono:** canal (e-mail, WhatsApp ou aviso dentro do sistema), horário, quem recebe
(só o Everton ou cada operadora também) e se domingo/feriado manda.

## O que o vídeo promete e o que dá para fazer aqui
| Promessa do vídeo | Dá para fazer? |
|---|---|
| Agente que trabalha sozinho com horário | Sim (aula 1) |
| Agente que lê e resume e-mails | Sim, com a conexão do e-mail (Gmail) |
| Agente pesquisador que manda relatório diário | Sim |
| Atendimento no WhatsApp 24x7 | Sim, mas precisa da conta oficial do WhatsApp Business (aula 4) |
| IA embutida nos seus sistemas (vender para clientes) | Sim, é o que faremos nas aulas 2 e 3 |
| "Clones" que substituem um time / decidir investimentos sozinho | Exagero: o agente ajuda muito, mas precisa de supervisão |

## Decisões do dono (20/12)
- Canal: **dentro do sistema** (quadro "Resumo do dia" no topo da Agenda, com "Ok, li").
- Quem recebe: **cada pessoa o seu**; o gestor (Everton) recebe também o da equipe.

## Como vai ser construído (o "projeto" da aula)
1. **Gatilho:** tarefa agendada da Vercel todo dia às 7h de Brasília (10h UTC), com a senha `CRON_SECRET`.
2. **Ferramentas:** o sistema busca, para cada pessoa da conta, as demandas atrasadas, as que vencem hoje e as
   aguardando retorno (só título, cliente e data; nada de telefone ou e-mail). Separação por conta como sempre.
3. **Cérebro:** uma chamada à API do Claude por pessoa (modelo Claude Opus 5.5, esforço baixo, resposta curta).
   Sem a chave ou se a API falhar, o resumo sai do mesmo jeito, só que montado pelo próprio sistema (sem IA).
4. **Instruções fixas:** português, no máximo 10 linhas, começar pelo mais atrasado, sugerir a ordem do dia,
   nunca inventar demanda que não está na lista.
5. **Guardar e mostrar:** o resumo fica gravado (um por pessoa por dia) e aparece no topo da Agenda até a pessoa
   clicar "Ok, li".

**Custo estimado:** cerca de 1–2 centavos de dólar por resumo → poucos dólares por mês. Na conta da Anthropic
coloca-se um **limite de gasto** (ex.: US$ 10/mês).

**O que o dono faz:** criar a conta em console.anthropic.com, gerar a chave, colocar o limite de gasto e guardar a
chave na Vercel (Production) com o nome `ANTHROPIC_API_KEY`. LGPD: a Anthropic passa a tratar títulos de
demandas e nomes de clientes → entra na lista de fornecedores da política de privacidade.

## Decisão final da aula (20/12)
- Fica **só o Resumo do dia com IA (Claude Sonnet 5.5) lendo as observações** — mesmo curtas, podem ter algo
  importante que a pessoa esqueceria. Custo estimado: ~R$ 16/mês para 4 pessoas (dias úteis).
- Descartadas: cobrança escrita pela IA, promessa vira lembrete (o sistema já tem "Agendar retorno" e a equipe
  usa: 11 de 155 demandas com promessa, nenhuma sem data) e passar demanda com um clique.
- Lição: conferir nos dados se o problema existe antes de construir.
