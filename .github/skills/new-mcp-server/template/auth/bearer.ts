import { verifyAccessToken, JwtError } from "./jwt";
import { getTokenVersion } from "./store";
import { resourceUrl } from "./metadata";
import { header, type HttpReq } from "../http";

/**
 * Verify the `Authorization: Bearer <jwt>` on an /mcp request: signature + expiry
 * (jwt.ts), audience (this resource), and the per-uid token version (kill-switch).
 * Throws `BearerError` (→ 401) on any failure; the caller adds the
 * `WWW-Authenticate` header pointing at the protected-resource metadata.
 */

export class BearerError extends Error {}

export type McpPrincipal = { uid: string; role: "admin" | "editor" };

export async function authenticate(req: HttpReq, baseUrl: string, secret: string): Promise<McpPrincipal> {
  const auth = header(req, "authorization");
  if (!auth?.startsWith("Bearer ")) throw new BearerError("missing bearer token");
  const token = auth.slice(7).trim();
  if (!token) throw new BearerError("missing bearer token");

  let claims;
  try {
    claims = verifyAccessToken(token, secret);
  } catch (err) {
    throw new BearerError(err instanceof JwtError ? err.message : "invalid token");
  }

  if (claims.aud !== resourceUrl(baseUrl)) throw new BearerError("wrong audience");
  if (claims.role !== "admin" && claims.role !== "editor") throw new BearerError("insufficient role");

  const currentTv = await getTokenVersion(claims.sub);
  if (claims.tv !== currentTv) throw new BearerError("token revoked");

  return { uid: claims.sub, role: claims.role };
}

/** The `WWW-Authenticate` value pointing at the protected-resource metadata. */
export function wwwAuthenticate(baseUrl: string): string {
  return `Bearer resource_metadata="${baseUrl}/.well-known/oauth-protected-resource"`;
}
