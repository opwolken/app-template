import type { ToolDef } from "./rpc";

/**
 * Tool registry — REPLACE these examples with your app's capabilities.
 *
 * Each ToolDef has a name, a JSON-Schema for its arguments, and a handler that
 * receives the parsed args plus the authenticated `principal` (uid + role).
 * Reuse your existing service/deep modules via the Admin SDK; gate sensitive
 * actions on `principal.role`. Throwing inside a handler is fine — rpc.ts turns
 * it into an MCP error result the model can read and react to.
 *
 * If your tools need secrets/clients, pass them in via `buildRegistry(deps)` and
 * close over them in the handlers (see how index.ts calls this).
 */
export function buildRegistry(): ToolDef[] {
  return [
    {
      name: "whoami",
      description: "Return the authenticated user's id and role.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      async handler(_args, principal) {
        return {
          text: `You are ${principal.uid} (${principal.role}).`,
          structured: { uid: principal.uid, role: principal.role },
        };
      },
    },
    {
      name: "echo",
      description: "Echo a message back — a minimal example tool.",
      inputSchema: {
        type: "object",
        properties: { message: { type: "string", description: "Text to echo." } },
        required: ["message"],
        additionalProperties: false,
      },
      async handler(args) {
        return { text: String(args.message ?? "") };
      },
    },
  ];
}
