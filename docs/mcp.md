# MCP-server — de app bedienen vanuit een MCP-client

> Patroon uit recept-app, gegeneraliseerd. De kant-en-klare scaffold staat in de
> **`new-mcp-server`**-skill (`.github/skills/new-mcp-server/`, met gebundelde
> template-files). Dit document is het ontwerp + de waarom. Lees ook
> `docs/cloud-functions.md`, `docs/streaming.md`, `docs/security.md`.

Doel: je app casual bedienen vanuit een **MCP-client** (bijv. de Claude-app, web
+ mobiel). De client wordt de **orkestrator** en roept jouw capabilities aan als
losse MCP-tools — lezen, zoeken, schrijven, plannen. Je in-app LLM-assistent
(indien aanwezig) blijft daarnaast gewoon bestaan.

## Kerninzicht

Bij MCP wordt de **client (het model) de orkestrator** i.p.v. je server-side LLM.
Kopieer dus niet je in-app chat-loop; **expose de onderliggende capabilities als
losse tools** en laat het model beslissen wanneer het ze aanroept. Hergebruik je
bestaande deep modules (search, extractor, domain-logica) via de Admin SDK.

## Eén functie, twee rollen

Eén `onRequest`-function is tegelijk de **OAuth 2.1-server** (authorization +
resource) én het **MCP-endpoint** (Streamable HTTP / JSON-RPC). Aangeboden op een
schoon publiek domein via Firebase Hosting-rewrites; routeert op het request-pad.

```
client (web/mobiel)  ── OAuth 2.1 (PKCE + DCR) ─┐   login = je eigen sign-in + rolcheck
                      ── MCP JSON-RPC (Bearer) ─┤
                                                ▼
appMcp (onRequest, europe-west4)  ← Hosting rewrites
  /.well-known/oauth-protected-resource     (RFC 9728)
  /.well-known/oauth-authorization-server   (RFC 8414)
  /mcp/register   (Dynamic Client Registration, RFC 7591)
  /mcp/authorize  (sign-in → auth-code)   /mcp/authorize/approve
  /mcp/token      (authorization_code + refresh_token, PKCE S256)
  /mcp            (initialize / tools/list / tools/call) — Bearer-JWT + rolcheck
```

## Auth-model

- **Access token:** HS256-JWT (`MCP_TOKEN_SIGNING_KEY`), ~1u, `aud` = `…/mcp`,
  claims `uid`+`role`+`tv`.
- **Refresh token:** opaque, in Firestore (`mcpRefreshTokens`), **roterend**, ~90
  dagen. Bij refresh wordt de rol opnieuw uit de live Auth-claims gelezen (een
  demotie werkt binnen ~1u door).
- **Kill-switch:** per-uid `tv` (`mcpTokenVersions`); verhogen ongeldigt alle
  tokens + logt elk apparaat uit.
- **Server-only collecties:** `mcpClients`, `mcpAuthCodes`, `mcpRefreshTokens`,
  `mcpTokenVersions` — `deny` in `firestore.rules`; alleen de Admin SDK schrijft.

## Geen `@modelcontextprotocol/sdk`

De SDK is ESM/Express; `functions/nodejs` is CommonJS. Om bestaande CJS-functions
niet te raken is de JSON-RPC + OAuth **compact handmatig in CJS** geïmplementeerd
(`initialize`/`tools/list`/`tools/call`/`ping` + PKCE S256 + DCR + de twee
metadata-docs). Geen extra runtime-dependency. Alle files zijn gebundeld in de
skill.

## Bekende aandachtspunten

- **Mobiele login (groot risico):** verifieer Google sign-in op een echte
  telefoon. De flow moet de **system-browser** openen; in een *embedded webview*
  blokkeert Google sign-in (`disallowed_useragent`). Faalt het → fallback met
  magic-link / eenmalige code. **Verifieer dit eerst**, vóór de rest erop leunt.
- **Direct schrijven:** als je schrijf-tools meteen publiceren, staat een
  LLM-fout direct live — een bewuste afweging. Overweeg concept/confirm-eerst.
- **Cold start:** `minInstances: 0` is gratis maar geeft ~1-2s op de eerste call.
- **`allUsers`-invoker:** de Cloud Run-service heeft `roles/run.invoker` nodig
  (org-policy kan dit blokkeren) — zie `docs/cloud-functions.md`.
