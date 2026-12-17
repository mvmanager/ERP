CREATE TABLE "empresas" (
	"id" serial PRIMARY KEY NOT NULL,
	"nome" varchar(120) NOT NULL,
	"nome_fantasia" varchar(120),
	"cnpj" varchar(14),
	"ativa" boolean DEFAULT true NOT NULL,
	"criada_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizada_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "erros_do_sistema" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"tipo" varchar(20) NOT NULL,
	"onde" varchar(120) NOT NULL,
	"resumo" varchar(2000) NOT NULL,
	"usuario_id" integer,
	"empresa_id" integer,
	"quantidade" integer DEFAULT 1 NOT NULL,
	"primeira_vez" timestamp with time zone DEFAULT now() NOT NULL,
	"ultima_vez" timestamp with time zone DEFAULT now() NOT NULL,
	"resolvido" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "historico" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"empresa_id" integer NOT NULL,
	"usuario_id" integer,
	"usuario_nome" varchar(120) NOT NULL,
	"tipo" varchar(40) NOT NULL,
	"registro_id" varchar(40) NOT NULL,
	"registro_nome" varchar(200),
	"acao" varchar(20) NOT NULL,
	"mudancas" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"onde" varchar(120),
	"quando" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessoes" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"usuario_id" integer NOT NULL,
	"empresa_id" integer,
	"digital" varchar(64) NOT NULL,
	"aparelho" varchar(200),
	"ip" varchar(64),
	"criada_em" timestamp with time zone DEFAULT now() NOT NULL,
	"ultimo_uso" timestamp with time zone DEFAULT now() NOT NULL,
	"encerrada_em" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "tentativas_de_entrada" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"usuario_digitado" varchar(60) NOT NULL,
	"ip" varchar(64),
	"deu_certo" boolean NOT NULL,
	"quando" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "usuarios" (
	"id" serial PRIMARY KEY NOT NULL,
	"empresa_id" integer,
	"usuario" varchar(60) NOT NULL,
	"nome" varchar(120) NOT NULL,
	"email" varchar(160),
	"papel" varchar(20) DEFAULT 'usuario' NOT NULL,
	"senha_hash" varchar(100) NOT NULL,
	"trocar_senha" boolean DEFAULT true NOT NULL,
	"senha_alterada_em" timestamp with time zone DEFAULT now() NOT NULL,
	"ativo" boolean DEFAULT true NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usuarios_papel_valido" CHECK ("usuarios"."papel" in ('master', 'admin', 'usuario')),
	CONSTRAINT "usuarios_master_sem_empresa" CHECK (("usuarios"."papel" = 'master' and "usuarios"."empresa_id" is null) or ("usuarios"."papel" <> 'master' and "usuarios"."empresa_id" is not null))
);
--> statement-breakpoint
ALTER TABLE "historico" ADD CONSTRAINT "historico_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "historico" ADD CONSTRAINT "historico_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessoes" ADD CONSTRAINT "sessoes_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessoes" ADD CONSTRAINT "sessoes_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "empresas_nome_unico" ON "empresas" USING btree (lower("nome"));--> statement-breakpoint
CREATE UNIQUE INDEX "empresas_cnpj_unico" ON "empresas" USING btree ("cnpj");--> statement-breakpoint
CREATE INDEX "erros_ultima_vez" ON "erros_do_sistema" USING btree ("ultima_vez");--> statement-breakpoint
CREATE INDEX "historico_empresa_quando" ON "historico" USING btree ("empresa_id","quando");--> statement-breakpoint
CREATE INDEX "historico_registro" ON "historico" USING btree ("empresa_id","tipo","registro_id");--> statement-breakpoint
CREATE UNIQUE INDEX "sessoes_digital_unica" ON "sessoes" USING btree ("digital");--> statement-breakpoint
CREATE INDEX "sessoes_usuario" ON "sessoes" USING btree ("usuario_id");--> statement-breakpoint
CREATE INDEX "tentativas_usuario_quando" ON "tentativas_de_entrada" USING btree ("usuario_digitado","quando");--> statement-breakpoint
CREATE INDEX "tentativas_ip_quando" ON "tentativas_de_entrada" USING btree ("ip","quando");--> statement-breakpoint
CREATE UNIQUE INDEX "usuarios_usuario_unico" ON "usuarios" USING btree (lower("usuario"));--> statement-breakpoint
CREATE INDEX "usuarios_empresa" ON "usuarios" USING btree ("empresa_id");