---
name: new-mcp-server
description: Scaffold een MCP-server (Model Context Protocol) als één Cloud Function — OAuth 2.1 (authorization + resource server, PKCE, JWT, rotating refresh tokens) plus een JSON-RPC Streamable-HTTP tools-endpoint. Gebruik wanneer de user de app vanuit een MCP-client (claude.ai web/desktop/mobiel) wil bedienen.
---

# Skill — New MCP server

Exposeer je app als MCP-tools zodat een MCP-client (bijv. de Claude-app) de
orkestrator wordt en jouw bestaande service-/deep-modules aanroept. Eén
`onRequest`-function is tegelijk de **OAuth 2.1 authorization + resource server**
én het **MCP JSON-RPC (Streamable HTTP) endpoint**. Geen `@modelcontextprotocol/sdk`
(die is ESM/Express) — dit is bewust een compacte CommonJS-implementatie zodat hij
naast bestaande CJS-functions draait, zonder extra dependency.

## Wanneer gebruiken

- User wil de app "casual vanuit de Claude-app" bedienen (lezen + schrijven).
- Je hebt al deep modules (search, extractor, domain-logica) die je via de Admin
  SDK wilt hergebruiken als losse tools.

## Wanneer NIET

- Eén interne chat-feature in je eigen UI → gebruik `new-streaming-function`
  (SSE) met Gemini/LLM function-calling; geen OAuth/MCP nodig.

## Architectuur (de gebundelde `template/`-files)

| Laag | Files | App-agnostisch? |
| --- | --- | --- |
| Transport | `http.ts`, `rpc.ts` | ✅ verbatim |
| OAuth core | `auth/{pkce,jwt,metadata,bearer,store,handlers}.ts` | ✅ verbatim |
| Login-pagina | `auth/authorizePage.ts` | ⚠️ vul je Firebase-webconfig + copy/branding in |
| Router/entry | `index.ts` | ⚠️ hernoem de export, bind je secrets |
| Tools | `tools.ts` | 🔁 vervang door je eigen capabilities |

Token-model: HS256 access-JWT (~1u, `aud` + `tv`), roterende opaque refresh
(~90 dagen, Firestore), kill-switch via per-uid `tokenVersion`. Rol wordt bij
refresh opnieuw uit de live Auth-claims gelezen (een demotie werkt direct door).

## Stappen

1. **Kopieer** `template/**` naar `functions/nodejs/src/mcp/**`.
2. **Tools**: herschrijf `tools.ts::buildRegistry()` met jouw tools. Elke `ToolDef`
   heeft een naam, JSON-Schema voor de args, en een handler `(args, principal)`.
   Hergebruik bestaande modules via de Admin SDK. Houd schrijfacties bewust simpel
   en expliciet; de `principal` bevat `uid` + `role` voor autorisatie.
3. **Login-pagina**: zet in `auth/authorizePage.ts` je publieke Firebase-webconfig
   (geen secret — zelfde waarden als de browser krijgt) en pas titel/teksten aan.
4. **Entry**: hernoem de export in `index.ts` (`appMcp` → bv. `myAppMcp`), bind de
   secrets die jouw tools nodig hebben, en re-exporteer vanuit
   `functions/nodejs/src/index.ts`.
5. **Secret**: `firebase functions:secrets:set MCP_TOKEN_SIGNING_KEY` (lange random
   string — de HS256-sleutel).
6. **Hosting-rewrites** (`firebase.json`) — vóór de catch-all, zodat de OAuth- en
   MCP-paden op je publieke domein landen:
   ```jsonc
   { "source": "/mcp", "function": "appMcp" },
   { "source": "/mcp/**", "function": "appMcp" },
   { "source": "/.well-known/oauth-authorization-server", "function": "appMcp" },
   { "source": "/.well-known/oauth-protected-resource", "function": "appMcp" }
   ```
7. **Firestore-rules**: voeg vier server-only collecties toe (de Admin SDK omzeilt
   rules; clients mogen er niet bij):
   ```
   match /mcpClients/{id}        { allow read, write: if false; }
   match /mcpAuthCodes/{id}      { allow read, write: if false; }
   match /mcpRefreshTokens/{id}  { allow read, write: if false; }
   match /mcpTokenVersions/{id}  { allow read, write: if false; }
   ```
8. **Deploy**: `firebase deploy --only functions:appMcp,hosting,firestore:rules`.
   Geef de Cloud Run-service zo nodig `roles/run.invoker` voor `allUsers`
   (org-policy kan dit blokkeren — zie `docs/cloud-functions.md`).
9. **Verifieer eerst op telefoon**: het grootste risico is Google sign-in in een
   **embedded webview** van de MCP-client (`disallowed_useragent`). Werkt prima
   als de flow de system-browser opent. Faalt het → fallback met magic-link /
   eenmalige code.

## Referenties

- `docs/mcp.md` — volledig ontwerp + de OAuth-flow stap voor stap.
- `template/auth/handlers.ts` — alle OAuth-endpoints (register/authorize/approve/token).
- `template/rpc.ts` — JSON-RPC dispatch (`initialize`/`tools/list`/`tools/call`/`ping`).
