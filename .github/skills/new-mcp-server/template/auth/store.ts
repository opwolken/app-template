import { getFirestore, FieldValue, Timestamp } from "firebase-admin/firestore";
import { createHash } from "node:crypto";
import { randomToken } from "./pkce";

/**
 * Firestore-backed persistence for the MCP OAuth layer: registered clients,
 * single-use authorization codes, rotating refresh tokens, and a per-uid token
 * version (the kill-switch). All collections are server-only — `firestore.rules`
 * denies client access; only the Admin SDK (which bypasses rules) touches them.
 *
 * Raw refresh tokens are never stored: we keep a SHA-256 hash and look up by hash.
 */

const CLIENTS = "mcpClients";
const AUTH_CODES = "mcpAuthCodes";
const REFRESH = "mcpRefreshTokens";
const TOKEN_VERSIONS = "mcpTokenVersions";

const AUTH_CODE_TTL_MS = 5 * 60_000; // 5 minutes
const REFRESH_TTL_MS = 90 * 24 * 60 * 60_000; // ~90 days

function db() {
  return getFirestore();
}

function hash(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

// ── Clients (Dynamic Client Registration) ──────────────────────────────────

export type ClientRecord = {
  client_id: string;
  redirect_uris: string[];
  client_name?: string;
};

export async function registerClient(
  redirectUris: string[],
  clientName?: string,
): Promise<ClientRecord> {
  const client_id = `mcp_${randomToken(16)}`;
  const record: ClientRecord = { client_id, redirect_uris: redirectUris };
  if (clientName) record.client_name = clientName;
  await db().collection(CLIENTS).doc(client_id).set({
    ...record,
    createdAt: FieldValue.serverTimestamp(),
  });
  return record;
}

export async function getClient(clientId: string): Promise<ClientRecord | null> {
  const snap = await db().collection(CLIENTS).doc(clientId).get();
  if (!snap.exists) return null;
  const d = snap.data() ?? {};
  return {
    client_id: clientId,
    redirect_uris: Array.isArray(d.redirect_uris) ? d.redirect_uris : [],
    client_name: typeof d.client_name === "string" ? d.client_name : undefined,
  };
}

// ── Authorization codes (single use) ────────────────────────────────────────

export type AuthCodeData = {
  clientId: string;
  redirectUri: string;
  codeChallenge: string;
  uid: string;
  role: "admin" | "editor";
  resource: string;
};

export async function createAuthCode(data: AuthCodeData): Promise<string> {
  const code = randomToken(32);
  await db().collection(AUTH_CODES).doc(hash(code)).set({
    ...data,
    expiresAt: Timestamp.fromMillis(Date.now() + AUTH_CODE_TTL_MS),
    createdAt: FieldValue.serverTimestamp(),
  });
  return code;
}

/** Read + delete an auth code (single use). Returns null if missing/expired. */
export async function consumeAuthCode(code: string): Promise<AuthCodeData | null> {
  const ref = db().collection(AUTH_CODES).doc(hash(code));
  const snap = await ref.get();
  if (!snap.exists) return null;
  await ref.delete();
  const d = snap.data() ?? {};
  const expiresAt = d.expiresAt as Timestamp | undefined;
  if (!expiresAt || expiresAt.toMillis() < Date.now()) return null;
  return {
    clientId: String(d.clientId),
    redirectUri: String(d.redirectUri),
    codeChallenge: String(d.codeChallenge),
    uid: String(d.uid),
    role: d.role === "admin" ? "admin" : "editor",
    resource: String(d.resource),
  };
}

// ── Refresh tokens (rotating, single use) ───────────────────────────────────

export type RefreshData = { uid: string; clientId: string; tv: number };

export async function createRefreshToken(data: RefreshData): Promise<string> {
  const raw = randomToken(32);
  await db().collection(REFRESH).doc(hash(raw)).set({
    ...data,
    expiresAt: Timestamp.fromMillis(Date.now() + REFRESH_TTL_MS),
    createdAt: FieldValue.serverTimestamp(),
  });
  return raw;
}

/** Read + delete a refresh token (rotation: the caller issues a fresh one). */
export async function consumeRefreshToken(raw: string): Promise<RefreshData | null> {
  const ref = db().collection(REFRESH).doc(hash(raw));
  const snap = await ref.get();
  if (!snap.exists) return null;
  await ref.delete();
  const d = snap.data() ?? {};
  const expiresAt = d.expiresAt as Timestamp | undefined;
  if (!expiresAt || expiresAt.toMillis() < Date.now()) return null;
  return { uid: String(d.uid), clientId: String(d.clientId), tv: Number(d.tv) || 0 };
}

// ── Token version (kill-switch) ─────────────────────────────────────────────

export async function getTokenVersion(uid: string): Promise<number> {
  const snap = await db().collection(TOKEN_VERSIONS).doc(uid).get();
  const v = snap.exists ? snap.data()?.version : 0;
  return typeof v === "number" ? v : 0;
}

/**
 * Kill-switch: bump the uid's token version (invalidates all live access tokens)
 * and delete the uid's refresh tokens (logs out every device). Admin operation.
 */
export async function revokeUser(uid: string): Promise<void> {
  await db().collection(TOKEN_VERSIONS).doc(uid).set({
    version: FieldValue.increment(1),
    updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });
  const stale = await db().collection(REFRESH).where("uid", "==", uid).get();
  const batch = db().batch();
  stale.docs.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();
}
