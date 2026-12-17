import { sql } from "drizzle-orm";
import {
  bigserial,
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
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
  },
  t => [
    uniqueIndex("usuarios_usuario_unico").on(sql`lower(${t.usuario})`),
    index("usuarios_empresa").on(t.empresaId),
    check("usuarios_papel_valido", sql`${t.papel} in ('master', 'admin', 'usuario')`),
    // Só o Master fica sem fábrica; ninguém de fábrica vira Master.
    check(
      "usuarios_master_sem_empresa",
      sql`(${t.papel} = 'master' and ${t.empresaId} is null) or (${t.papel} <> 'master' and ${t.empresaId} is not null)`,
    ),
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
