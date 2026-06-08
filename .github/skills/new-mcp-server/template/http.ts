/**
 * Minimal structural req/res shapes so the OAuth + MCP handlers stay decoupled
 * from Express. The Express `Request`/`Response` that `onRequest` passes satisfy
 * these structurally, so the handlers are easy to unit-test with fakes too.
 */

export interface HttpReq {
  method: string;
  path: string;
  query: Record<string, unknown>;
  body: unknown;
  headers: Record<string, string | string[] | undefined>;
}

export interface HttpRes {
  status(code: number): HttpRes;
  set(field: string, value: string): HttpRes;
  json(body: unknown): void;
  send(body: string): void;
  end(): void;
}

/** First value of a header that may arrive as string | string[]. */
export function header(req: HttpReq, name: string): string | undefined {
  const v = req.headers[name.toLowerCase()];
  return Array.isArray(v) ? v[0] : v;
}

/**
 * The public domain the connector + OAuth flow must run on. Behind Firebase
 * Hosting → Cloud Run, the `Host` header becomes the internal `*.run.app`
 * service host and the public domain only survives in `X-Forwarded-Host`. We
 * pin the canonical domain so every OAuth endpoint, the token audience, and the
 * Firebase-auth page origin stay consistent (and authorized).
 *
 * Set MCP_CANONICAL_BASE_URL (env) or replace the fallback with your domain.
 */
export const CANONICAL_BASE_URL =
  process.env.MCP_CANONICAL_BASE_URL ?? "https://your-app.example.com";

/** Reconstruct the public base URL (scheme + host) behind Hosting / Run. */
export function baseUrlOf(req: HttpReq): string {
  const fwdHost = header(req, "x-forwarded-host");
  const host = fwdHost || header(req, "host");
  // Internal Run/Functions hosts must never leak into the OAuth metadata.
  if (!host || host.endsWith(".run.app") || host.endsWith(".cloudfunctions.net")) {
    return CANONICAL_BASE_URL;
  }
  const proto = (header(req, "x-forwarded-proto") || "https").split(",")[0].trim();
  return `${proto}://${host}`;
}

/** True when the request path ends with `suffix` (tolerant of a function prefix). */
export function pathEndsWith(path: string, suffix: string): boolean {
  return path === suffix || path.endsWith(suffix);
}

export function sendJson(res: HttpRes, code: number, body: unknown): void {
  res.status(code).set("Content-Type", "application/json").json(body);
}
