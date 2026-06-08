import { onRequest } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import { logger } from "firebase-functions/v2";
import { baseUrlOf, sendJson, type HttpReq, type HttpRes } from "./http";
import {
  handleProtectedResourceMetadata,
  handleAuthServerMetadata,
  handleRegister,
  handleAuthorize,
  handleApprove,
  handleToken,
} from "./auth/handlers";
import { authenticate, BearerError, wwwAuthenticate, type McpPrincipal } from "./auth/bearer";
import { dispatch } from "./rpc";
import { buildRegistry } from "./tools";

/**
 * `appMcp` — one HTTP function that is both the OAuth 2.1 authorization +
 * resource server and the MCP (Streamable HTTP / JSON-RPC) tools endpoint. It is
 * reached at clean root paths via Firebase Hosting rewrites and routes on the
 * request path. Rename the export, bind the secrets your tools need, and
 * re-export it from functions/nodejs/src/index.ts. See SKILL.md.
 */

const REGION = "europe-west4";
// The HS256 signing key for the access tokens. Set it with:
//   firebase functions:secrets:set MCP_TOKEN_SIGNING_KEY
const MCP_TOKEN_SIGNING_KEY = defineSecret("MCP_TOKEN_SIGNING_KEY");

// Add any secrets your tools need to `secrets: [...]` below and pass them into
// buildRegistry(deps) so the handlers can close over them.
const TOOLS = buildRegistry();

function setCors(res: HttpRes): void {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Headers", "Authorization, Content-Type, Mcp-Session-Id, MCP-Protocol-Version");
  res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.set("Access-Control-Expose-Headers", "WWW-Authenticate, Mcp-Session-Id");
}

export const appMcp = onRequest(
  {
    region: REGION,
    secrets: [MCP_TOKEN_SIGNING_KEY],
    cors: false, // handled manually
    minInstances: 0,
    maxInstances: 10,
    timeoutSeconds: 120,
    memory: "512MiB",
  },
  async (req, res) => {
    const request = req as unknown as HttpReq;
    const response = res as unknown as HttpRes;
    setCors(response);

    if (request.method === "OPTIONS") {
      response.status(204).end();
      return;
    }

    const path = request.path || "/";
    const baseUrl = baseUrlOf(request);

    try {
      // ── Discovery (tolerant of an appended resource path) ──────────────
      if (path.includes("/.well-known/oauth-protected-resource")) {
        return handleProtectedResourceMetadata(response, baseUrl);
      }
      if (path.includes("/.well-known/oauth-authorization-server")) {
        return handleAuthServerMetadata(response, baseUrl);
      }

      // ── OAuth endpoints ────────────────────────────────────────────────
      if (path.endsWith("/mcp/register")) {
        if (request.method !== "POST") return void sendJson(response, 405, { error: "use POST" });
        return void (await handleRegister(request, response));
      }
      if (path.endsWith("/mcp/authorize/approve")) {
        if (request.method !== "POST") return void sendJson(response, 405, { error: "use POST" });
        return void (await handleApprove(request, response, baseUrl));
      }
      if (path.endsWith("/mcp/authorize")) {
        return void (await handleAuthorize(request, response));
      }
      if (path.endsWith("/mcp/token")) {
        if (request.method !== "POST") return void sendJson(response, 405, { error: "use POST" });
        return void (await handleToken(request, response, baseUrl, MCP_TOKEN_SIGNING_KEY.value()));
      }

      // ── MCP JSON-RPC endpoint ─────────────────────────────────────────
      if (path === "/mcp" || path.endsWith("/mcp")) {
        return void (await handleMcp(request, response, baseUrl));
      }

      sendJson(response, 404, { error: "not_found" });
    } catch (err) {
      logger.error("appMcp failed", {
        path,
        message: err instanceof Error ? err.message : String(err),
      });
      sendJson(response, 500, { error: "server_error" });
    }
  },
);

async function handleMcp(req: HttpReq, res: HttpRes, baseUrl: string): Promise<void> {
  if (req.method === "GET") {
    // We don't offer a server-initiated SSE stream; tools answer per POST.
    res.status(405).set("Allow", "POST").json({ error: "method_not_allowed" });
    return;
  }
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "method_not_allowed" });
    return;
  }

  // Authenticate. A missing/invalid token returns 401 + WWW-Authenticate, which
  // is exactly what triggers the MCP client's OAuth discovery + login.
  let principal: McpPrincipal;
  try {
    principal = await authenticate(req, baseUrl, MCP_TOKEN_SIGNING_KEY.value());
  } catch (err) {
    if (err instanceof BearerError) {
      res
        .status(401)
        .set("WWW-Authenticate", wwwAuthenticate(baseUrl))
        .json({ error: "invalid_token", error_description: err.message });
      return;
    }
    throw err;
  }

  const body = req.body;
  const messages = Array.isArray(body) ? body : [body];
  const responses = [];
  for (const message of messages) {
    const out = await dispatch(message, TOOLS, principal);
    if (out) responses.push(out);
  }

  if (responses.length === 0) {
    res.status(202).end(); // only notifications: nothing to return
    return;
  }
  res.status(200).set("Content-Type", "application/json").json(Array.isArray(body) ? responses : responses[0]);
}
