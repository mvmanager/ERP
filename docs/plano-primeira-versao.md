# Plano da primeira versão (para vender)

Decisão do usuário (15/12/2026): **a primeira versão leva todos os módulos, menos Contabilidade e RH**
(Folha de pagamento e Treinamento), que ficam para a versão 2. Sem urgência: a ordem abaixo segue o caminho
natural da fábrica (um módulo precisa do outro), não pressa.

## O que entra e o que fica para depois

| Entra na versão 1 | Fica para a versão 2 |
|---|---|
| Comercial: Vendas, Portal do representante, Crédito, Faturamento, NFe, Expedição | Controladoria › **Contabilidade** |
| Industrial: Engenharia de produto, Engenharia industrial, PCP, Reporte de produção, Pesagem, Manutenção, Segurança (EPI) | **Recursos Humanos**: Folha de pagamento, Treinamento |
| Suprimentos: Compras, Materiais | (sugestão, falta o usuário decidir) **Ativo imobilizado**: é parte da contabilidade (depreciação) |
| Qualidade: Laboratório, Qualidade, RNC, FSC | |
| Financeiro: Administração financeira, Contas a pagar, Contas a receber | |
| Controladoria: Fiscal, Custos | |
| Gerencial (indicadores) e Suporte (Chamados, Usuários e permissões) | |

**Sem a Contabilidade, o contador do cliente faz a contabilidade por fora.** Por isso a versão 1 precisa
**exportar para o contador**: XML das notas, livros fiscais, arquivos do SPED Fiscal (EFD ICMS/IPI e
EFD-Contribuições, que são do Fiscal e entram) e uma planilha de lançamentos (contas a pagar, a receber e banco).
O SPED Contábil (ECD) e a ECF ficam com a Contabilidade, na versão 2.

**Sem o RH:** a lista de funcionários (nome, função, turno e equipe) entra como cadastro simples, porque o PCP
(turnos), o Reporte (quem apontou), a Segurança (EPI por funcionário) e a Manutenção precisam dela.
A folha de pagamento continua no sistema que o cliente já usa.

## As fases (cada uma termina com algo funcionando)

Em cada fase: desenhar no protótipo as telas que faltam → o usuário aprova → construir de verdade → testes
automáticos → o usuário usa no ambiente de testes com dados fictícios.

**Fase 0 · Alicerce** (vale para todo o resto)
- Login com senha e 2 etapas, empresas separadas no banco (cada uma vê só o que é dela), Usuários e permissões
  como desenhado, histórico de cada cadastro.
- Cadastros-base: empresa, clientes, fornecedores, funcionários (simples), produtos, materiais, máquinas.
- Importar planilhas (clientes, produtos, materiais, preços): toda fábrica nova começa assim.
- Segurança automática ligada desde o primeiro dia; sistema no ar na Render (ambiente de testes).

**Fase 1 · Vender**
- Vendas, Central de orçamentos, motor de preço e Política de preço (Custos), Portal do representante,
  Follow-up, Supervisores e painel, Comissões, Pedidos e Aprovação de pedidos, Crédito.

**Fase 2 · Fabricar**
- Engenharia de produto (ficha técnica, facas e clichês), Engenharia industrial (máquinas, roteiros, paradas),
  PCP (ordens de fabricação, programação da onduladeira, sequenciamento), Reporte de produção (apontamentos), Pesagem.

**Fase 3 · Comprar e estocar**
- Compras (requisição → cotação → ordem de compra, fornecedores), Materiais (recebimento, estoque de bobinas e
  insumos, inventário).

**Fase 4 · Entregar e faturar**
- Expedição (embalar, volumes, carregamento), Faturamento, NFe (SEFAZ com o certificado digital do cliente),
  Fiscal (impostos, livros, SPED Fiscal) e as exportações para o contador.

**Fase 5 · Receber e pagar**
- Contas a receber (boleto, PIX, arquivo do banco), Contas a pagar, Administração financeira (bancos, fluxo de
  caixa, conciliação).

**Fase 6 · Qualidade, manutenção e gestão**
- Laboratório, Qualidade, RNC, FSC, Manutenção, Segurança (EPI), Custos completos (custo padrão, pós-cálculo,
  margem), Gerencial (indicadores), Suporte › Chamados.

## Áreas que ainda precisam ser definidas com o usuário
Pesagem, apontamentos do Reporte de produção, RNC e FSC (estão "a definir" no mapa). Cada uma é definida
quando chegar a fase dela.

## Antes de vender ("pronto para vender")
- Todas as fases acima prontas e usadas no ambiente de testes.
- Checagem de segurança completa (documento `docs/seguranca/`), backup automático com teste de restauração.
- Sistema no Google Cloud (São Paulo).
- Manual do usuário e material de treinamento por setor.
- Importação de dados testada com uma planilha de exemplo.
- Lado do negócio: preço do sistema (ex.: mensalidade), contrato e registro no INPI (com advogado), apresentação.

## Perguntas para o usuário
1. **Ativo imobilizado** vai para a versão 2 junto com a Contabilidade? (sugestão: sim)
2. A **ordem das fases** está boa?
3. Quando a Fase 1 estiver pronta, vale ter uma **fábrica piloto** usando só a parte de vendas, ao lado do sistema
   que ela já tem, para receber opinião real? (opcional, sem urgência)
