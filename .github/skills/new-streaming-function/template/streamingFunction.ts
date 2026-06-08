import { onRequest } from "firebase-functions/v2/https";
import { logger } from "firebase-functions/v2";
import { getAuth } from "firebase-admin/auth";
import { z } from "zod";

const REGION = "europe-west4";

// Allow-list the origins that may call this streaming endpoint. Replace with
// your hosting domains.
const ALLOWED_ORIGINS = [
  /^http:\/\/localhost:\d+$/,
  /^https:\/\/your-app\.web\.app$/,
  /^https:\/\/your-app\.example\.com$/,
];
function isAllowedOrigin(origin?: string): boolean {
  return !!origin && ALLOWED_ORIGINS.some((re) => re.test(origin));
}

const bodySchema = z.object({
  message: z.string().min(1).max(2000),
});

/**
 * Streaming endpoint (HTTP + Server-Sent Events).
 *
 * This is an `onRequest` function (not a callable) because it streams: callables
 * buffer the whole response. It verifies `Authorization: Bearer <ID-token>`
 * itself, checks the editor/admin role claim, allow-lists CORS to the hosting
 * origins, then streams events as SSE. Keep it read/stream-only — every real
 * write should go through a separate callable, confirmation-first.
 */
export const streamExample = onRequest(
  {
    region: REGION,
    cors: false, // handled manually so we can allow-list + stream
    maxInstances: 10,
    timeoutSeconds: 120,
    memory: "256MiB",
  },
  async (req, res) => {
    const origin = req.headers.origin;
    const allowed = isAllowedOrigin(origin);
    if (allowed) {
      res.set("Access-Control-Allow-Origin", origin!);
      res.set("Vary", "Origin");
      res.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
      res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    }

    if (req.method === "OPTIONS") {
      res.status(allowed ? 204 : 403).end();
      return;
    }
    if (!allowed) {
      res.status(403).json({ error: "Origin not allowed." });
      return;
    }
    if (req.method !== "POST") {
      res.status(405).json({ error: "Use POST." });
      return;
    }

    // --- Auth: verify the Bearer ID token + role claim -------------------
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      res.status(401).json({ error: "Missing bearer token." });
      return;
    }
    let uid: string;
    try {
      const decoded = await getAuth().verifyIdToken(authHeader.slice(7));
      if (decoded.role !== "admin" && decoded.role !== "editor") {
        res.status(403).json({ error: "Editor role required." });
        return;
      }
      uid = decoded.uid;
    } catch {
      res.status(401).json({ error: "Invalid token." });
      return;
    }

    const parsed = bodySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    // --- Open the SSE stream ---------------------------------------------
    res.set("Content-Type", "text/event-stream");
    res.set("Cache-Control", "no-cache, no-transform");
    res.set("Connection", "keep-alive");
    res.flushHeaders?.();

    const send = (event: unknown) => res.write(`data: ${JSON.stringify(event)}\n\n`);

    try {
      send({ type: "start" });
      // Replace this demo producer with your real source — e.g. pump a Gemini /
      // LLM streaming response, forwarding each delta as a "chunk" event.
      for (const word of parsed.data.message.split(" ")) {
        send({ type: "chunk", text: word + " " });
        await new Promise((r) => setTimeout(r, 50));
      }
      send({ type: "done", uid });
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      logger.error("streamExample failed", { message });
      send({ type: "error", message });
    } finally {
      res.end();
    }
  },
);
