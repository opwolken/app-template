import { getAuth } from "firebase-admin/auth";
import { logger } from "firebase-functions/v2";
import { type HttpReq, type HttpRes, sendJson } from "../http";
import { authorizationServerMetadata, protectedResourceMetadata, resourceUrl } from "./metadata";
import { renderAuthorizePage, type AuthorizeParams } from "./authorizePage";
import { verifyPkce } from "./pkce";
import { signAccessToken } from "./jwt";
import {
  registerClient,
  getClient,
  createAuthCode,
  consumeAuthCode,
  createRefreshToken,
  consumeRefreshToken,
  getTokenVersion,
} from "./store";

const ACCESS_TTL_SECONDS = 60 * 60; // 1 hour

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.length ? v : undefined;
}

function asRecord(body: unknown): Record<string, unknown> {
  return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
}

function isAllowedRedirect(uri: string): boolean {
  try {
    const u = new URL(uri);
    return u.protocol === "https:" || u.hostname === "localhost" || u.hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

// ── Discovery ───────────────────────────────────────────────────────────────

export function handleProtectedResourceMetadata(res: HttpRes, baseUrl: string): void {
  sendJson(res, 200, protectedResourceMetadata(baseUrl));
}

export function handleAuthServerMetadata(res: HttpRes, baseUrl: string): void {
  sendJson(res, 200, authorizationServerMetadata(baseUrl));
}

// ── Dynamic Client Registration (RFC 7591) ───────────────────────────────────

export async function handleRegister(req: HttpReq, res: HttpRes): Promise<void> {
  const body = asRecord(req.body);
  const redirectUris = Array.isArray(body.redirect_uris)
    ? (body.redirect_uris as unknown[]).filter((u): u is string => typeof u === "string")
    : [];
  if (redirectUris.length === 0 || !redirectUris.every(isAllowedRedirect)) {
    sendJson(res, 400, { error: "invalid_redirect_uri" });
    return;
  }
  const client = await registerClient(redirectUris, str(body.client_name));
  sendJson(res, 201, {
    client_id: client.client_id,
    redirect_uris: client.redirect_uris,
    token_endpoint_auth_method: "none",
    grant_types: ["authorization_code", "refresh_token"],
    response_types: ["code"],
    ...(client.client_name ? { client_name: client.client_name } : {}),
  });
}

// ── Authorization endpoint (GET → login page) ────────────────────────────────

export async function handleAuthorize(req: HttpReq, res: HttpRes): Promise<void> {
  const q = req.query;
  const clientId = str(q.client_id);
  const redirectUri = str(q.redirect_uri);
  const codeChallenge = str(q.code_challenge);
  const method = str(q.code_challenge_method) ?? "S256";

  // A bad client/redirect must NOT redirect back (open-redirect guard).
  if (!clientId || !redirectUri) {
    res.status(400).send("invalid_request: client_id and redirect_uri required");
    return;
  }
  const client = await getClient(clientId);
  if (!client || !client.redirect_uris.includes(redirectUri)) {
    res.status(400).send("invalid_client or redirect_uri");
    return;
  }
  if (str(q.response_type) !== "code" || !codeChallenge || method !== "S256") {
    const sep = redirectUri.includes("?") ? "&" : "?";
    const state = str(q.state);
    res.status(302).set(
      "Location",
      `${redirectUri}${sep}error=invalid_request${state ? `&state=${encodeURIComponent(state)}` : ""}`,
    ).end();
    return;
  }

  const params: AuthorizeParams = {
    client_id: clientId,
    redirect_uri: redirectUri,
    state: str(q.state),
    code_challenge: codeChallenge,
    code_challenge_method: method,
    scope: str(q.scope),
    resource: str(q.resource),
  };
  res.status(200).set("Content-Type", "text/html; charset=utf-8").send(renderAuthorizePage(params));
}

// ── Approve (POST from the login page: ID token → auth code) ──────────────────

export async function handleApprove(req: HttpReq, res: HttpRes, baseUrl: string): Promise<void> {
  const body = asRecord(req.body);
  const idToken = str(body.idToken);
  const clientId = str(body.client_id);
  const redirectUri = str(body.redirect_uri);
  const codeChallenge = str(body.code_challenge);
  if (!idToken || !clientId || !redirectUri || !codeChallenge) {
    sendJson(res, 400, { error: "invalid_request" });
    return;
  }

  const client = await getClient(clientId);
  if (!client || !client.redirect_uris.includes(redirectUri)) {
    sendJson(res, 400, { error: "invalid_client" });
    return;
  }

  let uid: string;
  let role: "admin" | "editor";
  try {
    const decoded = await getAuth().verifyIdToken(idToken);
    if (decoded.role !== "admin" && decoded.role !== "editor") {
      sendJson(res, 403, { error: "Your account does not have editor access." });
      return;
    }
    uid = decoded.uid;
    role = decoded.role;
  } catch {
    sendJson(res, 401, { error: "invalid_token" });
    return;
  }

  const code = await createAuthCode({
    clientId,
    redirectUri,
    codeChallenge,
    uid,
    role,
    resource: str(body.resource) ?? resourceUrl(baseUrl),
  });

  const sep = redirectUri.includes("?") ? "&" : "?";
  const state = str(body.state);
  const location = `${redirectUri}${sep}code=${encodeURIComponent(code)}${
    state ? `&state=${encodeURIComponent(state)}` : ""
  }`;
  sendJson(res, 200, { location });
}

// ── Token endpoint (authorization_code + refresh_token) ───────────────────────

export async function handleToken(req: HttpReq, res: HttpRes, baseUrl: string, secret: string): Promise<void> {
  const body = asRecord(req.body);
  const grant = str(body.grant_type);
  try {
    if (grant === "authorization_code") {
      await tokenFromCode(body, res, baseUrl, secret);
    } else if (grant === "refresh_token") {
      await tokenFromRefresh(body, res, baseUrl, secret);
    } else {
      sendJson(res, 400, { error: "unsupported_grant_type" });
    }
  } catch (err) {
    logger.error("token endpoint failed", { message: err instanceof Error ? err.message : String(err) });
    sendJson(res, 500, { error: "server_error" });
  }
}

async function issue(
  res: HttpRes,
  uid: string,
  role: "admin" | "editor",
  clientId: string,
  baseUrl: string,
  secret: string,
): Promise<void> {
  const tv = await getTokenVersion(uid);
  const access = signAccessToken(
    { sub: uid, role, aud: resourceUrl(baseUrl), iss: baseUrl, tv },
    secret,
    ACCESS_TTL_SECONDS,
  );
  const refresh = await createRefreshToken({ uid, clientId, tv });
  sendJson(res, 200, {
    access_token: access,
    token_type: "Bearer",
    expires_in: ACCESS_TTL_SECONDS,
    refresh_token: refresh,
    scope: "mcp",
  });
}

async function tokenFromCode(
  body: Record<string, unknown>,
  res: HttpRes,
  baseUrl: string,
  secret: string,
): Promise<void> {
  const code = str(body.code);
  const verifier = str(body.code_verifier);
  const clientId = str(body.client_id);
  const redirectUri = str(body.redirect_uri);
  if (!code || !verifier || !clientId) {
    sendJson(res, 400, { error: "invalid_request" });
    return;
  }
  const data = await consumeAuthCode(code);
  if (!data || data.clientId !== clientId || (redirectUri && data.redirectUri !== redirectUri)) {
    sendJson(res, 400, { error: "invalid_grant" });
    return;
  }
  if (!verifyPkce(verifier, data.codeChallenge)) {
    sendJson(res, 400, { error: "invalid_grant", error_description: "PKCE mismatch" });
    return;
  }
  await issue(res, data.uid, data.role, clientId, baseUrl, secret);
}

async function tokenFromRefresh(
  body: Record<string, unknown>,
  res: HttpRes,
  baseUrl: string,
  secret: string,
): Promise<void> {
  const token = str(body.refresh_token);
  if (!token) {
    sendJson(res, 400, { error: "invalid_request" });
    return;
  }
  const data = await consumeRefreshToken(token); // rotation: old token is now dead
  if (!data) {
    sendJson(res, 400, { error: "invalid_grant" });
    return;
  }
  // Re-read the role from the live Auth claims so a demotion takes effect.
  let role: "admin" | "editor";
  try {
    const user = await getAuth().getUser(data.uid);
    const current = user.customClaims?.role;
    if (current !== "admin" && current !== "editor") {
      sendJson(res, 400, { error: "invalid_grant", error_description: "role revoked" });
      return;
    }
    role = current;
  } catch {
    sendJson(res, 400, { error: "invalid_grant" });
    return;
  }
  await issue(res, data.uid, role, data.clientId, baseUrl, secret);
}
