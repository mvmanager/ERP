ALTER TABLE "chamados" ADD CONSTRAINT "chamados_id_empresa" UNIQUE("id","empresa_id");
--> statement-breakpoint
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_id_empresa" UNIQUE("id","empresa_id");
--> statement-breakpoint
ALTER TABLE "comunicados_lidos" ADD CONSTRAINT "comunicados_lidos_mesma_fabrica" FOREIGN KEY ("usuario_id","empresa_id") REFERENCES "public"."usuarios"("id","empresa_id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "mensagens_de_chamado" ADD CONSTRAINT "mensagens_mesma_fabrica" FOREIGN KEY ("chamado_id","empresa_id") REFERENCES "public"."chamados"("id","empresa_id") ON DELETE cascade ON UPDATE no action;
