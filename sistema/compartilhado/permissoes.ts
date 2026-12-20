import { MODULOS, slugDoModulo } from "./modulos";
import { FUNCIONALIDADES } from "./funcionalidades";

/**
 * Catálogo das permissões (regra do usuário, 08/12/2026): Módulo › Submódulo › Funcionalidade, cada nível com
 * Autoriza / Não autoriza, mais as ações especiais (botões dentro das telas). O servidor confere tudo daqui.
 *
 * Chaves guardadas no banco:
 *  - "area:<modulo>/<submodulo>"        (ex.: area:comercial/vendas)
 *  - "func:<modulo>/<submodulo>|<tópico>|<nome>"
 *  - "acao:<chave>"                      (ex.: acao:aprovarPedidos)
 * Regras: submódulo não autorizado bloqueia tudo de lá; funcionalidade vale "autoriza" se ninguém disse o contrário;
 * ação especial só vale se for autorizada de propósito.
 */

export type Acao = { area: string; chave: string; nome: string; descricao: string };

export const ACOES: Acao[] = [
  ["comercial/vendas", "gerarPedido", "Gerar pedido", "Transformar orçamento aprovado em pedido"],
  ["comercial/vendas", "aprovarPedidos", "Aprovar pedidos", "Aprovar e liberar pedidos para o PCP (ou Crédito)"],
  ["comercial/vendas", "corrigirPedido", "Corrigir pedido na aprovação", "Mudar quantidade, preço e entregas antes de aprovar"],
  ["comercial/vendas", "enviarOrcamento", "Conferir e enviar orçamento", "Central de orçamentos"],
  ["comercial/vendas", "alterarMarkup", "Alterar markup na Central", "Mudar as margens do preço calculado"],
  ["comercial/vendas", "verCusto", "Ver custo e margem", "Representante nunca vê custo"],
  ["comercial/vendas", "followupDecidir", "Aprovar / reprovar no Follow-up", "Fechar itens do orçamento como ganho ou perdido"],
  ["comercial/vendas", "clientesImprimirLista", "Imprimir lista de clientes", ""],
  ["comercial/vendas", "clientesImprimirFicha", "Imprimir ficha do cliente", ""],
  ["comercial/vendas", "repsVerComissao", "Ver comissão dos representantes", ""],
  ["comercial/vendas", "repsImprimirLista", "Imprimir lista de representantes", ""],
  ["comercial/vendas", "transferirCarteira", "Transferir carteira", "Passar clientes de um representante para outro"],
  ["comercial/representantes", "solicitarOrcamento", "Pedir orçamento, amostra e clichê", "Portal do representante"],
  ["comercial/representantes", "registrarAceite", "Registrar aceite do cliente", "Itens fechados + comprovante"],
  ["comercial/credito", "liberarCredito", "Liberar pedido no crédito", "Prospect e cliente bloqueado"],
  ["comercial/credito", "alterarLimite", "Alterar limite de crédito", ""],
  ["comercial/credito", "bloquearCliente", "Bloquear / desbloquear cliente", ""],
  ["industrial/engprod", "criarProduto", "Criar e alterar produto", "Engenharia de produto"],
  ["industrial/engprod", "produtosImprimirLista", "Imprimir lista de produtos", ""],
  ["industrial/pcp", "programarProducao", "Programar produção", "PCP"],
  ["controladoria/custos", "editarPolitica", "Editar Política de preço", "Custos de tudo e regras de preço"],
  ["suporte/usuarios", "auditoriaVer", "Ver Painel de controle", "Histórico de todos os cadastros"],
  ["suporte/usuarios", "auditoriaExportar", "Exportar histórico", ""],
  ["suporte/usuarios", "gerirUsuarios", "Criar usuários e mudar permissões", "Usuários e permissões"],
  ["suporte/chamados", "responderChamados", "Responder chamados", ""],
].map(([area, chave, nome, descricao]) => ({ area, chave, nome, descricao }));

export type Submodulo = { chave: string; nome: string };
export type ModuloDePermissao = { chave: string; nome: string; submodulos: Submodulo[] };

/** Módulos e submódulos, com a chave de submódulo no formato "<modulo>/<area>". */
export const MODULOS_DE_PERMISSAO: ModuloDePermissao[] = MODULOS.map(m => ({
  chave: slugDoModulo(m),
  nome: m.nome,
  submodulos: m.areas.map(a => ({ chave: `${slugDoModulo(m)}/${a.chave}`, nome: a.nome })),
}));

export const TODOS_SUBMODULOS = new Set(MODULOS_DE_PERMISSAO.flatMap(m => m.submodulos.map(s => s.chave)));
const TODAS_FUNCS = new Map(FUNCIONALIDADES.map(f => [f.chave, f]));
const TODAS_ACOES = new Map(ACOES.map(a => [a.chave, a]));

/** A chave existe no catálogo? (o servidor recusa qualquer outra) */
export function chaveValida(chave: string) {
  if (chave.startsWith("area:")) return TODOS_SUBMODULOS.has(chave.slice(5));
  if (chave.startsWith("func:")) return TODAS_FUNCS.has(chave.slice(5));
  if (chave.startsWith("acao:")) return TODAS_ACOES.has(chave.slice(5));
  return false;
}

export type Regras = Record<string, boolean>;

/** Junta o perfil com as exceções da pessoa (a exceção vence). */
export const juntar = (perfil: Regras, excecoes: Regras): Regras => ({ ...perfil, ...excecoes });

export const areaAutorizada = (r: Regras, area: string) => r[`area:${area}`] === true;
export const funcAutorizada = (r: Regras, chave: string) => {
  const f = TODAS_FUNCS.get(chave);
  return !!f && areaAutorizada(r, f.area) && r[`func:${chave}`] !== false;
};
export const acaoAutorizada = (r: Regras, chave: string) => {
  const a = TODAS_ACOES.get(chave);
  return !!a && areaAutorizada(r, a.area) && r[`acao:${chave}`] === true;
};

export const CARTEIRAS = ["Só a própria carteira", "Equipe (supervisor)", "Todos os clientes"] as const;

/** Os 10 modelos de perfil aprovados (08/12/2026). Cada fábrica recebe uma cópia e pode mudar à vontade. */
type Modelo = { modelo: string; nome: string; descricao: string; carteira: 0 | 1 | 2; areas: string; acoes: string };
export const PERFIS_MODELO: Modelo[] = [
  { modelo: "adm", nome: "Administrador", descricao: "Vê e faz tudo, inclusive usuários e permissões", carteira: 2, areas: "*", acoes: "*" },
  { modelo: "cint", nome: "Comercial interno", descricao: "Gera, corrige e aprova pedidos; cuida dos clientes e do follow-up", carteira: 2,
    areas: "comercial/vendas comercial/representantes comercial/credito comercial/faturamento comercial/expedicao industrial/pcp",
    acoes: "gerarPedido aprovarPedidos corrigirPedido followupDecidir clientesImprimirLista clientesImprimirFicha repsImprimirLista" },
  { modelo: "cent", nome: "Central de orçamentos", descricao: "Confere a solicitação, revisa o preço calculado e envia o orçamento", carteira: 2,
    areas: "comercial/vendas comercial/representantes controladoria/custos industrial/engprod",
    acoes: "enviarOrcamento alterarMarkup verCusto clientesImprimirFicha" },
  { modelo: "rext", nome: "Representante externo", descricao: "Portal do representante: só os clientes da própria carteira", carteira: 0,
    areas: "comercial/representantes", acoes: "solicitarOrcamento registrarAceite" },
  { modelo: "vint", nome: "Vendedor interno", descricao: "Portal + consulta de Vendas, só a própria carteira", carteira: 0,
    areas: "comercial/representantes comercial/vendas", acoes: "solicitarOrcamento registrarAceite clientesImprimirFicha" },
  { modelo: "sup", nome: "Supervisor de vendas", descricao: "Acompanha a equipe: carteira, follow-up e comissão", carteira: 1,
    areas: "comercial/vendas comercial/representantes", acoes: "followupDecidir aprovarPedidos repsVerComissao repsImprimirLista clientesImprimirLista transferirCarteira" },
  { modelo: "cred", nome: "Crédito", descricao: "Análise de crédito, limites e bloqueios", carteira: 2,
    areas: "comercial/credito comercial/vendas financeiro/receber", acoes: "liberarCredito alterarLimite bloquearCliente clientesImprimirFicha" },
  { modelo: "pcp", nome: "PCP", descricao: "Planejamento e programação da produção", carteira: 2,
    areas: "industrial/pcp industrial/reporte comercial/expedicao suprimentos/materiais comercial/vendas", acoes: "programarProducao" },
  { modelo: "eng", nome: "Engenharia de produto", descricao: "Cadastro de produtos, fichas técnicas e desenhos", carteira: 2,
    areas: "industrial/engprod industrial/engind comercial/vendas", acoes: "criarProduto produtosImprimirLista" },
  { modelo: "cons", nome: "Só consulta", descricao: "Vê as áreas comerciais e industriais, sem alterar nada", carteira: 2,
    areas: "comercial/* industrial/*", acoes: "" },
];

/** Regras de um modelo: os submódulos e ações autorizados (o resto fica de fora). */
export function regrasDoModelo(m: Modelo): Regras {
  const r: Regras = {};
  const pedidos = m.areas.split(" ").filter(Boolean);
  for (const s of TODOS_SUBMODULOS) {
    const ok = pedidos.some(p => p === "*" || p === s || (p.endsWith("/*") && s.startsWith(p.slice(0, -1))));
    if (ok) r[`area:${s}`] = true;
  }
  for (const a of ACOES) if (m.acoes === "*" || m.acoes.split(" ").includes(a.chave)) r[`acao:${a.chave}`] = true;
  return r;
}

/** Nome legível de uma chave (para o histórico e a tela). */
export function nomeDaChave(chave: string) {
  if (chave.startsWith("area:")) {
    const a = chave.slice(5);
    const m = MODULOS_DE_PERMISSAO.find(x => x.submodulos.some(s => s.chave === a));
    return `Submódulo ${m?.nome ?? ""} › ${m?.submodulos.find(s => s.chave === a)?.nome ?? a}`;
  }
  if (chave.startsWith("func:")) return `Funcionalidade ${TODAS_FUNCS.get(chave.slice(5))?.nome ?? chave.slice(5)}`;
  if (chave.startsWith("acao:")) return `Ação ${TODAS_ACOES.get(chave.slice(5))?.nome ?? chave.slice(5)}`;
  return chave;
}
