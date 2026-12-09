import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    testTimeout: 30000,
    coverage: {
      provider: "v8",
      include: ["src/modules/**/*.ts", "src/lib/**/*.ts"],
      reporter: ["text", "json-summary", "html"],
      thresholds: { lines: 80, branches: 70 },
    },
  },
});
