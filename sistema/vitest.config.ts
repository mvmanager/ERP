import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@compartilhado": path.resolve(__dirname, "compartilhado") } },
  test: {
    include: ["testes/**/*.test.ts"],
    environment: "node",
    // Testes com banco de verdade dividem o mesmo banco local: um arquivo por vez.
    fileParallelism: false,
    testTimeout: 30_000,
  },
});
