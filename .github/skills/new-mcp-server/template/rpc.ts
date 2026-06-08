import type { McpPrincipal } from "./auth/bearer";

/**
 * Compact MCP handler over JSON-RPC 2.0. The transport is stateless Streamable
 * HTTP: the client POSTs one JSON-RPC message and we answer with a single
 * `application/json` response (no SSE needed for request/response tools). We
 * implement just what a tools server needs: `initialize`, `tools/list`,
 * `tools/call`, `ping`, and the `notifications/*` no-ops.
 */

export const PROTOCOL_VERSION = "2025-06-18";
export const SERVER_INFO = { name: "app-mcp", version: "1.0.0" } as const;

export type ToolResult = { text: string; structured?: unknown; isError?: boolean };

export type ToolDef = {
  name: string;
  description: string;
  /** JSON Schema for the arguments object. */
  inputSchema: Record<string, unknown>;
  handler: (args: Record<string, unknown>, principal: McpPrincipal) => Promise<ToolResult>;
};

export type JsonRpcId = string | number | null;

type JsonRpcRequest = { jsonrpc: "2.0"; id?: JsonRpcId; method: string; params?: unknown };
type JsonRpcResponse = { jsonrpc: "2.0"; id: JsonRpcId; result?: unknown; error?: { code: number; message: string } };

function ok(id: JsonRpcId, result: unknown): JsonRpcResponse {
  return { jsonrpc: "2.0", id, result };
}
function err(id: JsonRpcId, code: number, message: string): JsonRpcResponse {
  return { jsonrpc: "2.0", id, error: { code, message } };
}

function asArgs(params: unknown): Record<string, unknown> {
  const p = params as { arguments?: unknown } | undefined;
  const a = p?.arguments;
  return a && typeof a === "object" ? (a as Record<string, unknown>) : {};
}

/**
 * Dispatch one JSON-RPC message. Returns the response object, or `null` for a
 * notification (no id) that needs no reply. `tools` is the registry; `principal`
 * is the authenticated caller (uid + role).
 */
export async function dispatch(
  message: unknown,
  tools: ToolDef[],
  principal: McpPrincipal,
): Promise<JsonRpcResponse | null> {
  const msg = message as JsonRpcRequest;
  if (!msg || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return err((msg && msg.id) ?? null, -32600, "Invalid Request");
  }
  const isNotification = msg.id === undefined || msg.id === null;
  const id = (msg.id ?? null) as JsonRpcId;

  switch (msg.method) {
    case "initialize": {
      const requested = (msg.params as { protocolVersion?: string })?.protocolVersion;
      return ok(id, {
        protocolVersion: typeof requested === "string" ? requested : PROTOCOL_VERSION,
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
      });
    }
    case "ping":
      return ok(id, {});
    case "notifications/initialized":
    case "notifications/cancelled":
      return null; // notifications: no reply
    case "tools/list":
      return ok(id, {
        tools: tools.map((t) => ({ name: t.name, description: t.description, inputSchema: t.inputSchema })),
      });
    case "tools/call": {
      const name = (msg.params as { name?: string })?.name;
      const tool = tools.find((t) => t.name === name);
      if (!tool) return err(id, -32602, `Unknown tool: ${name}`);
      try {
        const result = await tool.handler(asArgs(msg.params), principal);
        return ok(id, {
          content: [{ type: "text", text: result.text }],
          ...(result.structured !== undefined ? { structuredContent: result.structured } : {}),
          ...(result.isError ? { isError: true } : {}),
        });
      } catch (e) {
        // Tool execution errors are returned as an error *result* (isError) so
        // the model can read and react to them, per the MCP convention.
        const message2 = e instanceof Error ? e.message : String(e);
        return ok(id, { content: [{ type: "text", text: `Error: ${message2}` }], isError: true });
      }
    }
    default:
      return isNotification ? null : err(id, -32601, `Method not found: ${msg.method}`);
  }
}
