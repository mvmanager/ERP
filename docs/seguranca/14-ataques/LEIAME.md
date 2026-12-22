# Os 14 ataques comuns a sistemas feitos às pressas: checklist para conferir em qualquer sistema

Origem: vídeo curto de redes sociais que o usuário mandou em 21/12/2026 ("É assim que um hacker invadiria seu app
com vibe code"). Aqui fica só a lista e o que conferir, para levar aos chats dos outros sistemas do usuário
(mv-everton, sistema da dentista e os próximos) e certificar que estão protegidos.

**Como usar em outro chat:** mande este arquivo e peça: "confere estes 14 ataques no sistema, item por item, com teste
provando; o que estiver aberto, corrige". Cada item tem **o ataque**, **a defesa certa** e **o teste que prova**.

| # | Ataque | Defesa certa | Teste que prova |
|---|---|---|---|
| 1 | Digitar `/admin` (ou outra página restrita) no endereço | Toda função restrita conferida **no servidor** pela permissão de quem está logado; esconder botão não basta | Logado como usuário comum, chamar cada rota de administrador → recusa (sem permissão) |
| 2 | Trocar o número na URL (`conta?id=1043`) e ver dados de outra pessoa/empresa | Toda leitura e gravação filtra pelo dono (empresa/carteira) no servidor e, de preferência, também no banco (RLS) | Logado na conta A, chamar todas as rotas com números da conta B → nada volta, nada muda |
| 3 | Chave de API/senha visível no navegador (código da página) | Segredos só no servidor (variáveis de ambiente/cofre); a tela chama o servidor, que chama o serviço | Procurar chaves no código que vai ao navegador e no repositório (Gitleaks) → zero |
| 4 | Mudar o preço na tela (ex.: R$ 0,01) antes de enviar | Preço, total, desconto e frete **recalculados no servidor**; o valor que vem da tela é ignorado | Mandar o pedido com preço adulterado → servidor grava o preço certo (ou recusa) |
| 5 | Pedido falso: quantidade negativa, zero, gigante, item que não existe | Validação de todo campo no servidor (tipo, mínimo, máximo, existe e é do cliente) | Mandar quantidade −1, 0, 10⁹ e produto de outra empresa → recusa |
| 6 | Pagamento falso: chamar a rota "marcar como pago" na mão | Baixa só por quem tem permissão ou pelo retorno do banco/gateway **com assinatura conferida** | Chamar a rota sem permissão / com retorno sem assinatura válida → recusa |
| 7 | Usar o mesmo cupom/desconto 100 vezes | Desconto conferido e aplicado uma vez no servidor; limites e permissões no servidor | Aplicar o mesmo desconto repetido / acima do permitido → recusa |
| 8 | Virar admin mandando `"perfil": "admin"` no cadastro/login | O papel vem sempre do banco; campos extras enviados pela tela são descartados | Cadastrar/logar mandando `perfil: admin` → continua usuário comum |
| 9 | Adivinhar o código de 6 dígitos (2 etapas, recuperação de senha) | Limite de tentativas com trava e espera; código expira rápido | 10+ códigos errados seguidos → bloqueia; código velho → não vale |
| 10 | Mandar a IA "ignorar as instruções" (assistente/chat do sistema) | A IA só sugere/consulta; qualquer ação passa pelas mesmas permissões do servidor; nunca recebe segredos | Pedir à IA dados de outra empresa ou uma ação sem permissão → recusa |
| 11 | Colocar `<script>` no nome de usuário/campo de texto | Tudo mostrado como texto (escapar); política de segurança de conteúdo (CSP) no site | Cadastrar nome `<script>alert(1)</script>` → aparece como texto, nada executa |
| 12 | Enviar `foto.jpg.php` (arquivo disfarçado) no upload | Conferir o tipo **real** do arquivo e o tamanho, trocar o nome, guardar fora do site, nunca executar | Enviar arquivo disfarçado/gigante → recusa; arquivo aceito não roda |
| 13 | Arquivo `.env` (senhas) publicado no GitHub | `.env` no `.gitignore`; Gitleaks antes do commit e no GitHub; senhas trocadas se já vazaram | Gitleaks no histórico inteiro → zero segredos |
| 14 | Comando escondido na busca (`' OR 1=1; DROP TABLE…`) | Consultas sempre parametrizadas (nunca montar SQL com o texto digitado) | Buscar com aspas/comandos → busca normal, banco intacto |

## Situação no MV Sirion (ERP) em 22/12/2026

| # | Situação |
|---|---|
| 1, 2, 3, 8, 11, 13, 14 | ✅ Já protegido no sistema de verdade (`sistema/`): permissões no servidor (`exigirAcao`, `doMaster`, `adminDaFabrica`), RLS por fábrica e unidade + varredura de invasão com números de outra fábrica, segredos só no servidor + Gitleaks, papel vindo do banco, React escapa texto + CSP (`servidor/cabecalhos.ts`), consultas parametrizadas (Drizzle; conferido em 22/12: os únicos `sql.raw` usam constantes, sem texto digitado; `dangerouslySetInnerHTML` só com desenhos fixos). |
| 4, 5, 6, 7, 12 | 📐 Regra escrita no padrão de segurança; entra quando construir Vendas/Pedidos/Financeiro/anexos (no protótipo ainda é só visual). |
| 9 | 🟡 Senha já trava após erros; o código de confirmação entra na Etapa 2b (segurança de entrada) com o mesmo limite. |
| 10 | ⏳ Sem IA no sistema ainda (decisão: IA só depois do ERP pronto); quando entrar, segue a regra da tabela. |

## Teste do hacker (programado)

Decisão do usuário (22/12): **não fazer agora**, porque o ERP ainda está quase todo em protótipo. Quando cada parte
virar sistema de verdade, criar o teste daquele item (arquivo `sistema/testes/hacker.db.test.ts`, um teste por linha
da tabela acima), rodando sozinho na checagem do GitHub a cada mudança; ataque que passar barra a mudança. Os itens
✅ ganham o teste já na próxima etapa de construção do sistema (Etapa 2b/3).
