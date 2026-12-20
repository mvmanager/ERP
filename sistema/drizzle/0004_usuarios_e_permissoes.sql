CREATE TABLE "perfil_permissoes" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"empresa_id" integer NOT NULL,
	"perfil_id" integer NOT NULL,
	"chave" varchar(200) NOT NULL,
	"autoriza" boolean NOT NULL
);
--> statement-breakpoint
CREATE TABLE "perfis" (
	"id" serial PRIMARY KEY NOT NULL,
	"empresa_id" integer NOT NULL,
	"nome" varchar(80) NOT NULL,
	"descricao" varchar(300),
	"carteira" integer DEFAULT 2 NOT NULL,
	"modelo" varchar(20),
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "perfis_id_empresa" UNIQUE("id","empresa_id"),
	CONSTRAINT "perfis_carteira_valida" CHECK ("perfis"."carteira" between 0 and 2)
);
--> statement-breakpoint
CREATE TABLE "usuario_excecoes" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"empresa_id" integer NOT NULL,
	"usuario_id" integer NOT NULL,
	"chave" varchar(200) NOT NULL,
	"autoriza" boolean NOT NULL
);
--> statement-breakpoint
ALTER TABLE "usuarios" ADD COLUMN "perfil_id" integer;--> statement-breakpoint
ALTER TABLE "usuarios" ADD COLUMN "setor" varchar(60);--> statement-breakpoint
ALTER TABLE "usuarios" ADD COLUMN "celular" varchar(30);--> statement-breakpoint
ALTER TABLE "perfil_permissoes" ADD CONSTRAINT "perfil_permissoes_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "perfil_permissoes" ADD CONSTRAINT "perfil_permissoes_perfil_fk" FOREIGN KEY ("perfil_id","empresa_id") REFERENCES "public"."perfis"("id","empresa_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "perfis" ADD CONSTRAINT "perfis_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usuario_excecoes" ADD CONSTRAINT "usuario_excecoes_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usuario_excecoes" ADD CONSTRAINT "usuario_excecoes_usuario_fk" FOREIGN KEY ("usuario_id","empresa_id") REFERENCES "public"."usuarios"("id","empresa_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "perfil_permissoes_unica" ON "perfil_permissoes" USING btree ("perfil_id","chave");--> statement-breakpoint
CREATE INDEX "perfil_permissoes_empresa" ON "perfil_permissoes" USING btree ("empresa_id");--> statement-breakpoint
CREATE INDEX "perfis_empresa" ON "perfis" USING btree ("empresa_id");--> statement-breakpoint
CREATE UNIQUE INDEX "perfis_nome_unico" ON "perfis" USING btree ("empresa_id",lower("nome"));--> statement-breakpoint
CREATE UNIQUE INDEX "usuario_excecoes_unica" ON "usuario_excecoes" USING btree ("usuario_id","chave");--> statement-breakpoint
CREATE INDEX "usuario_excecoes_empresa" ON "usuario_excecoes" USING btree ("empresa_id");--> statement-breakpoint
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_perfil_fk" FOREIGN KEY ("perfil_id","empresa_id") REFERENCES "public"."perfis"("id","empresa_id") ON DELETE restrict ON UPDATE no action;