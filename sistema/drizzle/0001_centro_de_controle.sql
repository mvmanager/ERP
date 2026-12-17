CREATE TABLE "acoes_da_plataforma" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"usuario_id" integer,
	"usuario_nome" varchar(120) NOT NULL,
	"acao" varchar(60) NOT NULL,
	"detalhe" varchar(500),
	"fabrica_id" integer,
	"quando" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ajustes_da_plataforma" (
	"chave" varchar(60) PRIMARY KEY NOT NULL,
	"valor" varchar(500) NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "assinaturas" (
	"fabrica_id" integer PRIMARY KEY NOT NULL,
	"plano" varchar(60),
	"valor_mensal" numeric(12, 2),
	"dia_vencimento" integer,
	"inicio_contrato" date,
	"limite_usuarios" integer,
	"contato_nome" varchar(120),
	"contato_email" varchar(160),
	"contato_telefone" varchar(30),
	"anotacoes" varchar(4000),
	"dados_apagados_em" timestamp with time zone,
	"atualizada_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chamados" (
	"id" serial PRIMARY KEY NOT NULL,
	"empresa_id" integer NOT NULL,
	"numero" integer NOT NULL,
	"aberto_por" integer,
	"aberto_por_nome" varchar(120) NOT NULL,
	"titulo" varchar(120) NOT NULL,
	"tipo" varchar(20) DEFAULT 'ajuda' NOT NULL,
	"prioridade" varchar(10) DEFAULT 'normal' NOT NULL,
	"situacao" varchar(20) DEFAULT 'aberto' NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chamados_situacao_valida" CHECK ("chamados"."situacao" in ('aberto', 'em_andamento', 'resolvido'))
);
--> statement-breakpoint
CREATE TABLE "comunicados" (
	"id" serial PRIMARY KEY NOT NULL,
	"titulo" varchar(120) NOT NULL,
	"texto" varchar(2000) NOT NULL,
	"tipo" varchar(10) DEFAULT 'info' NOT NULL,
	"fabrica_id" integer,
	"inicio" timestamp with time zone DEFAULT now() NOT NULL,
	"fim" timestamp with time zone,
	"criado_por" varchar(120) NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "comunicados_lidos" (
	"empresa_id" integer NOT NULL,
	"usuario_id" integer NOT NULL,
	"comunicado_id" integer NOT NULL,
	"lido_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mensagens_de_chamado" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"empresa_id" integer NOT NULL,
	"chamado_id" integer NOT NULL,
	"autor_nome" varchar(120) NOT NULL,
	"da_plataforma" boolean DEFAULT false NOT NULL,
	"texto" varchar(4000) NOT NULL,
	"quando" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mensalidades" (
	"id" serial PRIMARY KEY NOT NULL,
	"fabrica_id" integer NOT NULL,
	"competencia" varchar(7) NOT NULL,
	"valor" numeric(12, 2) NOT NULL,
	"vencimento" date NOT NULL,
	"pago_em" date,
	"forma" varchar(30),
	"observacao" varchar(300),
	"criada_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "sessoes" ADD COLUMN "ver_como_usuario_id" integer;--> statement-breakpoint
ALTER TABLE "sessoes" ADD COLUMN "ver_como_ate" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "assinaturas" ADD CONSTRAINT "assinaturas_fabrica_id_empresas_id_fk" FOREIGN KEY ("fabrica_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chamados" ADD CONSTRAINT "chamados_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chamados" ADD CONSTRAINT "chamados_aberto_por_usuarios_id_fk" FOREIGN KEY ("aberto_por") REFERENCES "public"."usuarios"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comunicados" ADD CONSTRAINT "comunicados_fabrica_id_empresas_id_fk" FOREIGN KEY ("fabrica_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comunicados_lidos" ADD CONSTRAINT "comunicados_lidos_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comunicados_lidos" ADD CONSTRAINT "comunicados_lidos_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comunicados_lidos" ADD CONSTRAINT "comunicados_lidos_comunicado_id_comunicados_id_fk" FOREIGN KEY ("comunicado_id") REFERENCES "public"."comunicados"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mensagens_de_chamado" ADD CONSTRAINT "mensagens_de_chamado_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mensagens_de_chamado" ADD CONSTRAINT "mensagens_de_chamado_chamado_id_chamados_id_fk" FOREIGN KEY ("chamado_id") REFERENCES "public"."chamados"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mensalidades" ADD CONSTRAINT "mensalidades_fabrica_id_empresas_id_fk" FOREIGN KEY ("fabrica_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "acoes_plataforma_quando" ON "acoes_da_plataforma" USING btree ("quando");--> statement-breakpoint
CREATE UNIQUE INDEX "chamados_numero_por_empresa" ON "chamados" USING btree ("empresa_id","numero");--> statement-breakpoint
CREATE INDEX "chamados_empresa_situacao" ON "chamados" USING btree ("empresa_id","situacao");--> statement-breakpoint
CREATE UNIQUE INDEX "comunicados_lidos_unico" ON "comunicados_lidos" USING btree ("usuario_id","comunicado_id");--> statement-breakpoint
CREATE INDEX "comunicados_lidos_empresa" ON "comunicados_lidos" USING btree ("empresa_id");--> statement-breakpoint
CREATE INDEX "mensagens_chamado" ON "mensagens_de_chamado" USING btree ("chamado_id");--> statement-breakpoint
CREATE UNIQUE INDEX "mensalidades_fabrica_competencia" ON "mensalidades" USING btree ("fabrica_id","competencia");--> statement-breakpoint
CREATE INDEX "mensalidades_vencimento" ON "mensalidades" USING btree ("vencimento");--> statement-breakpoint
ALTER TABLE "sessoes" ADD CONSTRAINT "sessoes_ver_como_usuario_id_usuarios_id_fk" FOREIGN KEY ("ver_como_usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE set null ON UPDATE no action;