# Recomendações para o sistema da dentista (20/12/2026)

> Guardado a pedido do dono. Quando ele pedir "a recomendação da dentista" (aqui ou no chat do sistema dela),
> passe este conteúdo. Contexto: sistema para uma dentista, sem mensalidade (troca de serviço), que vai ocupar a
> 2ª vaga grátis do Supabase (organização "mvmanager", plano gratuito).

## Por que cuidado extra
O sistema guarda **dados de saúde de pacientes** (prontuário, tratamentos, exames, fotos, radiografias). Pela LGPD
isso é **dado pessoal sensível** (art. 11): é a categoria que exige mais proteção, e um vazamento tem consequência
maior (ANPD, processo, e a reputação da dentista). Ser troca de serviço não diminui essa responsabilidade.

## 1. Cópia de segurança (o plano gratuito não faz)
- O Supabase gratuito **não tem cópia diária**. Montar uma **cópia automática por fora, criptografada**, como a do
  mv-everton (`scripts/copia-de-seguranca.sh` de lá): a chave de abrir a cópia fica só com o dono, fora do sistema.
- Incluir os **arquivos** (fotos, radiografias, documentos): as cópias do Supabase não levam os arquivos.
- **Ensaiar a restauração** a cada 3 meses (num banco novo e vazio, conferindo tabela por tabela).

## 2. Limites do plano gratuito que importam aqui
- **Projeto "adormece" após 1 semana sem uso**: numa clínica, férias ou feriado longo podem pausar o sistema.
  Ter um vigia externo (UptimeRobot, a cada 5 min no `/api/saude`) mantém ativo e avisa se cair.
- **Banco de 500 MB e arquivos de 1 GB**: fotos e radiografias enchem rápido. Reduzir o tamanho das imagens ao
  enviar e acompanhar o uso; quando passar de ~70%, planejar o Pro.
- Sem "volta no tempo" (PITR) no gratuito: mais um motivo para a cópia por fora.

## 3. Segurança (o mesmo padrão do mv-everton e do ERP)
- **Tranca no próprio banco (RLS)** e as funções do servidor conferindo tudo; nada sensível na tela sem permissão.
- **Senha forte** (embaralhada com bcrypt), **trava de tentativas** guardada no banco, sessão que cai sozinha
  após dias parada, senha nova derruba os outros aparelhos.
- **2 etapas (código no celular)** obrigatório para quem administra — e recomendado para a dentista.
- Arquivos (radiografias, fotos) **nunca com endereço público**: só por link temporário (ex.: 15 minutos).
- **Registro de quem abriu cada prontuário** (quem, quando), além do histórico de alterações.
- Erros sem mostrar dado de paciente; registros do servidor sem nome, CPF ou telefone.
- Segredos (senha do banco, chaves) só nas variáveis da Vercel/Supabase, nunca no código ou no chat.
- Teste automático de invasão (se houver mais de uma clínica/conta, uma não pode ver a outra) e checagem no
  GitHub a cada mudança. Ver `docs/seguranca/padrao-de-seguranca-do-erp.md` deste repositório.

## 4. Termo com a dentista (mesmo sendo troca de serviço)
- Um **acordo simples por escrito** dizendo: a dentista é a **controladora** dos dados dos pacientes; o dono do
  sistema é o **operador** (guarda e protege, não usa os dados para nada além do sistema); o que acontece se
  houver incidente (aviso em até 48 h); o que acontece no fim da parceria (entregar cópia completa e apagar).
- Lista dos fornecedores que tocam nos dados (Supabase, Vercel e, se houver, e-mail/WhatsApp).
- Modelo de partida: `docs/lgpd/acordo-de-tratamento-de-dados.md` do mv-everton — **levar ao advogado**.
- **Prontuário** tem prazo de guarda longo (a lei de prontuário eletrônico, Lei 13.787/2018, fala em 20 anos;
  confirmar com o advogado e com o CRO as regras da odontologia). Planejar a guarda e a cópia para esse prazo.
- Aviso de privacidade para os pacientes (a dentista informa como os dados são guardados).

## 5. Ordem sugerida
1. Termo assinado com a dentista. 2. Segurança do padrão desde a primeira tela. 3. Cópia por fora funcionando e
restauração ensaiada **antes** de entrar o primeiro paciente real. 4. Vigia externo. 5. Acompanhar o uso do plano
gratuito e planejar o Pro quando crescer.
