/**
 * Módulos e áreas do sistema (os mesmos do protótipo aprovado). É daqui que saem a tela inicial,
 * a árvore de Usuários e permissões e a busca. Módulo novo ou área nova entram aqui primeiro.
 */
export type Area = { chave: string; nome: string; descricao: string };
export type Modulo = { chave: string; nome: string; areas: Area[] };

export const MODULOS: Modulo[] = [
  {
    "chave": "comercial",
    "nome": "Comercial",
    "areas": [
      {
        "chave": "vendas",
        "nome": "Vendas",
        "descricao": "Clientes, pedidos e follow‑up"
      },
      {
        "chave": "representantes",
        "nome": "Portal do representante",
        "descricao": "Orçamentos, amostras e clichês dos representantes"
      },
      {
        "chave": "credito",
        "nome": "Crédito",
        "descricao": "Limites e análise de crédito dos clientes"
      },
      {
        "chave": "faturamento",
        "nome": "Faturamento",
        "descricao": "Faturas, notas e avisos de embarque"
      },
      {
        "chave": "nfe",
        "nome": "NFe",
        "descricao": "Transmissão e gestão das notas na Receita"
      },
      {
        "chave": "expedicao",
        "nome": "Expedição",
        "descricao": "Armazém do produto pronto, cargas e entregas"
      }
    ]
  },
  {
    "chave": "industrial",
    "nome": "Industrial",
    "areas": [
      {
        "chave": "engind",
        "nome": "Engenharia industrial",
        "descricao": "Processos, máquinas e capacidade"
      },
      {
        "chave": "engprod",
        "nome": "Engenharia de produto",
        "descricao": "Amostras, clichês, facas e desenvolvimento"
      },
      {
        "chave": "pesagem",
        "nome": "Pesagem",
        "descricao": "Balança de entrada e saída"
      },
      {
        "chave": "pcp",
        "nome": "PCP",
        "descricao": "Programação de onduladeira e conversão"
      },
      {
        "chave": "seguranca",
        "nome": "Segurança",
        "descricao": "Segurança do trabalho"
      },
      {
        "chave": "reporte",
        "nome": "Reporte de produção",
        "descricao": "Apontamento por máquina e turno"
      },
      {
        "chave": "manutencao",
        "nome": "Manutenção",
        "descricao": "Preventiva e corretiva"
      }
    ]
  },
  {
    "chave": "compras",
    "nome": "Suprimentos",
    "areas": [
      {
        "chave": "compras",
        "nome": "Compras",
        "descricao": "Papel, tintas e insumos"
      },
      {
        "chave": "materiais",
        "nome": "Materiais",
        "descricao": "Matéria-prima: bobinas, chapas e insumos"
      }
    ]
  },
  {
    "chave": "qualidade",
    "nome": "Qualidade",
    "areas": [
      {
        "chave": "laboratorio",
        "nome": "Laboratório",
        "descricao": "Testes físicos: coluna, ECT, Mullen"
      },
      {
        "chave": "qualidade",
        "nome": "Qualidade",
        "descricao": "Inspeções e controle do processo"
      },
      {
        "chave": "rnc",
        "nome": "RNC",
        "descricao": "Não conformidades e respostas"
      },
      {
        "chave": "fsc",
        "nome": "FSC",
        "descricao": "Cadeia de custódia e certificação"
      }
    ]
  },
  {
    "chave": "financeiro",
    "nome": "Financeiro",
    "areas": [
      {
        "chave": "admfin",
        "nome": "Administração financeira",
        "descricao": "Fluxo de caixa, bancos e conciliação"
      },
      {
        "chave": "pagar",
        "nome": "Contas a pagar",
        "descricao": "Fornecedores e vencimentos"
      },
      {
        "chave": "receber",
        "nome": "Contas a receber",
        "descricao": "Cobrança e recebimentos"
      }
    ]
  },
  {
    "chave": "controladoria",
    "nome": "Controladoria",
    "areas": [
      {
        "chave": "fiscal",
        "nome": "Fiscal",
        "descricao": "Impostos, apuração e obrigações"
      },
      {
        "chave": "contabilidade",
        "nome": "Contabilidade",
        "descricao": "Lançamentos e balanço"
      },
      {
        "chave": "custos",
        "nome": "Custos",
        "descricao": "Custo por produto e por máquina"
      },
      {
        "chave": "ativo",
        "nome": "Ativo imobilizado",
        "descricao": "Máquinas, prédios e depreciação"
      }
    ]
  },
  {
    "chave": "rh",
    "nome": "Recursos Humanos",
    "areas": [
      {
        "chave": "folha",
        "nome": "Folha de pagamento",
        "descricao": "Salários, férias e encargos"
      },
      {
        "chave": "treinamento",
        "nome": "Treinamento",
        "descricao": "Cursos e registros de treinamento"
      }
    ]
  },
  // Suporte é só do Master (decisão de 20/12/2026): não aparece para as fábricas. A Ajuda abre chamado pelo menu.
  {
    "chave": "usuarios",
    "nome": "Usuários do sistema",
    "areas": [
      {
        "chave": "usuarios",
        "nome": "Usuários e permissões",
        "descricao": "Criar usuários e definir o que cada um acessa (só o administrador)"
      }
    ]
  },
  {
    "chave": "indicadores",
    "nome": "Gerencial",
    "areas": [
      {
        "chave": "relatorios",
        "nome": "Relatórios",
        "descricao": "Margem, refile, conversão e vendas"
      }
    ]
  }
];

/** Endereço amigável do módulo (ex.: "recursos-humanos"). */
export const slugDoModulo = (m: Modulo) =>
  m.nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
