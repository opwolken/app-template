import { defineConfig } from "vitest/config";

/**
 * Unit tests — pure logic, no Firebase/emulator. The Firebase client module is
 * mocked in tests that import entities. Emulator tests (`*.rules.test.ts`) run
 * via `vitest.rules.config.ts` and are excluded here.
 */
export default defineConfig({
  resolve: { alias: { "@": process.cwd() } },
  test: {
    environment: "node",
    include: ["**/*.test.ts"],
    exclude: ["**/node_modules/**", "**/*.rules.test.ts"],
  },
});
