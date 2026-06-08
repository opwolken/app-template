import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import type { Post } from "@/lib/entities/post";

/**
 * Regression test for the class of bug where `create()` wrote a doc WITHOUT
 * `createdAt` (the converter stripped the serverTimestamp), so it never
 * appeared in any `orderBy("createdAt")` query — saved but invisible.
 *
 * It exercises the real `postsService` by pointing the Firebase client's `db`
 * at an editor-authenticated Firestore emulator instance. Copy this file when
 * you scaffold a new entity to guard the same contract.
 *
 * Run with `npm run test:rules` (wraps the Firestore emulator automatically).
 */

let testEnv: RulesTestEnvironment;
let postsService: typeof import("@/lib/entities/post").postsService;

const input = {
  title: "Hello world",
  slug: "hello-world",
  status: "published",
  ownerId: "editor-uid",
} as unknown as Omit<Post, "id" | "createdAt" | "updatedAt">;

beforeAll(async () => {
  const [host, portStr] = (process.env.FIRESTORE_EMULATOR_HOST ?? "127.0.0.1:8080").split(":");
  testEnv = await initializeTestEnvironment({
    projectId: "demo-test",
    firestore: {
      rules: readFileSync(resolve(process.cwd(), "firestore.rules"), "utf8"),
      host,
      port: Number(portStr),
    },
  });

  // Point the app's Firestore at an editor-authenticated emulator context, then
  // (dynamically) import the service so it picks up the mocked db.
  const db = testEnv.authenticatedContext("editor-uid", { role: "editor" }).firestore();
  vi.doMock("@/lib/firebase/client", () => ({ db, app: {}, auth: {}, storage: {}, functions: {} }));
  ({ postsService } = await import("@/lib/entities/post"));
});

afterAll(async () => {
  await testEnv?.cleanup();
});

describe("postsService.create → list/get (createdAt must survive)", () => {
  it("a freshly created post appears in the createdAt-ordered list", async () => {
    const id = await postsService.create(input);

    const list = await postsService.list();
    expect(list.map((p) => p.id)).toContain(id);

    const got = await postsService.get(id);
    expect(got?.createdAt).toBeTruthy();
  });
});
