import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * PKCE (RFC 7636) helpers — we only support the `S256` method (the MCP spec
 * requires it). Pure and isolation-testable.
 */

function base64url(input: Buffer): string {
  return input.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** The S256 challenge for a given verifier: base64url(SHA-256(verifier)). */
export function s256Challenge(verifier: string): string {
  return base64url(createHash("sha256").update(verifier).digest());
}

/** Constant-time check that `verifier` matches the stored `challenge`. */
export function verifyPkce(verifier: string, challenge: string): boolean {
  if (!verifier || !challenge) return false;
  const a = Buffer.from(s256Challenge(verifier));
  const b = Buffer.from(challenge);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** A URL-safe random opaque token (auth codes, refresh tokens, client ids). */
export function randomToken(bytes = 32): string {
  return base64url(randomBytes(bytes));
}
