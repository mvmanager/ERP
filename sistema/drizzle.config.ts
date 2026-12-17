import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./servidor/banco/esquema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "postgres://localhost/erp" },
});
