CREATE TABLE "unidades" (
	"id" serial PRIMARY KEY NOT NULL,
	"empresa_id" integer NOT NULL,
	"nome" varchar(120) NOT NULL,
	"cnpj" varchar(14),
	"cidade" varchar(80),
	"uf" varchar(2),
	"matriz" boolean DEFAULT false NOT NULL,
	"ativa" boolean DEFAULT true NOT NULL,
	"criada_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizada_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "unidades_id_empresa" UNIQUE("id","empresa_id")
);
--> statement-breakpoint
CREATE TABLE "usuario_unidades" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"empresa_id" integer NOT NULL,
	"usuario_id" integer NOT NULL,
	"unidade_id" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "sessoes" ADD COLUMN "unidade_atual" integer;--> statement-breakpoint
ALTER TABLE "usuarios" ADD COLUMN "todas_unidades" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "unidades" ADD CONSTRAINT "unidades_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usuario_unidades" ADD CONSTRAINT "usuario_unidades_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usuario_unidades" ADD CONSTRAINT "usuario_unidades_usuario_fk" FOREIGN KEY ("usuario_id","empresa_id") REFERENCES "public"."usuarios"("id","empresa_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usuario_unidades" ADD CONSTRAINT "usuario_unidades_unidade_fk" FOREIGN KEY ("unidade_id","empresa_id") REFERENCES "public"."unidades"("id","empresa_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "unidades_empresa" ON "unidades" USING btree ("empresa_id");--> statement-breakpoint
CREATE UNIQUE INDEX "unidades_cnpj_unico" ON "unidades" USING btree ("cnpj");--> statement-breakpoint
CREATE UNIQUE INDEX "unidades_nome_unico" ON "unidades" USING btree ("empresa_id",lower("nome"));--> statement-breakpoint
CREATE UNIQUE INDEX "unidades_uma_matriz" ON "unidades" USING btree ("empresa_id") WHERE "unidades"."matriz";--> statement-breakpoint
CREATE UNIQUE INDEX "usuario_unidades_unica" ON "usuario_unidades" USING btree ("usuario_id","unidade_id");--> statement-breakpoint
CREATE INDEX "usuario_unidades_empresa" ON "usuario_unidades" USING btree ("empresa_id");--> statement-breakpoint
-- Cada fábrica que já existe ganha a sua matriz (com o CNPJ da fábrica).
INSERT INTO "unidades" ("empresa_id", "nome", "cnpj", "matriz") SELECT "id", 'Matriz', "cnpj", true FROM "empresas" WHERE NOT EXISTS (SELECT 1 FROM "unidades" u WHERE u."empresa_id" = "empresas"."id" AND u."matriz");
