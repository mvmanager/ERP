# ⚠️ ALERTA PARA UM CHAT NOVO (leia primeiro)

**Quando o usuário escrever só "início"** (ou "inicio"), ele está abrindo um chat novo — talvez de
outra conta — e quer continuar exatamente de onde parou. Faça, nesta ordem, sem pedir confirmação:

1. Leia este `CLAUDE.md` inteiro e o `README.md` (principalmente **"Telas desenhadas por dentro"**, as
   seções de **orçamento/Central/revisões/aceite/pedido/crédito** e **"Integrações entre módulos"**).
2. Dê uma olhada em `docs/fotos/` (as fotos mais recentes são as de número mais alto, 86–204) e, se
   precisar, em `prototipo/tela-inicial-e-comercial.html`, `prototipo/ideias-pedido.html` e
   `prototipo/ideias-solicitacao-orcamento.html`.
3. Responda em português, em linguagem de negócio, com: **onde paramos** (resumo curto) e **as
   perguntas que estão esperando resposta** (lista abaixo) — e siga daí.
4. Ao terminar cada entrega: commit na branch de trabalho **e na `main`** (regra do usuário).
   O protótipo é publicado com a ferramenta Artifact a partir de `prototipo/tela-inicial-e-comercial.html`
   (link antigo: https://claude.ai/artifact/66uQw2s1s3jbjdmCZGZpoV — de outra conta pode não abrir;
   nesse caso publique de novo e passe o link novo ao usuário).

**Decisão 15/12/2026 — duas entregas:** (1) **primeiro cliente = a empresa onde o usuário trabalha** (usa contabilidade e RH por fora): todos os módulos menos Contabilidade e Folha/Treinamento; **RH › Cargos e salários entra, feito por último** (Fase 7). (2) **Lançamento no mercado só depois de concluir Contabilidade e RH completo** (Fases 8–9; nada fica para nunca). Plano em `docs/plano-primeira-versao.md` (Fases 0 Alicerce · 1 Vender · 2 Fabricar · 3 Comprar e estocar · 4 Entregar e faturar · 5 Receber e pagar · 6 Qualidade e gestão · 7 Cargos e salários · 8 Contabilidade · 9 RH completo). Antes de entregar à empresa: combinar por escrito (advogado, INPI, proposta como fornecedor); dados reais da empresa só no sistema no ar, nunca no protótipo/repositório. Respondido 15/12: Ativo imobilizado vai com a Contabilidade; **entrega por partes: a empresa começa a usar quando a Fase 1 (Vender) ficar pronta**, as demais fases entram conforme ficam prontas. Pergunta aberta: enquanto só Vendas estiver no novo, como o pedido chega ao sistema antigo (arquivo ou digitação)? Antes de fechar a Fase 0 o usuário quer decidir a **hospedagem**: explicação publicada em https://claude.ai/artifact/L6kvgFTk4CBmbZur6HmAqj (cópia em `docs/hospedagem-explicacao.html`); **decidido: só Google Cloud São Paulo** (trocado depois, 15/12: Supabase + Vercel) (ver Hospedagem). **Trocado em 15/12: o ERP vai para Supabase + Vercel (São Paulo), na mesma conta do mv-everton, como projeto separado** (ver Hospedagem). Orientado de novo (15/12): trabalhar no projeto em casa, fora do horário, equipamento pessoal; INPI prova autoria mas não muda a titularidade; levar ao advogado (função diferente ajuda; cuidado com recursos da empresa e com o histórico do CRM Salute). **Outro sistema do usuário (`mvmanager/mv-everton`, 15/12): sai da Manus para Supabase + Vercel, os dois em São Paulo** (comparados Google, Render, Lightsail; usuário teme conta surpresa e quer simplicidade; ~R$ 260/mês aceito). Conversão MySQL → PostgreSQL + Vercel pronta e testada no ramo `claude/postgres-supabase` do mv-everton (só vai para a `main` dele no dia da virada); passo a passo em `docs/mudanca-para-supabase-vercel.md` de lá. **No ar em teste (15/12): https://mv-everton.vercel.app** — Supabase "MVmanager CRM" em São Paulo (grátis nos testes, Pro na virada), tabelas e pasta `arquivos` criadas, Vercel projeto `mv-everton` (teste Pro 14 dias) publicando o ramo `claude/postgres-supabase`; login do admin funcionou. **16/12:** Painel do Master no formato da tela inicial (sem barra lateral, cores do logo, "Voltar ao painel"); usuários: **ficha do usuário** + **"ver o sistema como"** (só leitura, 1 h) feitos; mudanças do banco aplicadas **sozinhas** a cada publicação (`scripts/migrar-banco.mjs`); escolhidos para depois: entrar com digital/rosto, avisos de acesso estranho, bloqueio com aviso, faxina 60 dias, resumo semanal (2 etapas para o Master ficou para depois); base de teste separada (2º Supabase grátis + Preview na Vercel) antes da virada. **Auditoria de segurança do mv-everton (16/12, usuário pediu que eu atue como especialista em segurança: corrigir o grave sem esperar, com teste provando):** 11 áreas do prompt dele; **áreas 1 (login/permissões) e 2 (isolamento entre empresas) feitas e corrigidas** no ramo da Vercel e na `main` da Manus (agenda por número de tarefa, fornecedor editável/listado entre empresas, produto em cliente alheio, pedido com produto/comprador/fornecedor alheio; trava de senha no banco, senha nova derruba aparelhos, sessão parada 7 dias cai); teste com banco real `server/isolamentoEntreEmpresas.db.test.ts` (TEST_DATABASE_URL; no código antigo 7 de 10 invasões passavam); fornecedor antigo sem dono continua valendo. **Área 3 (segredos e configuração) feita 16/12**: gitleaks limpo, nada secreto no navegador, tranca RLS + revogação anon/authenticated a cada publicação (`TRANCA_DO_BANCO` em `scripts/migrar-banco.mjs`), só produção migra o banco (Preview não), rota de tarefas só com CRON_SECRET e sem vazar erro, aviso de JWT_SECRET curto; usuário precisa: tirar ADMIN_INITIAL_PASSWORD da Vercel, conferir JWT_SECRET ≥ 32, tirar variáveis do banco do Preview. **Área 4 (validação de entrada) feita 16/12**: campos já tinham limite (4.000) e anexos bem protegidos; corrigido: texto maior que a coluna do banco dava erro 500 mostrando o comando SQL na tela → agora aviso de formulário e erro inesperado com frase genérica (`server/_core/erroSeguro.ts`, em todas as rotas); planilha do Relatório protegida contra fórmula do Excel (`safeCell`). **Área 5 (integridade) feita 16/12**: toda alteração grava tudo ou nada (`server/transacao.ts` + middleware `tudoOuNada` em `server/_core/trpc.ts`, login fora de propósito; provado em PostgreSQL e MySQL local — antes pedido com erro ficava sem itens); endereço de entrega: o usuário achou trava/aviso pouco prático → editar e excluir livres, ao excluir os pedidos deixam de apontar para ele (o pedido não mostra endereço; paletização fica no pedido); pendente: banco sem nenhuma chave estrangeira (0 ligações) → no dia da virada, procurar órfãos nos dados importados e criar as ligações. Ambiente ERP agora libera mv-everton.vercel.app. **Separação total entre assinantes conferida (16/12)** (Gestor = cliente/assinante do usuário; Operadores = funcionários dele; bloqueio só entre contas, dentro da conta tudo livre): achada brecha — cadastro antigo sem dono (fornecedor, categorias/serviços/andamentos de tarefa) aparecia para todas as contas → agora vira da conta que o usa (`server/adocaoSemDono.ts`, roda ao publicar; com 1 assinante tudo vai para ele) e cada conta vê só o seu, sem exceção; nome "Demonstração" reservado; nomes de usuário são únicos no sistema todo (🟢, aceito). Ramo b5a929f, main 48d171f (658 testes). **Área 6 (LGPD) feita 16/12**: Master ganhou "Baixar dados" (cópia .json de tudo da conta, sem senha; link 15 min, some em 24 h) e "Apagar todos os dados" (só conta inativa + digitar o nome; apaga tudo, inclusive equipe e arquivos; fica cadastro da conta e mensalidades); anexo/produto apagado apaga o arquivo; registro de acesso guardado 12 meses, sessão encerrada 30 dias, aviso lido 12 meses (`server/protecaoDeDados.ts`); rascunhos `docs/lgpd/politica-de-privacidade.md` e `acordo-de-tratamento-de-dados.md` (advogado revisar; faltam razão social/CNPJ/e-mail de privacidade). Perguntas ao usuário: mostrar ao Gestor quando o Master entra na conta dele? publicar a política no login depois do advogado? Ramo 0a060e5, main 7d223fc. **Área 7 (erros e registros) feita 16/12**: tela de erro em português sem código técnico (antes mostrava o rastro do programa em inglês); API responde frase curta em JSON (antes página HTML do servidor); registro do servidor guarda o comando do banco mas não os valores (nomes/e-mails) (`resumoParaORegistro` em `erroSeguro.ts`); acesso negado anotado com usuário/conta/rota; testes `server/errosERegistros.test.ts`. Usuário escolheu (b): **"Erros recentes" no Painel do Master feito** (quadrinho no painel + seção; erros inesperados e acessos negados anotados sozinhos, agrupados com contagem, pessoa e conta, "Resolvido", somem em 90 dias, teto 60/min; tabela `errosDoSistema` — na Vercel por migração 0002, na Manus criada ao iniciar com CREATE TABLE IF NOT EXISTS; `server/errosDoSistema.ts`; fotos em `docs/mv-everton/erros-*.png`). Sentry fica para quando a empresa começar a usar. Ramo 9c387ee, main e88c3fa. **Padrão de segurança do ERP criado (16/12)**: `docs/seguranca/padrao-de-seguranca-do-erp.md` — tudo do mv-everton vira regra do ERP. **Área 8 (testes) feita 16/12**: bibliotecas do site com falha conhecida 2 críticas + 26 graves → 0 (atualizadas; removidas bibliotecas e telas de modelo sem uso); checagem no GitHub a cada mudança e toda semana (`.github/workflows/verificacao.yml`: testes+tipos+montagem, invasão com PostgreSQL de verdade, Gitleaks no histórico inteiro + auditoria de bibliotecas, Semgrep) e Dependabot; **varredura** no teste de invasão chama todas as 182 funções do servidor logado na conta A com números da conta B (547 tentativas, nenhum vazamento, B intacta) — antes 80 de 97 rotas com número de cadastro não eram testadas; falsos alarmes do Gitleaks (senhas fictícias de teste) em `.gitleaksignore`. Ramo ed2aecb, main 6e17f29 (Manus: 661 testes, precisa `pnpm install`). **Área 9 (desempenho) feita 16/12**: teste de carga com banco cheio (`server/desempenho.db.test.ts`, também na checagem do GitHub); 16 índices (migração 0003; na Manus criados ao iniciar, `server/indicesDeDesempenho.ts`); agenda/hoje/disponibilidade/histórico buscam só o período no banco (antes a história inteira); Histórico e Pedidos (entregues/todos) com teto de 2.000 + aviso; lista leve `clients.opcoes` nas caixas de escolha (a lista completa ia em toda página); respostas comprimidas (9 MB → ~180 KB); telas baixadas só quando abertas (−41% no primeiro acesso); painel 219 → 17 ms; **achado de segurança**: aviso de orçamento vencido ia para usuário de OUTRA conta (número de representante usado como usuário) → corrigido, em lote, sem erro com duas abas, teste prova. Ramo acbfd20, main 6dc663d (Manus: 661 testes, `pnpm install`). Pendente 🟡: quadro de tarefas traz todas as abertas; ficha de clientes completa no Cadastro. **Área 10 (manutenção) feita 16/12**: 🔴 achado: o site da Manus publicava o script do editor visual da Manus, que aceitava ordens de qualquer site (inclusive gravar cookie) → provado que um site de fora trocava a sessão da vítima pela de outra conta; corrigido (script só no modo de edição, `apply: "serve"`; sessão com cookie de sessão duplicado não vale, `tokenDaSessaoNoCabecalho`); 55 arquivos e 33 bibliotecas sem uso removidos; ESLint (`pnpm lint`) na checagem (erro de React, import sem uso); testes com banco real cobrem 65% do servidor; regras escritas no CLAUDE.md do mv-everton. Ramo b0185af, main 62fbf82 (Manus: 661 testes, `pnpm install`). Pendente 🟡: formatar o código inteiro (Prettier) no dia da virada (antes geraria conflito entre as duas versões); 23 avisos de código sem uso. Pergunta ao usuário: marcar a virada (acabar com as duas versões). **Área 11 (publicação e recuperação) feita 16/12**: a Vercel publicava sem esperar os testes e já mexia no banco → agora a publicação roda tipos + testes (sem senha do banco) antes de tocar o banco; conferidor barra mudança no banco que apaga/renomeia/troca tipo e mudança já publicada não pode ser editada (`scripts/conferir-migracoes.mjs` + lista `scripts/migracoes-publicadas.json`) → voltar versão (Instant Rollback) sempre seguro; testes que apagam banco só aceitam banco local (`server/bancoDeTesteSeguro.ts`); 🟠 lembretes da agenda não sairiam na Vercel (ninguém chamava a rota) → agendador da Vercel a cada 5 min + faxina LGPD diária; vigia `/api/saude` (nas duas versões); cópia independente criptografada `scripts/copia-de-seguranca.sh` com restauração ensaiada (617.874 registros, 4 s/3 s, conferida, sistema aberto igual); cópias do Supabase não levam os arquivos; plano `docs/seguranca/plano-de-recuperacao.md`. Ramo 17dabd5, main b53246a (Manus: 662 testes). Usuário precisa: CRON_SECRET na Vercel (Production), monitor UptimeRobot, decidir onde fica a cópia independente. **Pacote final da auditoria entregue 16/12** (`docs/seguranca/pacote-final-da-auditoria.md` no mv-everton, ramo c9dd41d, main 91e9eea). **Auditoria concluída.** **Feito pelo usuário 16–17/12:** 2 etapas em Vercel/Supabase/GitHub/Google; variáveis da Vercel arrumadas (ADMIN_INITIAL_PASSWORD apagada, senhas só em Production, JWT_SECRET nova de 48, CRON_SECRET criada); teto de gasto Vercel US$ 30 além dos US$ 20 do plano, com e-mail + pausa + webhook para faixa amarela no Painel do Master (`server/avisoDeGasto.ts`, `VERCEL_SPEND_WEBHOOK_SECRET`; prova real só no 1º aviso); UptimeRobot (entrou com Google) vigiando `/api/saude` da Vercel a cada 5 min, e-mail testado. Falta: vigia do site da Manus (depois que publicarem a área 11), códigos de recuperação em papel, Supabase Spend Cap na virada. **Teste no ar como cliente (17/12)**: contas provisórias gestor/operadora na conta real (só leitura, 12 telas, média ~2 s, pior Agenda ~5 s, 0 erros; bloqueios da operadora certos) e na Demonstração (cliente, produto, pedido, tarefa, alterar, cancelar: 0,3–0,6 s cada); separação conferida; tudo apagado depois. Conta "Almir Lucas" (R$ 300, dia 10) sem mensalidade registrada → aviso de atraso para ela. **Lentidão no ar corrigida (17/12)**: telas presas em "Carregando…" com os dados reais → postgres.js com `max_pipeline: 1` (Supavisor trava com consultas em fila) + `query_timeout` 25 s, nada rodando depois da resposta (preparações na tarefa diária), conexões renovadas após a função parar, logo de login 3,2 MB → 44 KB; testado no ar com usuário Master temporário (apagado): 9 de 9 telas em 1–1,7 s. **Dados reais da Manus no Supabase (17/12, ~22h40 de Brasília)**: exportação da Manus de 16/12 22h19 (19.194 registros, 44 tabelas, 242 anexos) importada no Supabase via API de gerenciamento (token temporário nas configurações do ambiente) — contagem e conteúdo de cada tabela idênticos, anexos conferidos pelo tamanho; Master continua "admin" com a senha da Manus; poucos registros soltos antigos (testes de agenda, cliente de teste apagado) iguais aos da Manus; fornecedor "FVA" sem uso e 2 opções de andamento ficam só com o Master. Falta: usuário testar, apagar o token `mudanca-manus` no Supabase e o segredo do ambiente, decidir a virada (se ninguém usou a Manus depois das 22h19 de 16/12, esta importação já serve). **Telas mais rápidas (17/12, pedido do usuário antes de liberar ao cliente)**: Agenda 4,6 s → 0,9 s e demais telas 1,5–1,9 s → 0,9–1,1 s medindo dos EUA (do Brasil menos): avisos de atraso em lote e na tarefa de 5 min, login/permissões/conta/arquivo da tela em paralelo (ramo 2a503b8); conta provisória teste-gestor apagada; regras em "Telas rápidas" do padrão de segurança. **Demandas clique a clique (17/12)**: todo clique que grava (iniciar, concluir, agendar retorno, voltar, excluir, renomear, observação, criar) muda a tela na hora (0,1–0,3 s; antes 0,9–1,4 s), gravação confirmada em ~0,9 s dos EUA; Nova demanda e Agendar retorno abrem prontos (0,1 s; antes 0,9 s); ramo 5745f44; conta provisória teste-demandas e demandas de teste apagadas. **Domínio próprio no ar (17/12)**: **https://mvmanager.com.br** (Hostinger, válido até 2029) aponta para a Vercel (A @ 216.198.79.1; www → redireciona 308 para o principal; ALIAS da Manus apagado); cadeado ok, tela de entrada abre; mv-everton.vercel.app continua funcionando. Falta: trocar o UptimeRobot para mvmanager.com.br/api/saude; decidir se o .vercel.app redireciona. **Alarme de tentativa de invasão feito 17/12** (Painel do Master, as duas versões: faixa vermelha com ≥20 senhas erradas/hora ou ≥10 no mesmo usuário, ≥20 funções sem permissão/hora ou ≥10 da mesma pessoa; "Ciente" anotado na Auditoria; só volta com tentativas novas; `server/alarmeDeInvasao.ts`; foto `docs/mv-everton/alarme-de-invasao.png`; ramo 5277f7e, main 2203245). Falta: testar anexo, ligar 2 etapas na Vercel, limite de gasto; depois: exportar dados na Manus, importar, testar, domínio no Registro.br. **17/12: o mv-everton passou para um chat próprio** (abrir no repositório `mvmanager/mv-everton`, ramo `claude/postgres-supabase`; a passagem está no topo do CLAUDE.md de lá). Este chat volta a cuidar só do ERP. **Decidido (15/12): o ERP também vai para Supabase + Vercel** (estimativa: +R$ 60/mês na construção, +R$ 150–400 com a empresa usando, R$ 900–1.500 no lançamento, dividido entre clientes). Próximo: começar a **Fase 0 (alicerce do sistema de verdade)** em paralelo com o desenho das telas que faltam. **Fase 0 começou (17/12): Etapa 1 (alicerce) feita** em `sistema/` (React+Vite, tRPC, Drizzle, PostgreSQL; ver `sistema/LEIAME.md`): fábricas separadas por RLS de verdade (papel `erp_app` + `app.empresa` por transação; `naEmpresa`/`naPlataforma`; tabela sem `empresa_id` barra a publicação), login com trava no banco, sessão só com impressão digital, cookie `__Host-`, troca obrigatória da senha provisória, senha nova derruba aparelhos, 7 dias parada cai; painel do Master (criar fábrica + admin com senha provisória mostrada 1 vez, entrar na fábrica registrado no histórico, desativar, erros recentes); tela de entrada, tela inicial e áreas no visual do protótipo (fotos 205–211); erros seguros, cabeçalhos/CSP, saúde, faxina diária (cron), conferidor de migrações, montagem Vercel (portão de testes, banco só na produção), checagem no GitHub (`.github/workflows/verificacao.yml`) e Dependabot; 23 testes incluindo varredura de invasão (provado que pega vazamento plantado). **Centro de controle do Master feito (17/12, pedido do usuário: "um verdadeiro centro de controle")**: painel em quadradinhos com números ao vivo (Fábricas, Mensalidades, Chamados, Registro de ações, Erros, Segurança, Entradas e aparelhos, Comunicados, Saúde) → cada um abre a parte completa; ficha da fábrica (dados, contrato só do Master: plano/valor/vencimento/limite de usuários/contato/anotações, usuários com Ver como (só leitura, 1 h, faixa amarela, registrado na plataforma e na fábrica), Redefinir senha (provisória 1x, derruba aparelhos), Desconectar, Desativar, + Novo usuário (respeita o limite), últimas ações, chamados, LGPD baixar cópia/apagar tudo (só inativa + digitar razão social)); mensalidades (gerar do mês sem duplicar, marcar paga, atrasadas); registro de ações (todas as fábricas, filtros, teto 500 + aviso; aba "na plataforma (você)"); erros do servidor + da tela (enviados sozinhos, sem números/e-mails); segurança (alarme 20/10, "Ciente", senhas erradas com "não existe (robô?)", acessos negados); comunicados (todas ou uma fábrica, "Ok, li"); chamados (fábrica abre em Suporte › Chamados, Master responde/resolve); saúde (ms do banco, tamanho, versão). Tabelas da plataforma usam `fabrica_id` (fábrica não vê o contrato). Migração 0001; 35 testes; fotos 212–225. **Separação dos assinantes auditada (17/12)**: corrigido — erros do sistema e sessões tinham coluna da fábrica e por isso abriam para a própria fábrica (agora tabela da plataforma vale sempre "só plataforma"); ligações compostas (mensagem↔chamado, leitura↔usuário) na mesma fábrica (migração 0002); teste que conta o modo plataforma; varredura sem senha/sessão nas respostas; quadradinho **Separação dos assinantes** com 7 conferências ao vivo no banco (fotos 226–227); 39 testes. **4 extras do centro de controle feitos (17/12)**: Avisos (quadradinho + sino com contagem; tarefa a cada 5 min transforma chamado urgente, alarme de invasão, contrato a 30/7 dias do fim e mensalidade atrasada em aviso, uma vez só; e-mail opcional pelo Resend — falta o usuário configurar RESEND_API_KEY/AVISOS_EMAIL/AVISOS_REMETENTE na Vercel, ver `sistema/LEIAME.md`); gráfico Receita mês a mês (12 meses, recebido × previsto) em Mensalidades; Fim do contrato na ficha + etiqueta na lista; Versões publicadas (anotadas sozinhas na publicação + "o que mudou" escrito pelo dono). Migração 0003; 42 testes; fotos 228–232. **Preferência do usuário (20/12): tudo o que for mostrado para ele (ERP e mv-everton) vai num protótipo HTML navegável (Artifact), como o do ERP — não só fotos.** Protótipo do mv-everton começou em `docs/mv-everton/prototipo-resumo-do-dia.html` (https://claude.ai/artifact/MfcA6hQpymwMskMAh5gLKh). **Aulas de agentes** (o usuário pediu para eu ensinar como professor, em vez de comprar curso): `docs/aulas/`; aula 1 = Resumo do dia do mv-everton (decidido: dentro do sistema, cada pessoa o seu + equipe para o gestor; conclusão da aula: listar atrasadas não precisa de IA, a IA é camada opcional). **Decidido 20/12: fica só o Resumo do dia COM IA (Claude Sonnet 5.5) lendo as observações** (~R$ 16/mês na conta do Everton); descartadas pelo usuário: cobrança escrita pela IA, promessa vira lembrete (já existe "Agendar retorno": 11 de 155 demandas com promessa, 0 sem data) e passar com um clique. Construir no chat do mv-everton (31 mudanças novas lá). **Assunto do mv-everton encerrado neste chat (20/12):** o usuário levou para o chat do mv-everton com a mensagem `docs/mv-everton/passagem-resumo-do-dia.md`. **Daqui em diante este chat cuida só do ERP.** **Decidido 20/12: primeiro terminar o ERP inteiro; só depois escolher onde agentes/IA substituem ou ajudam** (muita coisa o próprio sistema faz com os dados, sem IA). **Hospedagem do ERP adiada (20/12):** a 2ª vaga grátis do Supabase (organização "mvmanager", plano gratuito, limite de 2 projetos ativos por pessoa) vai para **outro sistema do usuário (uma dentista, troca de serviço)**; o ERP segue construído e testado no banco local, mostrado no protótipo e em fotos, e só vai ao ar quando valer testar com as mãos (ex.: Fase 1 pronta) — aí Pro (~US$ 25 + ~US$ 10 por projeto extra) ou pausar um projeto. **Segurança de entrada desenhada (20/12, a pedido do usuário: "2 etapas para todos atrapalha a fábrica")**: protótipo `prototipo/seguranca-de-acesso.html` (https://claude.ai/artifact/FLzd1tYMVu3KYL28aibUgg): internos só em computador autorizado + rede da empresa (IP fixo), modo implantação 2 h, celular só para representantes e diretores (todos os outros internos, inclusive administradores, só computador), confirmação extra sem app (PIN/digital/rosto do Windows para administradores; digital/rosto do celular para diretores, só no 1º acesso e de novo só em situação estranha — decidido 20/12), representantes com região, fora do Brasil bloqueia, viagem impossível derruba; guia com o que pedir à empresa. **Falta o usuário aprovar.** Regras no padrão de segurança. **Tela de entrada (20/12)**: 3 desenhos para escolher em `prototipo/tela-de-entrada.html` (https://claude.ai/artifact/7m2kUP3JmTiDE9UJ27Rcqy): A Chapa ondulada (corte da chapa + formulário), B Fábrica ao amanhecer (cena + cartão de vidro, cumprimento pela hora), C Caixa com etiqueta (formulário é a etiqueta); com as situações (senha errada, criar senha, computador não autorizado, Windows, celular do diretor) e visão no celular. **Falta o usuário escolher.** **Quando o usuário pedir "a recomendação da dentista"**, passar `docs/recomendacoes-sistema-dentista.md` (dados de saúde = sensíveis; cópia por fora; limites do gratuito; padrão de segurança; termo com a dentista). Ideias de agentes guardadas para depois: preencher solicitação a partir de e-mail/PDF/foto, conferência da Central, prioridade do follow-up, resumo de crédito, sequência do PCP, RNC, falta de bobina, perguntas em português, resumo do dia por cargo. **Skills do projeto** em `.claude/skills/`: inicio, nova-tela, nova-tabela, entregar, fotos-do-sistema, auditoria-de-seguranca, conferir-separacao, publicar-prototipo. **Próximas etapas da Fase 0:** 2) 2 etapas (TOTP) + Usuários e permissões (perfis, árvore, exceções, ver como) + alarme de invasão; 3) cadastros-base + importar planilha; 4) no ar: usuário cria projeto Supabase "ERP" (São Paulo) e projeto Vercel (Root Directory `sistema`), variáveis DATABASE_URL/DATABASE_URL_MIGRACAO/CRON_SECRET/MASTER_SENHA_INICIAL.

**Onde paramos (08/12/2026):** novo fluxo aprovado pelo usuário: orçamento pronto vai para **Portal › Meus orçamentos** (imprimir, baixar PDF, enviar por e-mail; o documento leva só a quantidade solicitada, as outras faixas só na tela do representante; rodapé com Total e Total com IPI; fotos 175–176, 180–181) e todo pedido passa pela **Vendas › Pedidos › Aprovação de pedidos** (corrigir, devolver, aprovar → PCP/Crédito; fotos 177–179; README › "Fluxo do orçamento ao PCP"); **Suporte › Usuários e permissões feito** (Usuários: novo com senha provisória por e-mail, perfil + exceções por pessoa, ver o sistema como; Perfis e permissões: 10 modelos, ações Autoriza/Não autoriza, áreas Não vê/Vê/Edita, carteira, 2 etapas; árvore Módulo › Submódulo › Funcionalidade, Autoriza/Não autoriza em cada nível, no perfil e no usuário (exceção); submódulo não autorizado bloqueia tudo de lá; funcionalidades geradas sozinhas do menu; fotos 182–192; README › "Suporte › Usuários e permissões"); orçamento impresso só com a quantidade pedida + Total/Total com IPI (fotos 180–181); **Usuários e permissões aprovado pelo usuário (08/12)**; **Supervisores de vendas feito (08/12, falta o usuário ver)**: equipe por supervisor (1 por representante, passar/colocar), comissão com as duas opções (% sobre a equipe ou % por representante, ou não recebe), supervisor que também vende (liga cadastro de Vendedor interno), Aprovação de pedidos abre em "Minha equipe", quadro de comissão dos supervisores no Relatório (fotos 193–198; README › "Supervisores de vendas"); **Painel do supervisor feito (08/12, ideia aprovada, falta ver)**: Vendas › Follow-up › Painel do supervisor, 13 quadradinhos (orçamentos pendentes/fechados/vencendo/desconto, clientes sem comprar/comprando menos/prospects parados/com problema, pedidos/entregas, meta × real/comparativo/follow-up atrasado) com cobrar, agendar, transferir; prazos em Parâmetros de vendas (fotos 199–204; README › "Painel do supervisor"); **próximo: Prazos de pagamento, depois Metas de vendas** (lista de pendências de Vendas passada ao usuário em 08/12: 25 funcionalidades sem tela). Antes (01/12): cadastros de Vendas um por um — **Representantes feito** (lista, ficha, comissão, carteira/transferir, inativar; fotos 147–150; README › "Representantes"); meta opcional por empresa (Parâmetros de vendas › Metas: valor faturado R$ ou peso t; faturado automático das NF; fotos 151–153); padrões confirmados: externo (padrão 5%) e interno (salário fixo + % menor), comissão padrão por tipo em Parâmetros de vendas (fotos 154–155), 1 representante por cliente; **Áreas de vendas resolvido**: virou **Código** do representante (Cód. 15; o usuário NÃO quer o nome "área"), cliente herda do representante, antigo nome virou Região (fotos 156–157); janelas abrem no Grande, botão troca em 3 tamanhos Grande (quase tela toda, com brecha; foto 174) → Médio 78% → Pequeno 55% (foto 168), maior só esticando (fotos 158–159); letra menor: botão AA Pequena 82% (padrão)/Média/Grande, impressão não muda (fotos 162–163); fundo mais claro só dentro dos módulos/janelas (foto 164); item da solicitação em quadros 1 Medidas · 2 Material e acabamento · 3 Impressão · 4 Quantidade e preço · Obs (fotos 165–166), depois compactado em 2 linhas (foto 167); conferência da Central em quadros 5 Produção · 6 Formação do preço · 7 Preço por quantidade · 8 Comparação e conferência (foto 169), compactado em 3 colunas (foto 170); dados do cliente na Central recolhidos numa linha de resumo (foto 171); espaço proporcional à informação no item: impressão e obs. estreitos, medidas/material/quantidade largos (foto 172); tudo centralizado dentro dos quadros (foto 173); (outra conta, 04/12: Portal › Acompanhar pedidos agrupado por cliente, fotos 160–161); vídeos futuros: gravar já com a letra pequena; próximo: **Supervisores**, depois Prazos, Metas, Parâmetros de vendas. Antes (30/11): **protótipo limpo** (só dados fictícios; ver "Origem, propriedade e dados"); Follow-up em quadradinhos + vídeo demonstrativo narrado aprovado (modelo guardado). Antes disso (29/11): o usuário escolheu o **Modelo A** do pedido (documento formal) e ele já está
no protótipo (Vendas › Pedidos; fotos 96): sem linha de ICMS (preço já com ICMS), Total + Total com IPI,
sem nº de revisão, validade = data do pedido + 3 meses (parâmetro), observação única do orçamento com
**sigla** de quem escreveu. Também feito: **Buscar orçamento** (todas as revisões, qual está ativa; foto 95)
e **corte e vinco com preço automático** pela área aberta + 30 mm (fotos 97–98); IPI 15%; regras de chapa e
corte e vinco nas máquinas com faca (fotos 99–100); botão **"Chapa impressa?"** para o caso atípico (foto 101).
**Impressão (29/11):** orçamento e pedido imprimem em **A4 horizontal com fundo branco** (prévia + Imprimir; fotos 102–103); **nº do orçamento curto: "O-912"** (foto 104); **Calculadora de preço** em Vendas › Orçamentos (preço rápido sem cadastro, mesmo motor; markup parte por parte; fotos 105–106); **busca inteligente** monta o catálogo sozinha pelo menu (foto 107); **Política de preço** (Custos): edita o custo de tudo (insumos, hora máquina, hora homem) e as regras de preço; o que a coisa é fica com a área dona e aparece só para consulta (fotos 108–110; README › "Política de preço: quem cuida de cada coisa"); **Prospects e clientes com quadro de filtros** (começa vazia, Filtrar; imprimir lista e ficha só com permissão; fotos 111–114);
na tela o pedido segue nas cores do sistema.

**Perguntas esperando resposta do usuário:**
1. (Resolvido 29/11: pedido nas cores do sistema aprovado; impressão A4 horizontal branca e nº curto O-912 aprovados.)
2. (Resolvido: IPI = 15%.) (Resolvido: corte e vinco = C × L da caixa aberta + 30 mm de refile, preço e peso
   sobre essa área, enquadrado na bobina 850–1.600.) (Resolvido 29/11: corte e vinco
   nas impressoras com faca — Impressoras 2 e 3 2.150×1.150, Impressora 4 2.800×1.400 só sem impressão, Impressora 1 não;
   chapa/corte e vinco sem altura; chapa só sem fechamento e só onduladeira, limite 1.580×3.000.)
   **Falta**: o usuário vai passar as **outras máquinas de corte e vinco**.
4. **Prints do CRM Salute** da solicitação de **clichê** e de **amostra** (para montar no mesmo layout).
5. Aprovação da **Política de preço** (Controladoria › Custos; antes "Parâmetros do motor").
6. **Follow-up desenhado (29/11; versão atual = quadradinhos como módulos → faixa por representante → orçamento no layout original com aprovar/reprovar ao lado de cada item e dados gerais recolhidos + Relatórios, fotos 124–128; README › "Follow-up")**: todo orçamento enviado espera
   aprovação/reprovação POR ITEM; integrado ao aceite do Portal (parcial: sem resposta segue pendente);
   aprovar/reprovar direto no card (aprovado exige confirmação do cliente → Orçamentos aprovados);
   Observação não fecha. **O usuário precisa ver e aprovar.** Proposta original: uma tela só em Vendas › Follow-up
   (juntando "Atividades dos representantes"), fila Atrasados/Hoje/Próximos, entradas automáticas (orçamento
   sem resposta, cliente esfriando, prospect parado, pós-venda) + combinados manuais, "Registrar contato" que
   reagenda, histórico na ficha, resumo do supervisor, prazos em Parâmetros de vendas. Perguntas abertas:
   juntar as duas telas? quem cobra (representante, interno ou os dois)? quais automáticos? cadência
   (cobrar a cada quantos dias, quantas tentativas)?

7. **Vídeo demonstrativo** (30/11): aprovado; **modelo guardado** (seção "Modelo de vídeo demonstrativo") para um
   vídeo completo no futuro. (Resolvido 30/11: vencido **não fecha**, fica até ser tratado; aprova/reprova quem tiver
   permissão; **histórico de cada cadastro** (quem criou/alterou, antes → depois) + **Painel de controle** em Suporte, fotos 133–134.)
8. **Produtos (30/11):** painel em Engenharia de produto › Produtos + numeração **tipo + número** (CX/CV/CH/AC-00000) gerada sozinha; ficha com onde é usado e histórico (fotos 135–136).
9. **Conjuntos (30/11):** KIT + acessórios com códigos de 3 letras (SEP, TAB, CAL, DIV); preço e peso = soma dos componentes; montagem da colmeia por casa montada (casas/h + equipe); cliente vê só o preço total do conjunto; venda avulsa liga/desliga por empresa (fotos 140–143; README › "Conjuntos e acessórios").
10. **Mapa do Comercial** em `docs/comercial-mapa.md` (93 funcionalidades, 22 desenhadas). Próximo sugerido: cadastros
   e Parâmetros de vendas, alterar/cancelar pedido, Crédito, Atividades dos representantes.

**Depois disso:** tela de **Follow-up**, Operações e Consultas de Vendas; revisão geral de integrações.

---

# ERP para indústria de papelão — instruções para o Claude

## Ao iniciar uma conversa nova neste projeto

Antes de qualquer outra coisa, diga ao usuário onde o projeto parou e qual é o
próximo passo, com estas palavras (pode adaptar levemente):

> O protótipo da **tela inicial**, das **áreas de cada módulo** e do **Comercial › Vendas** está salvo
> aqui no repositório (`prototipo/tela-inicial-e-comercial.html`, link para ver:
> https://claude.ai/artifact/66uQw2s1s3jbjdmCZGZpoV, fotos em
> `docs/fotos/` e todas as decisões no `README.md`).
>
> O **mapa de funcionalidades** "no grosso" está fechado por enquanto: 24 das 31 áreas,
> ~308 funcionalidades, em `docs/mapa-de-funcionalidades.md` (decisões no `README.md`).
> Ficaram para depois: Pesagem, apontamentos do Reporte, RNC, FSC, RH (Folha e
> Treinamento), Suporte › Usuários e permissões e Gerencial › Relatórios.
>
> Agora estamos na fase de **construção**: desenhar cada tela por dentro e montar a base do
> sistema de verdade. Já desenhadas no protótipo: a **ficha de Prospects e clientes** (aprovada),
> **Pedidos** e **Comissões** (Vendas), o **Portal do representante** e todo o **fluxo do orçamento**:
> Solicitação de orçamento (layout "Ideia A", itens compactos, desenho da caixa) → **Central de
> orçamentos** (Comercial › Vendas, tela única: uma pessoa confere cliente, máquina, tinta e preço dentro
> da própria solicitação e envia) → aviso ao representante → follow-up. Por trás, **Parâmetros do motor
> de preço** (Controladoria › Custos), com o limite da tinta aprendido sozinho todo mês.
> Também: **orçamento de produtos já cadastrados** (Carteira → marcar produtos → gerar solicitação) e
> **revisões** de orçamento em aberto (Pedir alteração → motivo → Central vê antes → depois → nova revisão vigente).
> E o fechamento: **Cliente aceitou** (digita nº do orçamento + verificado por item + confirmação do cliente
> anexada; áudio opcional) / **Cliente recusou** (motivo) → **Vendas › Pedidos › Orçamentos aprovados** → Gerar pedido.
> Pendências com o usuário: **preço de corte e vinco pela área** (cliente passa área em m² ou medidas
> da chapa aberta? quantas máquinas de corte e vinco?), aprovação dos Parâmetros, prints do CRM Salute
> de **clichê e amostra**. Depois: tela de Follow-up, Operações, Consultas.
> Ver README › Telas desenhadas por dentro.
> Regra: o sistema atual é só referência de campos; o desenho é do nosso jeito.

**Regra (pedido do usuário, 28/11): tudo que for feito sobe também para a `main`** — o usuário pode
continuar de outra conta. Depois de cada entrega: commit na branch de trabalho, merge na `main` e push.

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
- **Regra: busca inteligente sempre atualizada** (pedido do usuário, 29/11, reforçado: "sempre que fizermos
  algo, atualiza ele"). A busca da tela inicial lê o menu (TOPICOS) sozinha; ao criar funcionalidade nova,
  dê descrição clara e sinônimos no campo `chaves` do item; se a tela tem partes internas (abas, quadradinhos,
  seções, listas prontas), cadastre cada parte em `subs` do item (`{ t, d, chaves, prep(box) }`, e a tela
  precisa ter `box._redesenha`) para a busca abrir direto nela. Conferir com um teste de busca a cada entrega.
- **Regra: Usuários e permissões sempre atualizado junto com a busca** (usuário, 08/12): módulos/submódulos saem de
  `MODULOS` e as funcionalidades saem do menu (`TOPICOS`) automaticamente — por isso todo item novo precisa estar no menu
  (com `t`, `d`, `chaves`). Botão/ação especial nova dentro de uma tela (aprovar, liberar, imprimir, ver custo…) entra na
  lista `ACOES` com o submódulo dono e é conferida com `pode('chave')`. Conferir a cada entrega: busca + tela de permissões.
- **Regra: listas de consulta começam vazias** (usuário, 30/11): telas de consulta (clientes, produtos e as próximas)
  abrem sem nada; a pessoa escolhe os filtros e clica em **Filtrar** (ou digita na busca); "Limpar filtros" volta ao vazio.
  Toda lista de consulta tem **Imprimir lista** (o que está filtrado, filtros no topo, A4 horizontal branca, com permissão).
- **Regra: histórico de cada cadastro** (decisão do usuário, 30/11 — NÃO é vigiar tudo o que o usuário faz). Toda
  tela que cria ou altera um cadastro (cliente, prospect, produto, material, orçamento, pedido, política, permissão)
  chama `registrar(tipo, cadastro, 'Criou'|'Alterou', [[campo, antes, depois]], onde)` e mostra na ficha o carimbo
  `carimbo(...)` "criado por / alterado por". Consulta em Suporte › Usuários e permissões › **Painel de controle**.
- **Regra: mapear integrações no ato.** Ao desenhar ou construir qualquer tela, anotar na
  mesma hora, na tabela "Integrações entre módulos" do README, o que ela recebe e entrega para
  outras áreas (de onde vem cada dado e para onde vai). Não deixar para depois.
- **Integrações entre módulos:** à medida que cada tela é desenhada, anotar no README
  (seção "Integrações entre módulos") o que ela recebe e entrega para outras áreas. Quando os
  módulos tiverem suas funcionalidades desenhadas, fazer uma **revisão geral de integrações**
  (pedido do usuário) para conferir que tudo se conecta e nada é digitado duas vezes.
- Todas as decisões de tela já aprovadas estão no `README.md`. Siga-as em telas novas
  (cores de papelão, módulos que abrem vazios, itens abrindo em janelas móveis etc.).

## Modelo de vídeo demonstrativo (aprovado pelo usuário em 29–30/11 — usar para o vídeo completo futuro)

O usuário aprovou o vídeo `docs/videos/demo-prospect-orcamento-ate-aprovacao.mp4` e pediu para **guardar este modelo**
para, no futuro, fazer um **vídeo completo do sistema**. Seguir exatamente este padrão:
- **Voz:** ElevenLabs, voz **"Beto"** (`xNGAXaCH8MaasNuo7Hr7`), modelo `eleven_multilingual_v2`, ajuste natural
  `stability 0.35 · similarity_boost 0.75 · style 0.35 · speaker_boost`. A chave do ElevenLabs **não fica no código**:
  pedir com `request_credential` (host `api.elevenlabs.io`, header `xi-api-key`) se não estiver no ambiente.
- **Roteiro por cenas** (`roteiro2.json`: id + fala), linguagem simples, cada cena = uma etapa; legenda com a fala na
  parte de baixo e etiqueta da etapa no canto ("1 · Representante…"); cursor visível que se move e clica.
- **Exemplo realista e completo:** usar caso de **prospect** quando fizer sentido (o representante informa os dados;
  Receita só preenche o público) e mostrar **onde cada pessoa consulta** (ex.: Minhas solicitações, PDF).
- **Imagem:** gravar em **1600×900** e ampliar para **1920×1080** (letra legível, quadro inteiro, sem bordas).
- **Ritmo sincronizado:** ensaio mede o tempo das ações de cada cena (`tempos2.json`) e a gravação estica esperas e
  digitação para ocupar ~90% da fala (fator 1×–3,2×). Conferir com folha de quadros e tabela "ações × fala".
- **Ferramentas:** Playwright (já instalado) grava; `montar2.py` junta as falas no tempo de cada cena (ffmpeg).
  Scripts e passo a passo em `docs/videos/roteiro/` e `docs/videos/LEIAME.md`.
- **Vídeo completo (futuro):** um capítulo por processo (orçamento → pedido → crédito → PCP → produção →
  expedição → faturamento/NF-e → financeiro), mesmo padrão, podendo juntar os capítulos num vídeo só.

## Origem, propriedade e dados (decisão do usuário, 30/11 — IMPORTANTE)

- Este sistema é um **produto próprio do usuário**, separado do emprego dele. O CRM Salute
  (`mvmanager/crm-salute`) foi feito pelo usuário **para a empresa onde ele trabalha, foi pago e é da empresa**.
- **Nada de código, regras ou dados do CRM Salute entra aqui.** O motor de preço e a calculadora de caixa serão
  **escritos do zero** no produto, a partir do conhecimento do ramo (não copiar o que está no CRM Salute).
  Não mexer/apagar nada no sistema da empresa.
- **Só dados fictícios e genéricos** (limpeza feita em 30/11): empresa "Indústria Exemplo", pessoas e clientes
  fictícios, máquinas "Impressora 1–4", qualidades no padrão genérico "onda-nº" (ex.: C-05, BC-02; mapa de/para
  não guardado no repositório), tintas "TIN-001…", custos e margens de exemplo. Nunca usar nome da empresa,
  custos reais, tabelas internas, clientes ou pessoas reais. Cada fábrica cadastra os seus valores na Política
  de preço.
- O usuário trabalha no projeto **fora do horário e no equipamento/contas pessoais** (orientação dada). Antes de
  apresentar à empresa: advogado (Lei 9.609/98, art. 4º), registro no INPI, proposta por escrito como fornecedor.
- Fotos antigas em `docs/fotos/` e os vídeos de 29/11 ainda mostram os dados anteriores; ao refazer, usar os
  dados fictícios.

## Segurança (regra de construção)

- **OBRIGATÓRIO (decisão do usuário, 16/12): toda a proteção feita no mv-everton vale para o ERP desde a primeira
  linha.** O padrão está em `docs/seguranca/padrao-de-seguranca-do-erp.md` (login/sessão, separação total entre
  fábricas, segredos, validação, tudo-ou-nada + chaves estrangeiras, LGPD, erros/registros, testes de invasão com
  banco real) com a **"Definição de pronto"** que toda tela/rota precisa cumprir. **A cada área nova da auditoria do
  mv-everton, acrescentar o aprendido nesse documento no mesmo dia.**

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

- **Decisão 15/12/2026 (trocada no mesmo dia pelo usuário): Supabase + Vercel, região São Paulo**, na mesma conta do
  mv-everton (equipe Vercel "MV Manager", organização Supabase do usuário), como **projetos separados** (banco e site
  próprios do ERP; dados do ERP nunca no banco do mv-everton). Antes era "só Google Cloud" (explicação antiga em
  https://claude.ai/artifact/L6kvgFTk4CBmbZur6HmAqj e `docs/hospedagem-explicacao.html`). Motivos: um lugar só, o
  usuário já sabe mexer, mesmas travas de gasto, Supabase já é PostgreSQL com RLS (tranca por empresa).
- **Custo a mais do ERP (dólar ~R$ 5,80):** construção (Fases 0–1) ~US$ 10/mês (2º banco pequeno; site no mesmo Vercel
  Pro); primeiro cliente (a empresa, 20–50 usuários) ~US$ 25–70/mês (banco maior); lançamento no mercado ~US$ 150–250/mês
  (banco médio/grande + backup "volta no tempo"/PITR), dividido entre os clientes. mv-everton sozinho: ~US$ 45/mês.
- **Travas de gasto:** Supabase com "spend cap" ligado; Vercel com limite em Spend Management e pausa; 2 etapas nas contas.
- **Cuidados:** tarefas longas (NF-e, relatórios pesados, programação da produção) podem passar do tempo-limite da Vercel →
  se precisar, um "trabalhador" pequeno à parte (~US$ 5–10/mês); certificado digital e chaves da SEFAZ no cofre de
  segredos (variáveis da Vercel/Supabase), nunca no código; XML das notas guardado 5 anos no armazenamento do Supabase.
- Construir sem prender ao fornecedor (PostgreSQL comum, Docker, configurações fora do código) para poder ir ao Google
  Cloud ou outro no futuro se crescer.
- Nada de Render da empresa: contas, domínio e GitHub sempre do usuário.
- Construir pensando nessa mudança: Docker, PostgreSQL, configurações fora do
  código e arquivos enviados num armazenamento separado.
