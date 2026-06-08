import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Minimal HS256 JWT sign/verify for the MCP OAuth layer.
 *
 * We issue and verify our own access tokens on a single resource server, so a
 * symmetric secret (the `MCP_TOKEN_SIGNING_KEY` Firebase secret) is enough — no
 * extra dependency, no keypair management. Pure and isolation-testable.
 */

export type AccessTokenClaims = {
  /** Subject — the Firebase uid. */
  sub: string;
  /** Role claim, mirrored so /mcp can gate without an Auth read. */
  role: "admin" | "editor";
  /** Audience — the MCP resource URL (e.g. https://host/mcp). */
  aud: string;
  /** Issuer — the authorization server base URL. */
  iss: string;
  /** Token version for the per-uid kill-switch; bump invalidates all tokens. */
  tv: number;
  iat: number;
  exp: number;
};

function base64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64urlJson(value: unknown): string {
  return base64url(JSON.stringify(value));
}

function sign(data: string, secret: string): string {
  return base64url(createHmac("sha256", secret).update(data).digest());
}

/** Sign an access token. `ttlSeconds` sets the `exp` from now. */
export function signAccessToken(
  claims: Omit<AccessTokenClaims, "iat" | "exp">,
  secret: string,
  ttlSeconds: number,
): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: AccessTokenClaims = { ...claims, iat: now, exp: now + ttlSeconds };
  const header = base64urlJson({ alg: "HS256", typ: "JWT" });
  const body = base64urlJson(payload);
  const signature = sign(`${header}.${body}`, secret);
  return `${header}.${body}.${signature}`;
}

export class JwtError extends Error {}

/**
 * Verify signature + expiry and return the claims. Throws `JwtError` on any
 * malformed/expired/tampered token. The caller still checks `aud` and `tv`.
 */
export function verifyAccessToken(token: string, secret: string): AccessTokenClaims {
  const parts = token.split(".");
  if (parts.length !== 3) throw new JwtError("malformed token");
  const [header, body, signature] = parts;

  const expected = sign(`${header}.${body}`, secret);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new JwtError("bad signature");

  let claims: AccessTokenClaims;
  try {
    claims = JSON.parse(Buffer.from(body, "base64").toString("utf8"));
  } catch {
    throw new JwtError("bad payload");
  }
  if (typeof claims.exp !== "number" || claims.exp < Math.floor(Date.now() / 1000)) {
    throw new JwtError("expired");
  }
  return claims;
}
