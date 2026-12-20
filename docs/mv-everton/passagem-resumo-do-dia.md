# Passagem para o chat do mv-everton: Resumo do dia com IA (20/12/2026)

Cole o texto abaixo no chat do repositório `mvmanager/mv-everton` (ramo `claude/postgres-supabase`).

---

Aula 1 de agentes (vinda do chat do ERP). Construir o **Resumo do dia** na Agenda/Demandas, como no protótipo
aprovado: https://claude.ai/artifact/MfcA6hQpymwMskMAh5gLKh (cópia do protótipo no repositório do ERP em
`docs/mv-everton/prototipo-resumo-do-dia.html`).

- **Gatilho:** todo dia às 7h de Brasília, tarefa agendada da Vercel (com `CRON_SECRET`).
- **O que lê:** para cada pessoa ativa de cada conta, as demandas atrasadas, que vencem hoje e aguardando retorno,
  **com as observações** (título, cliente, prazo e observações; nada de telefone ou e-mail). Separação por conta
  como sempre. O gestor recebe também o resumo da equipe.
- **IA:** API do Claude pelo SDK oficial `@anthropic-ai/sdk`, modelo **claude-sonnet-5-5** (decisão do dono:
  meio-termo de custo), esforço baixo, com o fallback de recusa ligado. Instruções fixas: português, no máximo
  10 linhas, prioridade de cada demanda (Urgente / Importante / Normal / Pode esperar) **com o porquê tirado da
  observação** e o próximo passo; para o gestor, juntar o que é parecido e mostrar quem está sobrecarregado; nunca
  inventar o que não está escrito; a IA só sugere, não muda nada.
- **Sem a chave (`ANTHROPIC_API_KEY`) ou se a API falhar:** o resumo sai montado pelo próprio sistema (contagens e
  ordem por atraso), sem a leitura da IA.
- **Guardar e mostrar:** um resumo por pessoa por dia (tabela nova, só acrescentar), no topo da Agenda, com
  "Ok, li" e "Ver atrasadas".
- **Testes:** separação entre contas, sem chave, falha da API, um por dia, nada de dado pessoal no texto enviado.
- **LGPD:** acrescentar a Anthropic na lista de fornecedores da política de privacidade.
- **Custo estimado:** ~R$ 16/mês para 4 pessoas em dias úteis (medir o real na primeira semana).
- **O dono faz:** conta em console.anthropic.com, limite de gasto (ex.: US$ 10/mês), chave guardada na Vercel
  (Production) como `ANTHROPIC_API_KEY`. Nunca colar a chave no chat.
- **Descartado pelo dono:** cobrança escrita pela IA, promessa vira lembrete (já existe "Agendar retorno") e passar
  demanda com um clique.
- Explique cada passo como professor, em linguagem simples. Mostre tudo em protótipo HTML navegável antes de construir.
