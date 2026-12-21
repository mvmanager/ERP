import { sql } from "drizzle-orm";
import {
  bigserial,
  boolean,
  check,
  date,
  foreignKey,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  unique,
  serial,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

/**
 * Regras do banco (padrão de segurança do ERP):
 * - Toda tabela de dados de uma fábrica tem `empresa_id` obrigatório e é trancada por RLS (ver tranca.ts).
 * - Tabelas da plataforma (empresas, tentativas de login, erros) só abrem no "modo plataforma".
 * - Ligações entre tabelas são chaves estrangeiras de verdade, com o que acontece ao apagar.
 * - Tamanho máximo de cada texto igual ao validado no servidor (compartilhado/limites.ts).
 */

const quando = (nome: string) => timestamp(nome, { withTimezone: true, mode: "date" });

/** Fábricas assinantes (clientes da plataforma). */
export const empresas = pgTable(
  "empresas",
  {
    id: serial("id").primaryKey(),
    nome: varchar("nome", { length: 120 }).notNull(),
    nomeFantasia: varchar("nome_fantasia", { length: 120 }),
    cnpj: varchar("cnpj", { length: 14 }),
    ativa: boolean("ativa").notNull().default(true),
    criadaEm: quando("criada_em").notNull().defaultNow(),
    atualizadaEm: quando("atualizada_em").notNull().defaultNow(),
  },
  t => [
    uniqueIndex("empresas_nome_unico").on(sql`lower(${t.nome})`),
    uniqueIndex("empresas_cnpj_unico").on(t.cnpj),
  ],
);

/**
 * Perfis de permissão de cada fábrica (Suporte › Usuários e permissões): os modelos que dizem o que a pessoa
 * acessa e pode fazer. Cada fábrica recebe uma cópia dos 10 modelos e muda à vontade.
 */
export const perfis = pgTable(
  "perfis",
  {
    id: serial("id").primaryKey(),
    empresaId: integer("empresa_id")
      .notNull()
      .references(() => empresas.id, { onDelete: "cascade" }),
    nome: varchar("nome", { length: 80 }).notNull(),
    descricao: varchar("descricao", { length: 300 }),
    /** Clientes que enxerga: 0 só a própria carteira, 1 equipe (supervisor), 2 todos. */
    carteira: integer("carteira").notNull().default(2),
    /** De qual modelo veio (adm, cint, …); vazio se foi criado do zero. */
    modelo: varchar("modelo", { length: 20 }),
    criadoEm: quando("criado_em").notNull().defaultNow(),
    atualizadoEm: quando("atualizado_em").notNull().defaultNow(),
  },
  t => [
    index("perfis_empresa").on(t.empresaId),
    uniqueIndex("perfis_nome_unico").on(t.empresaId, sql`lower(${t.nome})`),
    unique("perfis_id_empresa").on(t.id, t.empresaId),
    check("perfis_carteira_valida", sql`${t.carteira} between 0 and 2`),
  ],
);

/** O que cada perfil autoriza ou não (chaves do catálogo em compartilhado/permissoes.ts). */
export const perfilPermissoes = pgTable(
  "perfil_permissoes",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    empresaId: integer("empresa_id")
      .notNull()
      .references(() => empresas.id, { onDelete: "cascade" }),
    perfilId: integer("perfil_id").notNull(),
    chave: varchar("chave", { length: 200 }).notNull(),
    autoriza: boolean("autoriza").notNull(),
  },
  t => [
    uniqueIndex("perfil_permissoes_unica").on(t.perfilId, t.chave),
    index("perfil_permissoes_empresa").on(t.empresaId),
    // O perfil precisa ser da mesma fábrica (o banco recusa misturar).
    foreignKey({ columns: [t.perfilId, t.empresaId], foreignColumns: [perfis.id, perfis.empresaId], name: "perfil_permissoes_perfil_fk" }).onDelete("cascade"),
  ],
);

/**
 * Pessoas que entram no sistema. O Master (dono da plataforma) não pertence a nenhuma fábrica;
 * todos os outros pertencem a exatamente uma. O nome de usuário é único no sistema inteiro.
 */
export const usuarios = pgTable(
  "usuarios",
  {
    id: serial("id").primaryKey(),
    empresaId: integer("empresa_id").references(() => empresas.id, { onDelete: "restrict" }),
    usuario: varchar("usuario", { length: 60 }).notNull(),
    nome: varchar("nome", { length: 120 }).notNull(),
    email: varchar("email", { length: 160 }),
    papel: varchar("papel", { length: 20 }).notNull().default("usuario"),
    senhaHash: varchar("senha_hash", { length: 100 }).notNull(),
    trocarSenha: boolean("trocar_senha").notNull().default(true),
    senhaAlteradaEm: quando("senha_alterada_em").notNull().defaultNow(),
    ativo: boolean("ativo").notNull().default(true),
    criadoEm: quando("criado_em").notNull().defaultNow(),
    atualizadoEm: quando("atualizado_em").notNull().defaultNow(),
    /** Perfil de permissão (o administrador da fábrica não precisa: pode tudo). */
    perfilId: integer("perfil_id"),
    setor: varchar("setor", { length: 60 }),
    celular: varchar("celular", { length: 30 }),
    /** Vê todas as unidades (matriz e filiais), inclusive as criadas depois. Falso = só as de usuario_unidades. */
    todasUnidades: boolean("todas_unidades").notNull().default(true),
  },
  t => [
    uniqueIndex("usuarios_usuario_unico").on(sql`lower(${t.usuario})`),
    // O perfil precisa ser da mesma fábrica da pessoa; perfil em uso não pode ser apagado.
    foreignKey({ columns: [t.perfilId, t.empresaId], foreignColumns: [perfis.id, perfis.empresaId], name: "usuarios_perfil_fk" }).onDelete("restrict"),
    index("usuarios_empresa").on(t.empresaId),
    // Alvo das ligações "da mesma fábrica" (ver comunicados_lidos): o banco garante que a pessoa é da fábrica.
    unique("usuarios_id_empresa").on(t.id, t.empresaId),
    check("usuarios_papel_valido", sql`${t.papel} in ('master', 'admin', 'usuario')`),
    // Só o Master fica sem fábrica; ninguém de fábrica vira Master.
    check(
      "usuarios_master_sem_empresa",
      sql`(${t.papel} = 'master' and ${t.empresaId} is null) or (${t.papel} <> 'master' and ${t.empresaId} is not null)`,
    ),
  ],
);

/**
 * Unidades da fábrica: a matriz e as filiais (outros CNPJs do mesmo dono). Quem cadastra é o Master.
 * Cadastros (clientes, produtos, preços) são da fábrica inteira; o movimento (estoque, produção, pedidos, NF-e,
 * contas) terá `unidade_id` e a terceira tranca do banco (ver tranca.ts).
 */
export const unidades = pgTable(
  "unidades",
  {
    id: serial("id").primaryKey(),
    empresaId: integer("empresa_id")
      .notNull()
      .references(() => empresas.id, { onDelete: "cascade" }),
    nome: varchar("nome", { length: 120 }).notNull(),
    cnpj: varchar("cnpj", { length: 14 }),
    cidade: varchar("cidade", { length: 80 }),
    uf: varchar("uf", { length: 2 }),
    matriz: boolean("matriz").notNull().default(false),
    ativa: boolean("ativa").notNull().default(true),
    criadaEm: quando("criada_em").notNull().defaultNow(),
    atualizadaEm: quando("atualizada_em").notNull().defaultNow(),
  },
  t => [
    index("unidades_empresa").on(t.empresaId),
    unique("unidades_id_empresa").on(t.id, t.empresaId),
    uniqueIndex("unidades_cnpj_unico").on(t.cnpj),
    uniqueIndex("unidades_nome_unico").on(t.empresaId, sql`lower(${t.nome})`),
    // Uma matriz só por fábrica.
    uniqueIndex("unidades_uma_matriz").on(t.empresaId).where(sql`${t.matriz}`),
  ],
);

/** Unidades que uma pessoa vê, quando ela não vê todas (usuarios.todas_unidades = falso). */
export const usuarioUnidades = pgTable(
  "usuario_unidades",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    empresaId: integer("empresa_id")
      .notNull()
      .references(() => empresas.id, { onDelete: "cascade" }),
    usuarioId: integer("usuario_id").notNull(),
    unidadeId: integer("unidade_id").notNull(),
  },
  t => [
    uniqueIndex("usuario_unidades_unica").on(t.usuarioId, t.unidadeId),
    index("usuario_unidades_empresa").on(t.empresaId),
    foreignKey({ columns: [t.usuarioId, t.empresaId], foreignColumns: [usuarios.id, usuarios.empresaId], name: "usuario_unidades_usuario_fk" }).onDelete("cascade"),
    foreignKey({ columns: [t.unidadeId, t.empresaId], foreignColumns: [unidades.id, unidades.empresaId], name: "usuario_unidades_unidade_fk" }).onDelete("cascade"),
  ],
);

/** Exceções de uma pessoa: autoriza ou tira só dela o que vem do perfil (fica marcado na ficha). */
export const usuarioExcecoes = pgTable(
  "usuario_excecoes",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    empresaId: integer("empresa_id")
      .notNull()
      .references(() => empresas.id, { onDelete: "cascade" }),
    usuarioId: integer("usuario_id").notNull(),
    chave: varchar("chave", { length: 200 }).notNull(),
    autoriza: boolean("autoriza").notNull(),
  },
  t => [
    uniqueIndex("usuario_excecoes_unica").on(t.usuarioId, t.chave),
    index("usuario_excecoes_empresa").on(t.empresaId),
    foreignKey({ columns: [t.usuarioId, t.empresaId], foreignColumns: [usuarios.id, usuarios.empresaId], name: "usuario_excecoes_usuario_fk" }).onDelete("cascade"),
  ],
);

/**
 * Cada aparelho conectado. O cookie leva um código sorteado; aqui fica só a impressão digital dele (sha-256),
 * então quem ler o banco não consegue usar a sessão. Trocar a senha encerra as outras sessões.
 */
export const sessoes = pgTable(
  "sessoes",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    usuarioId: integer("usuario_id")
      .notNull()
      .references(() => usuarios.id, { onDelete: "cascade" }),
    /** Fábrica do usuário; para o Master, a fábrica em que ele entrou (ou vazio no painel da plataforma). */
    empresaId: integer("empresa_id").references(() => empresas.id, { onDelete: "cascade" }),
    digital: varchar("digital", { length: 64 }).notNull(),
    aparelho: varchar("aparelho", { length: 200 }),
    ip: varchar("ip", { length: 64 }),
    criadaEm: quando("criada_em").notNull().defaultNow(),
    ultimoUso: quando("ultimo_uso").notNull().defaultNow(),
    encerradaEm: quando("encerrada_em"),
    /** "Ver o sistema como" (só leitura, vence sozinho): a pessoa que o Master está vendo. */
    verComoUsuarioId: integer("ver_como_usuario_id").references(() => usuarios.id, { onDelete: "set null" }),
    verComoAte: quando("ver_como_ate"),
    /** Unidade escolhida no seletor da barra (vazio = todas as que a pessoa vê). Conferida a cada pedido. */
    unidadeAtual: integer("unidade_atual"),
  },
  t => [uniqueIndex("sessoes_digital_unica").on(t.digital), index("sessoes_usuario").on(t.usuarioId)],
);

/** Tentativas de entrar (certas e erradas): base da trava de tentativas e do alarme de invasão. */
export const tentativasDeEntrada = pgTable(
  "tentativas_de_entrada",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    usuarioDigitado: varchar("usuario_digitado", { length: 60 }).notNull(),
    ip: varchar("ip", { length: 64 }),
    deuCerto: boolean("deu_certo").notNull(),
    quando: quando("quando").notNull().defaultNow(),
  },
  t => [index("tentativas_usuario_quando").on(t.usuarioDigitado, t.quando), index("tentativas_ip_quando").on(t.ip, t.quando)],
);

/**
 * Histórico de cada cadastro (regra do ERP de 30/11): quem criou ou alterou o quê, com o antes e o depois.
 * Não é vigiar o que a pessoa faz: só alterações de cadastro e ações sensíveis.
 */
export const historico = pgTable(
  "historico",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    empresaId: integer("empresa_id")
      .notNull()
      .references(() => empresas.id, { onDelete: "cascade" }),
    usuarioId: integer("usuario_id").references(() => usuarios.id, { onDelete: "set null" }),
    usuarioNome: varchar("usuario_nome", { length: 120 }).notNull(),
    tipo: varchar("tipo", { length: 40 }).notNull(),
    registroId: varchar("registro_id", { length: 40 }).notNull(),
    registroNome: varchar("registro_nome", { length: 200 }),
    acao: varchar("acao", { length: 20 }).notNull(),
    mudancas: jsonb("mudancas").$type<[string, string | null, string | null][]>().notNull().default([]),
    onde: varchar("onde", { length: 120 }),
    quando: quando("quando").notNull().defaultNow(),
  },
  t => [
    index("historico_empresa_quando").on(t.empresaId, t.quando),
    index("historico_registro").on(t.empresaId, t.tipo, t.registroId),
  ],
);

/** Erros inesperados e acessos negados, agrupados, para o painel do Master ("Erros recentes"). */
export const errosDoSistema = pgTable(
  "erros_do_sistema",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    tipo: varchar("tipo", { length: 20 }).notNull(),
    onde: varchar("onde", { length: 120 }).notNull(),
    resumo: varchar("resumo", { length: 2000 }).notNull(),
    usuarioId: integer("usuario_id"),
    empresaId: integer("empresa_id"),
    quantidade: integer("quantidade").notNull().default(1),
    primeiraVez: quando("primeira_vez").notNull().defaultNow(),
    ultimaVez: quando("ultima_vez").notNull().defaultNow(),
    resolvido: boolean("resolvido").notNull().default(false),
  },
  t => [index("erros_ultima_vez").on(t.ultimaVez)],
);

/* ───────────── Centro de controle da plataforma (17/12) ───────────── */

/**
 * Contrato de cada fábrica com a plataforma: só o Master vê. Usa `fabrica_id` (e não `empresa_id`) de
 * propósito: é tabela da plataforma, a fábrica não enxerga nem o próprio contrato por aqui.
 */
export const assinaturas = pgTable("assinaturas", {
  fabricaId: integer("fabrica_id")
    .primaryKey()
    .references(() => empresas.id, { onDelete: "cascade" }),
  plano: varchar("plano", { length: 60 }),
  valorMensal: numeric("valor_mensal", { precision: 12, scale: 2 }),
  diaVencimento: integer("dia_vencimento"),
  inicioContrato: date("inicio_contrato", { mode: "string" }),
  /** Fim do contrato: o centro de controle avisa 30 e 7 dias antes. */
  fimContrato: date("fim_contrato", { mode: "string" }),
  limiteUsuarios: integer("limite_usuarios"),
  contatoNome: varchar("contato_nome", { length: 120 }),
  contatoEmail: varchar("contato_email", { length: 160 }),
  contatoTelefone: varchar("contato_telefone", { length: 30 }),
  anotacoes: varchar("anotacoes", { length: 4000 }),
  dadosApagadosEm: quando("dados_apagados_em"),
  atualizadaEm: quando("atualizada_em").notNull().defaultNow(),
});

/** Mensalidades de cada fábrica (o que a plataforma recebe). */
export const mensalidades = pgTable(
  "mensalidades",
  {
    id: serial("id").primaryKey(),
    fabricaId: integer("fabrica_id")
      .notNull()
      .references(() => empresas.id, { onDelete: "cascade" }),
    competencia: varchar("competencia", { length: 7 }).notNull(),
    valor: numeric("valor", { precision: 12, scale: 2 }).notNull(),
    vencimento: date("vencimento", { mode: "string" }).notNull(),
    pagoEm: date("pago_em", { mode: "string" }),
    forma: varchar("forma", { length: 30 }),
    observacao: varchar("observacao", { length: 300 }),
    criadaEm: quando("criada_em").notNull().defaultNow(),
  },
  t => [uniqueIndex("mensalidades_fabrica_competencia").on(t.fabricaId, t.competencia), index("mensalidades_vencimento").on(t.vencimento)],
);

/** O que o Master fez na plataforma (criar fábrica, entrar, ver como, redefinir senha, apagar dados…). */
export const acoesDaPlataforma = pgTable(
  "acoes_da_plataforma",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    usuarioId: integer("usuario_id"),
    usuarioNome: varchar("usuario_nome", { length: 120 }).notNull(),
    acao: varchar("acao", { length: 60 }).notNull(),
    detalhe: varchar("detalhe", { length: 500 }),
    fabricaId: integer("fabrica_id"),
    quando: quando("quando").notNull().defaultNow(),
  },
  t => [index("acoes_plataforma_quando").on(t.quando)],
);

/** Comunicados da plataforma para todas as fábricas (fabrica_id vazio) ou para uma só. */
export const comunicados = pgTable("comunicados", {
  id: serial("id").primaryKey(),
  titulo: varchar("titulo", { length: 120 }).notNull(),
  texto: varchar("texto", { length: 2000 }).notNull(),
  tipo: varchar("tipo", { length: 10 }).notNull().default("info"),
  fabricaId: integer("fabrica_id").references(() => empresas.id, { onDelete: "cascade" }),
  inicio: quando("inicio").notNull().defaultNow(),
  fim: quando("fim"),
  criadoPor: varchar("criado_por", { length: 120 }).notNull(),
  criadoEm: quando("criado_em").notNull().defaultNow(),
});

/** Quem já fechou cada comunicado (é da fábrica: cada fábrica só vê os seus). */
export const comunicadosLidos = pgTable(
  "comunicados_lidos",
  {
    empresaId: integer("empresa_id")
      .notNull()
      .references(() => empresas.id, { onDelete: "cascade" }),
    usuarioId: integer("usuario_id")
      .notNull()
      .references(() => usuarios.id, { onDelete: "cascade" }),
    comunicadoId: integer("comunicado_id")
      .notNull()
      .references(() => comunicados.id, { onDelete: "cascade" }),
    lidoEm: quando("lido_em").notNull().defaultNow(),
  },
  t => [
    uniqueIndex("comunicados_lidos_unico").on(t.usuarioId, t.comunicadoId),
    index("comunicados_lidos_empresa").on(t.empresaId),
    // A pessoa precisa ser da MESMA fábrica da linha: o banco recusa ligação entre fábricas.
    foreignKey({ name: "comunicados_lidos_mesma_fabrica", columns: [t.usuarioId, t.empresaId], foreignColumns: [usuarios.id, usuarios.empresaId] }).onDelete("cascade"),
  ],
);

/** Chamados de suporte abertos pelas fábricas (Suporte › Chamados); o Master responde no centro de controle. */
export const chamados = pgTable(
  "chamados",
  {
    id: serial("id").primaryKey(),
    empresaId: integer("empresa_id")
      .notNull()
      .references(() => empresas.id, { onDelete: "cascade" }),
    numero: integer("numero").notNull(),
    abertoPor: integer("aberto_por").references(() => usuarios.id, { onDelete: "set null" }),
    abertoPorNome: varchar("aberto_por_nome", { length: 120 }).notNull(),
    titulo: varchar("titulo", { length: 120 }).notNull(),
    tipo: varchar("tipo", { length: 20 }).notNull().default("ajuda"),
    prioridade: varchar("prioridade", { length: 10 }).notNull().default("normal"),
    situacao: varchar("situacao", { length: 20 }).notNull().default("aberto"),
    criadoEm: quando("criado_em").notNull().defaultNow(),
    atualizadoEm: quando("atualizado_em").notNull().defaultNow(),
  },
  t => [
    uniqueIndex("chamados_numero_por_empresa").on(t.empresaId, t.numero),
    unique("chamados_id_empresa").on(t.id, t.empresaId),
    index("chamados_empresa_situacao").on(t.empresaId, t.situacao),
    check("chamados_situacao_valida", sql`${t.situacao} in ('aberto', 'em_andamento', 'resolvido')`),
  ],
);

export const mensagensDeChamado = pgTable(
  "mensagens_de_chamado",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    empresaId: integer("empresa_id")
      .notNull()
      .references(() => empresas.id, { onDelete: "cascade" }),
    chamadoId: integer("chamado_id")
      .notNull()
      .references(() => chamados.id, { onDelete: "cascade" }),
    autorNome: varchar("autor_nome", { length: 120 }).notNull(),
    daPlataforma: boolean("da_plataforma").notNull().default(false),
    texto: varchar("texto", { length: 4000 }).notNull(),
    quando: quando("quando").notNull().defaultNow(),
  },
  t => [
    index("mensagens_chamado").on(t.chamadoId),
    // A mensagem precisa ser da MESMA fábrica do chamado: o banco recusa ligação entre fábricas.
    foreignKey({ name: "mensagens_mesma_fabrica", columns: [t.chamadoId, t.empresaId], foreignColumns: [chamados.id, chamados.empresaId] }).onDelete("cascade"),
  ],
);

/** Ajustes da plataforma (ex.: quando o Master marcou "Ciente" no alarme de invasão). */
export const ajustesDaPlataforma = pgTable("ajustes_da_plataforma", {
  chave: varchar("chave", { length: 60 }).primaryKey(),
  valor: varchar("valor", { length: 500 }).notNull(),
  atualizadoEm: quando("atualizado_em").notNull().defaultNow(),
});

/**
 * Avisos ao dono da plataforma (chamado urgente, alarme de invasão, contrato perto de vencer…).
 * Ficam aqui e aparecem no centro de controle; se o e-mail estiver configurado, também vão por e-mail.
 * A `chave` impede aviso repetido (ex.: "contrato:3:2027-06-30:30").
 */
export const avisosAoDono = pgTable(
  "avisos_ao_dono",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    chave: varchar("chave", { length: 120 }).notNull(),
    tipo: varchar("tipo", { length: 30 }).notNull(),
    titulo: varchar("titulo", { length: 160 }).notNull(),
    texto: varchar("texto", { length: 1000 }).notNull(),
    link: varchar("link", { length: 200 }),
    fabricaId: integer("fabrica_id"),
    criadoEm: quando("criado_em").notNull().defaultNow(),
    enviadoEm: quando("enviado_em"),
    tentativasDeEnvio: integer("tentativas_de_envio").notNull().default(0),
    lidoEm: quando("lido_em"),
  },
  t => [uniqueIndex("avisos_chave_unica").on(t.chave), index("avisos_criado").on(t.criadoEm)],
);

/** Versões publicadas do sistema ("o que mudou"), anotadas sozinhas a cada publicação da produção. */
export const versoes = pgTable(
  "versoes",
  {
    id: serial("id").primaryKey(),
    versao: varchar("versao", { length: 40 }).notNull(),
    mensagem: varchar("mensagem", { length: 300 }),
    notas: varchar("notas", { length: 2000 }),
    publicadaEm: quando("publicada_em").notNull().defaultNow(),
  },
  t => [uniqueIndex("versoes_versao_unica").on(t.versao)],
);
