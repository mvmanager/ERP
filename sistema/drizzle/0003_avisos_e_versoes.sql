CREATE TABLE "avisos_ao_dono" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"chave" varchar(120) NOT NULL,
	"tipo" varchar(30) NOT NULL,
	"titulo" varchar(160) NOT NULL,
	"texto" varchar(1000) NOT NULL,
	"link" varchar(200),
	"fabrica_id" integer,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"enviado_em" timestamp with time zone,
	"tentativas_de_envio" integer DEFAULT 0 NOT NULL,
	"lido_em" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "versoes" (
	"id" serial PRIMARY KEY NOT NULL,
	"versao" varchar(40) NOT NULL,
	"mensagem" varchar(300),
	"notas" varchar(2000),
	"publicada_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "assinaturas" ADD COLUMN "fim_contrato" date;--> statement-breakpoint
CREATE UNIQUE INDEX "avisos_chave_unica" ON "avisos_ao_dono" USING btree ("chave");--> statement-breakpoint
CREATE INDEX "avisos_criado" ON "avisos_ao_dono" USING btree ("criado_em");--> statement-breakpoint
CREATE UNIQUE INDEX "versoes_versao_unica" ON "versoes" USING btree ("versao");