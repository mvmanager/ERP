# Padrão de segurança do ERP (obrigatório desde a primeira linha de código)

> Decisão do usuário (16/12/2026): **toda a proteção que fizemos no mv-everton vale para o ERP**, desde o
> início da construção. Este documento é a lista do que o ERP precisa ter. Nada aqui é "para depois".
> Ele nasce da auditoria de segurança do mv-everton (11 áreas). **A cada área nova da auditoria, o que for
> aprendido entra aqui no mesmo dia.**
>
> Como usar: cada tela, rota ou cadastro novo só está **pronto** quando cumpre a lista "Definição de pronto"
> (no fim) e tem os testes da seção 8.

Papéis no ERP:
- **Fábrica assinante (empresa)** = o cliente do usuário. É como o "Gestor" do mv-everton, e a separação é total.
- **Usuários da fábrica** = funcionários dela, com perfis (Usuários e permissões, já desenhado).
- **Master/suporte da plataforma** = o usuário (dono do produto).
- **Representante** = vê só a carteira dele, nunca custo.

---

## 1. Login, sessão e permissões
*Aprendido no mv-everton: trava de tentativas no banco, senha nova derruba os outros aparelhos, sessão parada cai sozinha.*
- Senha só embaralhada (bcrypt, custo ≥ 12, ou argon2). Senha mínima forte com o mesmo aviso na tela e no servidor.
- **Trava de tentativas no banco** (não na memória do servidor: na Vercel cada pedido pode cair num servidor
  diferente). Bloqueia por usuário e por IP, com espera crescente.
- Mensagem de login sempre igual ("Usuário ou senha inválidos"): não revela se o usuário existe.
- Toda sessão é registrada no banco (aparelho, cidade, última atividade). **Trocar a senha derruba os outros
  aparelhos**. Botão "desconectar todos" na ficha do usuário. **Sessão parada há 7 dias cai sozinha.**
- Cookie de sessão: `HttpOnly`, `Secure`, `SameSite`; segredo de assinatura (JWT_SECRET) com 32+ caracteres
  (o sistema avisa se for curto).
- **Confirmação extra sem app de código** (decisão do usuário, 20/12): administradores da fábrica usam só computador e confirmam com **PIN, digital ou rosto do Windows** (chave de acesso/passkey) a cada 30 dias; **diretores** (poucos) e o Master confirmam com a digital ou o rosto do aparelho. Celular só para **representantes e diretores**; nenhum outro interno, nem administrador, usa celular. Para os demais: **computador autorizado + rede da empresa** (ver "Segurança de entrada" no fim). Extensão de código no navegador não é aceita (senha e código no mesmo computador).
- Primeiro acesso e senha redefinida: **troca obrigatória** da senha.
- Permissão conferida **no servidor em toda leitura e gravação** (módulo, submódulo, funcionalidade, ação,
  carteira do representante). Esconder botão não conta.
- "Ver o sistema como" (já desenhado no ERP): **só leitura**, vence sozinho (1 h) e fica registrado.
- O Gestor/administrador da fábrica só administra usuários **da própria fábrica**, nunca de outra, e nunca o Master.

## 2. Separação total entre fábricas (o mais importante)
*Aprendido: no código antigo do mv-everton 7 de 10 tentativas de invasão entre contas passavam; cadastro "sem dono" aparecia para todas as contas.*
- **Toda tabela de dados tem a coluna da empresa dona, obrigatória (NOT NULL)**. Não existe cadastro "sem dono"
  nem "compartilhado". O que é da plataforma (catálogo geral) fica em tabela própria, só de leitura para as fábricas.
- Todo acesso por número (ID) filtra **pelo número E pela empresa** ao mesmo tempo. Se não for da empresa,
  responde "não encontrado" (nunca "proibido", que revela que existe).
- Ao gravar algo que aponta para outro cadastro (pedido → cliente, produto, comprador, fornecedor, representante,
  endereço), o servidor confere que **cada um** é da mesma empresa. Foi assim que o mv-everton deixava fazer pedido
  com produto de outra conta.
- **RLS no PostgreSQL** em todas as tabelas (segunda tranca), aplicado sozinho a cada publicação, com os papéis
  públicos do Supabase (anon/authenticated) sem acesso nenhum.
- Mensagens de "já existe" não revelam dado de outra empresa (ex.: nome repetido só conta dentro da própria empresa).
- Nomes reservados da plataforma (ex.: conta de demonstração) não podem ser usados por uma fábrica.
- **Dentro da fábrica, liberdade total**: a separação é só entre fábricas (o usuário reforçou: o cliente precisa de
  autonomia para alterar o que é dele).

### Filiais (unidades) — terceira tranca (decisão do usuário, 21/12)
- Árvore: Plataforma (Master) › Fábrica (assinante) › Unidades (matriz + filiais, só o Master cadastra) › Usuários (o administrador escolhe quais unidades cada um vê: todas ou uma a uma) › Carteira.
- **Cadastros** (clientes, produtos, representantes, preços) são da fábrica inteira: só `empresa_id`.
- **Movimento** (estoque, produção, pedidos, NF-e, contas a pagar/receber) tem `empresa_id` **e** `unidade_id` (ligação composta com `unidades`). Toda tabela com `unidade_id` ganha sozinha a terceira tranca no banco (`app.unidades`, ver `servidor/banco/tranca.ts`); tabela com `unidade_id` sem `empresa_id` barra a publicação. Exceção contada: `usuario_unidades` (diz quem vê o quê).
- Toda função de fábrica (`naFabrica`) liga a tranca com as unidades da pessoa (`trancarNasUnidades`); o seletor da barra escolhe uma delas e é conferido no servidor (`exigirUnidade`). Teste: `testes/unidades.db.test.ts` prova que a pessoa da filial não vê o movimento da matriz.

## 3. Segredos e configuração
- **Certificado digital A1 da fábrica (e-CNPJ, para SEFAZ e NF-e):** guardado só no cofre do servidor, criptografado, com a senha separada; nunca na tela, no navegador nem no repositório; o da matriz serve às filiais; aviso 30 dias antes de vencer. Serviço de consulta de reserva com chave no cofre e cobrança por consulta (decisão 21/12; ligar só no fim).
*Aprendido: senha fixa do admin escrita no código, rota de tarefas sem senha, variáveis do banco valendo no ambiente de teste.*
- Nenhum segredo no código, no repositório, no navegador ou no chat: certificado digital da NF-e, senha da SEFAZ,
  banco, e-mail, chaves de API ficam só nas variáveis da Vercel/Supabase.
- **Gitleaks** antes de cada envio e na checagem automática do GitHub.
- Nada secreto vai para a tela: conferir que o pacote do navegador não leva chave nenhuma (só a pública do Supabase,
  que sem RLS liberado não abre nada).
- Senha inicial do Master vem de variável (ou é sorteada e aparece uma vez), com troca obrigatória.
- Rotas de tarefas agendadas só com senha própria (CRON_SECRET) comparada com segurança, sem mostrar erro.
- **Só a produção mexe no banco de produção**: o ambiente de teste (Preview) tem banco próprio.
- Cabeçalhos de segurança em todas as respostas (HSTS, nosniff, anti-clickjacking, CSP), sem anunciar a tecnologia.

## 4. Validação do que entra
*Aprendido: texto maior que a coluna do banco dava erro mostrando o comando SQL na tela; planilha exportada podia carregar fórmula maliciosa.*
- Todo campo validado no servidor (tipo, tamanho máximo igual ao da coluna, faixa de números, datas).
- Erro do banco por culpa do que foi digitado vira **aviso de formulário em português**, nunca o comando do banco.
- Toda exportação para planilha (CSV/Excel) protege contra fórmula (`=`, `+`, `-`, `@`, tab no início da célula).
- Arquivos enviados: tipo e tamanho conferidos no servidor, nome limpo, pasta por cadastro, nunca abrir arquivo
  pelo caminho que o usuário mandou. Download só por **link temporário (15 min)**, nunca endereço público.
- XML de NF-e e arquivos de banco (retorno de boleto, OFX) lidos com leitor seguro (sem entidades externas).

## 5. Integridade dos dados
*Aprendido: pedido com erro no meio ficava gravado sem itens; banco sem nenhuma ligação entre tabelas.*
- **Toda alteração grava tudo ou nada** (transação automática em toda gravação; o login fica fora para a tentativa
  errada ficar registrada).
- **Ligações entre tabelas no banco (chaves estrangeiras) desde o primeiro dia**, com a regra do que acontece ao
  apagar (impedir, ou deixar de apontar).
- Números que não podem repetir (nº do pedido, nº do orçamento, nº da NF) garantidos pelo banco, por empresa.
- Valores em dinheiro em tipo decimal exato, nunca número "quebrado".
- Mudanças do banco só **acrescentam**, são testadas localmente e aplicadas sozinhas a cada publicação.

## 6. LGPD
*Aprendido: não havia como entregar nem apagar os dados de um cliente que sai; registros de acesso e arquivos ficavam para sempre.*
- Papéis: a fábrica é **controladora** dos dados que cadastra; a plataforma é **operadora**. Contrato com o
  **acordo de tratamento de dados** (modelo em `mv-everton/docs/lgpd`, adaptar com o advogado).
- **"Baixar dados"** (cópia completa da empresa, sem senhas) e **"Apagar todos os dados"** (fim de contrato,
  só com a empresa inativa e digitando o nome; apaga inclusive arquivos) no painel do Master.
- Arquivo apagado no sistema é apagado também do armazenamento.
- Prazos de guarda automáticos: registro de acesso 12 meses (Marco Civil pede 6), sessões encerradas 30 dias,
  avisos lidos 12 meses, erros 90 dias. **Exceção fiscal**: NF-e/XML e livros fiscais 5 anos (lei), mesmo após o
  fim do contrato, guardados à parte e explicados no contrato.
- Política de privacidade e lista de fornecedores que tocam nos dados (Supabase, Vercel, SEFAZ, bancos, e-mail).
- Não pedir dado sensível sem necessidade. **RH (Folha, Fase 9) tem CPF, salário, saúde**: tranca extra por
  perfil, registro de quem abriu, e mais cuidado no "ver como".
- Avaliar mostrar à fábrica quando o suporte da plataforma entrou na conta dela (pergunta em aberto no mv-everton).

## 7. Erros e registros
*Aprendido: tela de erro mostrava o código do programa; registro guardava nome e e-mail de cliente; ninguém era avisado.*
- Tela de erro em português, sem detalhe técnico ("Algo deu errado nesta tela. Recarregue…").
- API responde frase curta, nunca a página técnica do servidor; erro inesperado vira "Não foi possível concluir
  agora", e o detalhe vai só para o registro.
- **Registro nunca guarda o que foi digitado** (só o tipo de erro, o código e onde aconteceu).
- **Acesso negado fica anotado** (quem, de qual empresa, onde).
- **"Erros recentes" no painel do Master** desde o início (agrupado, contagem, "Resolvido", 90 dias, teto por minuto).
- **Histórico de cada cadastro** (regra do ERP já existente) e auditoria de ações sensíveis: preço, custo, limite de
  crédito, comissão, permissões, NF-e emitida/cancelada.

## 8. Testes automáticos (barram a mudança se falharem)
*Aprendido (área 8 do mv-everton, 16/12): 80 de 97 rotas que recebem número de cadastro não estavam no teste de
invasão; as bibliotecas do site tinham 2 falhas críticas e 26 graves conhecidas; o histórico antigo do repositório
tinha senhas de teste que só uma versão nova do Gitleaks pegou.*
- **Teste de invasão com banco de verdade** (PostgreSQL): cria duas fábricas e, logado na A, tenta ler, alterar e
  apagar dados da B por todos os caminhos.
- **Varredura automática de TODAS as funções do servidor**: o teste lê a lista de rotas do próprio sistema, monta os
  dados de entrada a partir da validação de cada uma (todo campo que é número de cadastro recebe um número da fábrica
  B) e chama cada função logado na A. Passa só se nenhuma resposta ou erro contiver o dado marcado da B e se a B
  continuar idêntica (foto antes/depois). Assim **rota nova entra no teste sozinha** — ninguém precisa lembrar.
- Representante não vê cliente de outro nem custo; usuário sem permissão recebe recusa no servidor.
- Testes de "tudo ou nada", campo grande demais, exportação de planilha, apagar empresa inteira sem tocar nas outras.
- **Checagem no GitHub a cada mudança e toda semana** (`.github/workflows/verificacao.yml`), com 4 trabalhos:
  1. testes + conferência de tipos + montagem do site;
  2. invasão entre empresas com PostgreSQL de verdade (inclui a varredura);
  3. Gitleaks no **histórico inteiro** (versão fixada; falso alarme só por impressão digital em `.gitleaksignore`,
     com o motivo anotado) + `pnpm audit --prod --audit-level high` (biblioteca do site com falha grave barra);
  4. revisão de código (Semgrep/Opengrep com regras abertas, gravidade ERROR barra).
- **Dependabot** semanal (bibliotecas, em grupos) e mensal (ações do GitHub); atualizar logo, não acumular.
- Correção de biblioteca indireta por `overrides` no `package.json` com versão mínima, nunca versão travada antiga.
- Apagar código de modelo/demonstração que não é usado (menos bibliotecas = menos falhas).
- OWASP ZAP toda noite no ambiente de teste (quando o ERP tiver ambiente de teste no ar).

## 9. Desempenho (com anos de dados, não só no primeiro dia)
*Aprendido (área 9 do mv-everton, 16/12): com o banco cheio (4 contas × 2.000 clientes, 25 mil pedidos, 12 mil
tarefas, 40 mil registros de histórico) a agenda buscava a história inteira para mostrar uma semana, o histórico
mandava 9 MB ao navegador, "Pedidos › Todos" mandava 14 MB, a lista completa de clientes era baixada em toda página
e nenhuma tabela grande tinha índice pela empresa. Na Vercel, resposta acima de 4,5 MB **quebra a tela**. E o aviso de
orçamento vencido usava o número do representante como se fosse número de usuário: ia para gente de OUTRA conta.*
- **Índice em toda coluna de empresa e em toda coluna de ligação** (cliente, produto, pedido, usuário), mais
  (empresa, data) nas tabelas que crescem (pedidos, histórico, agenda, ocorrências). PostgreSQL não cria sozinho.
- **Filtro e período vão para o banco**, nunca "busca tudo e separa no servidor". Tela de agenda pede a semana;
  relatório pede o período; histórico pede o período.
- **Toda lista que cresce para sempre tem teto** (ex.: 2.000 linhas) **e a tela avisa** "mostrando os mais recentes,
  use os filtros". Listas de consulta do ERP já começam vazias (regra do protótipo) — manter.
- **Caixas de escolha usam lista leve** (só id e nome), nunca a ficha completa de todos os cadastros.
- **Nada de uma consulta por linha** (N+1): buscar em lote (`inArray`) e agrupar com mapa; gravar em lote.
- Rotina disparada ao abrir a tela (ex.: conferir vencidos) roda **em lote, com teto e à prova de duas abas**
  (`on conflict do nothing`); de preferência vira tarefa agendada no servidor.
- **Respostas comprimidas** (gzip) e **telas baixadas só quando abertas** (o primeiro acesso baixa ~40% menos).
- **Número de cadastro nunca é trocado por outro tipo** (representante ≠ usuário): aviso e e-mail vão para o usuário
  ligado, conferido como da mesma empresa e ativo.
- **Teste de carga na checagem automática**: enche o banco com anos de dados de várias empresas, chama todas as
  consultas e falha se alguma passar de 1,5 s; o relatório mostra tempo e tamanho de cada uma.

## 10. Manutenção (código que dá para mexer sem quebrar)
*Aprendido (área 10 do mv-everton, 16/12): o site publicado na Manus levava um script de 367 KB do editor visual da
Manus que aceitava ordens de QUALQUER site, inclusive "grave este cookie"; com isso um site de fora conseguiu trocar a
sessão da vítima pela de outra conta (ela continuava trabalhando, mas dentro da conta do atacante). Também havia 55
arquivos e 33 bibliotecas sem uso, 83 restos de código e linhas de até 2.300 caracteres.*
- **Nenhum script de terceiros no site publicado.** Ferramenta de edição/depuração só no modo de desenvolvimento.
  Conferir a cada versão: o HTML publicado só carrega os nossos arquivos.
- **Sessão com dois cookies de sessão não vale** (truque de "plantar" um segundo cookie com caminho mais específico).
  No ERP, cookie de sessão com prefixo `__Host-` (só HTTPS, caminho `/`, sem domínio) desde o início.
- Nada de código, tela ou biblioteca sem uso: a checagem roda `knip` de tempos em tempos e o revisor automático
  (ESLint) barra **erro de React (hook fora de ordem)** e **import sem uso**.
- Código formatado sempre (Prettier) e linhas curtas: telas escritas em uma linha só não dão para revisar.
- Cada versão do sistema numa base só (o mv-everton tem duas, MySQL e PostgreSQL, e toda correção é feita duas
  vezes): no ERP, um ramo principal e um ambiente de teste, nunca duas versões vivas.
- Regras de manutenção escritas no próprio repositório (`CLAUDE.md`) para quem mexer depois.
- Medir quanto o teste cobre: no mv-everton, 65% do servidor roda nos testes com banco real; no ERP, meta ≥ 70%.

## 11. Publicação e recuperação
Aprendido no mv-everton (16/12/2026; plano completo lá em `docs/seguranca/plano-de-recuperacao.md`):
- **Portão na publicação:** a Vercel publica assim que recebe o código, sem esperar a checagem do GitHub. Por isso a
  própria publicação roda tipos + testes **antes** de tocar o banco; falhou, o site no ar não muda. Os testes rodam
  sem nenhuma senha do banco (nunca encostam na produção).
- **Banco só acrescenta** (tabela, campo opcional ou com padrão, índice). Um conferidor barra na publicação o que
  apaga, renomeia, troca tipo, exige campo novo sem padrão ou mexe em registros; só passa com aprovação escrita no
  arquivo ("-- aprovado: quem, data, cópia feita"). Mudança já publicada nunca é editada nem apagada (lista com a
  impressão digital de cada uma). Assim **voltar à versão anterior (Instant Rollback da Vercel, 1 min) é sempre
  seguro** — o programa volta, o banco não precisa voltar.
- **Testes que apagam o banco** só aceitam banco local (o endereço do Supabase é recusado antes de qualquer comando).
- **Tarefas com hora marcada** no agendador da Vercel (com senha `CRON_SECRET`), nunca dependendo do servidor
  "ligar": no mv-everton os lembretes da agenda simplesmente não sairiam na Vercel (ninguém chamava a rota) e a
  faxina da LGPD só rodava quando o servidor ligava.
- **Vigia de saúde** `/api/saude` (site + banco, sem detalhe, sem cache) + monitor externo gratuito (UptimeRobot)
  que avisa o dono antes do cliente.
- **Cópias:** Supabase Pro (diária, 7 dias) + PITR no lançamento; **as cópias do Supabase não levam os arquivos
  (anexos)** nem sobrevivem à perda da conta → cópia independente **criptografada** (age; chave secreta só com o
  dono, fora do sistema), restauração **só em banco novo e vazio**, tudo ou nada, conferência de registros tabela
  por tabela e `ANALYZE` depois. Ensaio de restauração a cada 3 meses (no mv-everton: 617.874 registros copiados
  em 4 s e restaurados em 3 s, sistema aberto igual).
- **Plano escrito** para: versão quebrada (rollback), site fora (saúde → status Vercel/Supabase), dado apagado
  (histórico → cópia em banco novo), suspeita de invasão (trocar senha do banco, `JWT_SECRET` derruba todas as
  sessões, `CRON_SECRET`, chaves; avisar advogado/ANPD se vazou dado pessoal).
- Já decidido: limite de gasto ligado (Supabase e Vercel), 2 etapas nas contas, ambiente de teste separado.
- **No ERP**, as notas fiscais (XML) têm guarda obrigatória de 5 anos: entram na cópia independente desde o início.

---

## Definição de pronto (vale para cada tela/rota/cadastro do ERP)
- [ ] Toda leitura e gravação filtra pela empresa e confere a permissão no servidor.
- [ ] Todo cadastro ligado que chega na gravação é conferido como sendo da mesma empresa.
- [ ] Campos validados no servidor com o mesmo tamanho do banco; erro vira aviso em português.
- [ ] Gravação em "tudo ou nada"; ligações entre tabelas criadas no banco.
- [ ] Cria/altera → `registrar(...)` no histórico; ação sensível → auditoria.
- [ ] Arquivos: tipo/tamanho conferidos, link temporário, apagado junto com o registro.
- [ ] Exportação de planilha protegida contra fórmula.
- [ ] Nenhum dado pessoal no registro de erros.
- [ ] Rota incluída no teste de invasão entre fábricas (banco real) e passando.
- [ ] Consulta com filtro/período no banco, índice nas colunas usadas, lista com teto e aviso, sem consulta por linha.
- [ ] `pnpm lint` sem erro; nenhum script de terceiros no site publicado.
- [ ] Mudança no banco só acrescenta (conferidor passando); tarefa com hora marcada no agendador; cabe na cópia.
- [ ] Busca e Usuários e permissões atualizados (regras do ERP).

## Alarme de tentativa de invasão (aprendido no mv-everton, 17/12)

- O painel do administrador da plataforma mostra uma **faixa vermelha** quando, na última hora, passar do normal:
  muitas senhas erradas (ex.: 20 no total ou 10 no mesmo usuário) ou muitas funções tentadas sem permissão
  (20 no total ou 10 da mesma pessoa). Mostra quem foi tentado, usuários que não existem (robô), bloqueios, aparelhos e cidades.
- O alarme **não bloqueia** nada (o bloqueio já é do login); serve para avisar. "Ciente" fica anotado na auditoria e o
  alarme só volta com tentativas **depois** do ciente (comparar com "depois de", não "a partir de": hora pode vir sem fração).
- Os limites são números fáceis de ajustar e ficam testados (teste puro + prova no banco de verdade).

## Banco na Vercel + Supabase: conexões que não travam (aprendido no mv-everton, 17/12)

Com os dados reais, as telas ficavam "Carregando…" para sempre. Três causas, três regras:
- **Uma consulta por vez em cada conexão** (`max_pipeline: 1` no postgres.js): o pooler do Supabase (porta 6543)
  trava quando recebe várias consultas em fila na mesma conexão — a resposta nunca chega.
- **Limite de tempo em toda consulta** (`query_timeout`, ex.: 25 s): banco ou rede que param de responder viram um
  erro rápido (e a conexão é refeita), nunca uma tela parada.
- **Nada roda "por trás" depois da resposta**: a Vercel congela a função quando ela responde. Gravações
  ("visto por último", anotação de erro) são esperadas antes de responder; preparações e faxinas vão para tarefas
  agendadas (cron), nunca "ao ligar" a função. Conexões guardadas são renovadas quando a função ficou parada.
- Teste automático impede a volta (`void db.`/`void anotarErro` proibidos; `max_pipeline: 1` e `query_timeout` exigidos).
- Ensaio de carga/telas sempre também **no ar com os dados reais** (não só local): o problema não aparecia no banco local.
- Imagens (logo etc.) em tamanho de tela, guardadas no próprio site: um logo de 3,2 MB baixado a cada acesso deixava a entrada lenta.

## Telas rápidas (aprendido no mv-everton, 17/12)

- **Abrir uma tela nunca faz manutenção.** Marcar atrasos, mandar avisos em massa e limpar coisas antigas rodam na
  tarefa agendada (a cada 5 min), não na consulta da tela. No mv-everton o quadro da Agenda fazia uma consulta por
  tarefa atrasada × usuário (centenas em fila) e levava 2,3 s; depois disso, 0,45 s.
- **Gravar em lote:** avisos e registros em quantidade num só comando, com chave única (`deliveryKey`) e
  "se já existe, ignora" — nunca um `await` por linha dentro de laço.
- **Nada em fila na abertura:** quem já estava logado pede ao mesmo tempo "quem sou eu", permissões, conta e o
  arquivo da tela; a tela já baixada aparece direto (o "Carregando" do React segura ~300 ms). O servidor continua
  conferindo tudo a cada pedido.
- **Clique que grava muda a tela na hora** (atualização "otimista"): a tela mostra o resultado no clique, o servidor
  grava em 2º plano e o quadro é conferido depois; se o servidor recusar, a tela volta ao que era e avisa. Nunca
  `await` do recarregamento antes de fechar janela/mostrar a mudança. No mv-everton (Demandas) cada clique caiu de
  0,9–1,4 s para 0,1–0,3 s na tela. O servidor continua conferindo permissão e regra em toda gravação.
- **Janelas mais usadas abrem prontas:** o que elas pedem (listas de escolha, horários livres) é buscado em 2º plano
  quando a tela principal termina de carregar.
- **Medir clique a clique** (tempo até a tela mudar e até a gravação confirmar), conferindo a tela a cada quadro de
  imagem — o "esperar aparecer" do Playwright confere em intervalos de até 1 s e engana a medida.
- **Medir no ar com dados reais** (conta provisória, apagada depois) e guardar o antes/depois.

## Separação conferida por dentro (aprendido no ERP, 17/12)

- **Tabela da plataforma é da plataforma mesmo tendo `empresa_id`.** Erros e sessões guardam a fábrica para o dono
  filtrar, mas a regra do banco precisa ser "só modo plataforma" — antes, por terem a coluna, a fábrica conseguiria ler
  os resumos técnicos dos erros e as sessões (inclusive IP/aparelho do dono quando ele entrava nela).
- **Ligação entre cadastros carrega a fábrica:** chave estrangeira composta `(cadastro_id, empresa_id)` →
  `(id, empresa_id)`. O banco recusa, por exemplo, mensagem da fábrica A num chamado da fábrica B.
- **Modo plataforma contado:** um teste lista os arquivos que podem usá-lo e quantas vezes; uso novo barra a mudança.
- **Conferência ao vivo** no centro de controle (RLS em toda tabela, tabelas da plataforma fechadas, papel do sistema
  sem poderes, acesso público do Supabase fechado, nenhum dado ligado à fábrica errada) — com teste que planta um dado
  na fábrica errada e prova que a conferência acusa.
- A varredura de invasão também confere que **nenhuma resposta** leva senha embaralhada ou dado de sessão.

## Segurança de entrada sem celular para a operação (decisão do usuário, 20/12)

Protótipo: `prototipo/seguranca-de-acesso.html` (https://claude.ai/artifact/FLzd1tYMVu3KYL28aibUgg).
- **Internos:** só entram em **computador autorizado** (o administrador aprova cada computador novo e dá um nome)
  e **dentro da rede da empresa** (IPs fixos cadastrados, um por link de internet). A "marca" do computador fica no
  navegador como código sorteado (guardado só como impressão digital no banco); limpar o navegador pede nova
  autorização. **Modo implantação**: por 2 horas, todo computador que entrar pela rede da empresa é autorizado sozinho.
  Tirar a autorização desconecta na hora.
- **Diretores** (poucos, listados pelo administrador): computador e celular, também de fora; confirmam com a digital ou o rosto do celular **só no primeiro acesso** (o aparelho fica lembrado); o sistema pede de novo apenas em situação estranha: aparelho novo, senha trocada, outro estado longe do habitual, aparelho parado há 90 dias; o administrador pode tirar o aparelho a qualquer momento (celular perdido). **Celular nunca é autorizado para os demais internos.**
- **Representantes:** qualquer aparelho, só o Portal; aviso de aparelho novo; **região de atuação** (estados) e, fora
  dela, a fábrica escolhe avisar, bloquear ou nada.
- **Para todos:** fora do Brasil bloqueia; **"viagem impossível"** (dois lugares distantes em poucos minutos) derruba
  as sessões e só volta com o administrador; cidade diferente dentro do Brasil só registra (localização pela internet
  é aproximada). Cidade/país vêm do cabeçalho da Vercel (sem pedir nada ao usuário).
- Tudo configurável por fábrica (Suporte › Parâmetros de segurança) e visível ao Master (ficha da fábrica +
  Segurança). O que pedir à empresa e o passo a passo da implantação estão na aba "Guia" do protótipo.


## Os 14 ataques comuns (vídeo de 21/12/2026) — conferir em toda tela nova
Checklist completo, com defesa e teste de cada um, em `docs/seguranca/14-ataques/LEIAME.md` (serve também para os
outros sistemas do usuário). Toda tela/rota nova só está **pronta** quando os itens que se aplicam a ela (endereço
restrito, número na URL, segredo, preço/total, campos, pagamento, desconto, papel, códigos, IA, texto/script,
upload, .env, busca) estão cobertos e com o **teste do hacker** correspondente (`sistema/testes/hacker.db.test.ts`),
programado para ser criado conforme cada parte vira sistema de verdade.


## Documentos de clientes (LGPD, decisão do usuário 22/12)
- Guardar **só o necessário** para a finalidade (crédito, contrato); o que dá para consultar online não é guardado.
- **Finalidade obrigatória** em cada documento; **acesso restrito** por permissão; **cada abertura registrada**.
- **Prazo de descarte automático** (parâmetro por fábrica; padrão 5 anos após o último pedido, a confirmar com o advogado).
- Arquivos no armazenamento separado, nunca públicos; link de download curto e registrado.


> **22/12/2026:** a Segurança de acesso (computador autorizado + rede da empresa, celular só representantes/diretores, Windows Hello para administradores, diretor no 1º acesso, região do representante, fora do Brasil bloqueia, viagem impossível derruba, modo implantação 2 h) foi **aprovada pelo usuário** — vale como regra da Etapa 2b.
