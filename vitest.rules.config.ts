import { defineConfig } from "vitest/config";

/**
 * Emulator-backed tests (`*.rules.test.ts`). Run against the Firestore
 * emulator — use `npm run test:rules`, which wraps this in `firebase
 * emulators:exec` so the emulator is started automatically.
 */
export default defineConfig({
  resolve: { alias: { "@": process.cwd() } },
  test: {
    environment: "node",
    include: ["**/*.rules.test.ts"],
    exclude: ["**/node_modules/**"],
    testTimeout: 20000,
    hookTimeout: 20000,
  },
});
