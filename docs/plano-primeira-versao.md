# Plano da primeira versão

Decisões do usuário (15/12/2026):
- **Duas entregas.** (1) **Primeiro cliente** = a empresa onde o usuário trabalha, que já usa contabilidade e RH
  por fora: recebe **todos os módulos, menos Contabilidade e a Folha/Treinamento do RH**. (2) **Lançamento no
  mercado**: só depois de **concluir também a Contabilidade e o RH completo**. Nada fica "para nunca": antes de ir
  para o mercado, tudo está pronto.
- **RH começa já na entrega do primeiro cliente com Cargos e salários** (cargos, faixas salariais, funcionários),
  construído **depois que o restante estiver pronto** (última parte antes de entregar ao primeiro cliente).
  Isso também alimenta Custos (hora homem / mão de obra).
- Sem urgência: a ordem abaixo segue o caminho natural da fábrica (um módulo precisa do outro), não pressa.

## O que entra e o que fica para depois

| Entrega 1 · primeiro cliente | Só antes do lançamento no mercado |
|---|---|
| Comercial: Vendas, Portal do representante, Crédito, Faturamento, NFe, Expedição | Controladoria › **Contabilidade** (o primeiro cliente usa a dele, por fora) |
| Industrial: Engenharia de produto, Engenharia industrial, PCP, Reporte de produção, Pesagem, Manutenção, Segurança (EPI) | **Recursos Humanos**: Folha de pagamento, Treinamento e o restante do RH |
| Suprimentos: Compras, Materiais | **Ativo imobilizado** (depreciação; vai junto com a Contabilidade, confirmado 15/12) |
| Qualidade: Laboratório, Qualidade, RNC, FSC | |
| Financeiro: Administração financeira, Contas a pagar, Contas a receber | |
| Controladoria: Fiscal, Custos | |
| Gerencial (indicadores) e Suporte (Chamados, Usuários e permissões) | |
| **RH › Cargos e salários** (feito por último, depois do restante) | |

**Sem a Contabilidade, o contador do cliente faz a contabilidade por fora.** Por isso a versão 1 precisa
**exportar para o contador**: XML das notas, livros fiscais, arquivos do SPED Fiscal (EFD ICMS/IPI e
EFD-Contribuições, que são do Fiscal e entram) e uma planilha de lançamentos (contas a pagar, a receber e banco).
O SPED Contábil (ECD) e a ECF ficam com a Contabilidade, antes do lançamento no mercado.

**RH no primeiro cliente:** entra **Cargos e salários** (funcionários com função, cargo, salário, turno e equipe),
porque o PCP (turnos), o Reporte (quem apontou), a Segurança (EPI por funcionário), a Manutenção e Custos (hora
homem) precisam dela. Até lá, um cadastro simples de funcionários. A folha de pagamento continua no sistema que o
cliente já usa.

## As fases (cada uma termina com algo funcionando)

Em cada fase: desenhar no protótipo as telas que faltam → o usuário aprova → construir de verdade → testes
automáticos → o usuário usa no ambiente de testes com dados fictícios.

**Fase 0 · Alicerce** (vale para todo o resto)
- Login com senha e 2 etapas, empresas separadas no banco (cada uma vê só o que é dela), Usuários e permissões
  como desenhado, histórico de cada cadastro.
- Cadastros-base: empresa, clientes, fornecedores, funcionários (simples), produtos, materiais, máquinas.
- Importar planilhas (clientes, produtos, materiais, preços): toda fábrica nova começa assim.
- Segurança automática ligada desde o primeiro dia, seguindo `docs/seguranca/padrao-de-seguranca-do-erp.md`
  (tudo o que foi feito no mv-everton); sistema no ar na Vercel + Supabase São Paulo (ambiente de testes separado).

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

**Fase 7 · RH › Cargos e salários** (por último, depois do restante pronto)
- Cargos, faixas salariais, funcionários; liga em Custos (hora homem), PCP, Reporte, Segurança e Manutenção.
- **Aqui termina a entrega ao primeiro cliente.**

**Fase 8 · Contabilidade** e **Fase 9 · RH completo** (Folha de pagamento, Treinamento) — e Ativo imobilizado
- Concluídas **antes do lançamento no mercado**.

## Áreas que ainda precisam ser definidas com o usuário
Pesagem, apontamentos do Reporte de produção, RNC e FSC (estão "a definir" no mapa). Cada uma é definida
quando chegar a fase dela.

## Antes de entregar ao primeiro cliente (a empresa onde o usuário trabalha)
- Fases 0 a 7 prontas e usadas no ambiente de testes com dados fictícios.
- **Combinar por escrito antes** (orientação já dada em 30/11): advogado (Lei 9.609/98, art. 4º), registro no INPI
  e proposta como **fornecedor** (licença de uso, não venda do código), deixando claro que é um produto próprio,
  feito fora do horário e no equipamento pessoal, sem nada do CRM Salute.
- Os dados reais da empresa entram **só no sistema dela no ar** (servidor, com a tranca por empresa), nunca no
  protótipo nem no repositório. Importação dos dados dela (clientes, produtos, materiais) pela ferramenta de planilha.
- Treinamento por setor e período de uso junto com o sistema antigo.

## Antes do lançamento no mercado ("pronto para vender")
- Fases 0 a 9 prontas (com Contabilidade e RH completos) e o primeiro cliente usando.
- Checagem de segurança completa (documento `docs/seguranca/`), backup automático com teste de restauração.
- Sistema no Supabase + Vercel (São Paulo), com banco maior e backup minuto a minuto (decisão 15/12).
- Manual do usuário e material de treinamento por setor.
- Importação de dados testada com uma planilha de exemplo.
- Lado do negócio: preço do sistema (ex.: mensalidade), contrato e registro no INPI (com advogado), apresentação.

## Como o primeiro cliente começa a usar (decisão do usuário, 15/12)
- **Entrega por partes.** A empresa **começa a usar quando a Fase 1 (Vender) ficar pronta**, junto com o
  sistema que ela já tem; cada fase seguinte (2 a 7) entra em uso quando ficar pronta.
- Por isso a **Fase 0 + Fase 1 precisam estar "de verdade"** antes do resto: login, permissões, cadastros,
  importação dos clientes e produtos da empresa, segurança, backup e o sistema no ar.
- Enquanto só Vendas estiver no sistema novo, o pedido aprovado precisa **sair para o sistema antigo** da empresa
  (produção, faturamento): planilha/arquivo de exportação do pedido ou digitação lá, a combinar com a empresa.
- **Contabilidade, RH completo e Ativo imobilizado** só depois, antes do lançamento no mercado.

## Perguntas para o usuário
1. (Respondida 15/12: Ativo imobilizado vai junto com a Contabilidade.)
2. (Respondida 15/12: entrega por partes, começando quando a Fase 1 ficar pronta.)
3. Enquanto só Vendas estiver no sistema novo, como o pedido chega ao sistema antigo da empresa (produção e
   faturamento)? Arquivo/planilha para importar lá, ou alguém digita?
