import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)).replace(/\/$/, "") },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // Tests never touch the real APIs or the dev database.
    env: { DATA_MODE: "mock", DEMO_OFFLINE: "", DB_PATH: ":memory:" },
  },
});
