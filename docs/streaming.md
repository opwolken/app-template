# Streaming — token-voor-token output (onRequest + SSE)

> Patroon uit recept-app. De kant-en-klare scaffold staat in de
> **`new-streaming-function`**-skill. Lees ook `docs/cloud-functions.md`.

Een **callable kan niet streamen** — het buffert de hele respons. Voor live,
token-voor-token feedback (bv. een LLM-chatantwoord) gebruik je een `onRequest`
die zelf de auth + CORS doet en de respons als **Server-Sent Events** wegschrijft.

## Waarom een `onRequest` (en niet een callable)

| | callable (`onCall`) | streaming (`onRequest` + SSE) |
| --- | --- | --- |
| Auth | automatisch | zelf: `Authorization: Bearer <ID-token>` verifiëren |
| CORS | automatisch | zelf: allow-list de hosting-origins |
| Respons | gebufferd, in één keer | `text/event-stream`, frame per frame |
| Wanneer | normale request/response | je wilt live progressie tonen |

## Het patroon

1. **Handmatige CORS** (`cors: false`): allow-list de origins zelf zodat je kunt
   streamen én de preflight controleert.
2. **Bearer-auth:** verifieer het ID-token met de Admin SDK (`verifyIdToken`) +
   check de rol-claim. (Een callable doet dit automatisch.)
3. **SSE-headers:** `Content-Type: text/event-stream`,
   `Cache-Control: no-cache, no-transform`, `Connection: keep-alive`, dan
   `res.flushHeaders()`.
4. **Frames:** schrijf `data: ${JSON.stringify(event)}\n\n` per event; sluit met
   `res.end()` in een `finally`.

## Belangrijke regels

- **Schrijfacties blijven aparte callables.** Houd het streaming-endpoint
  read/stream-only en stuur altijd "voorstel eerst, schrijven later". Een
  side-effect hoort niet in een stream-handler.
- **Kosten:** streaming kost ~dezelfde tokens als blocking — het is puur een
  UX-win (sneller eerste teken).
- **Client:** lees `res.body` met een `ReadableStream`-reader, split op `\n\n`,
  parse elk `data: {…}`-frame. Volledige snippet staat in de skill-SKILL.md.

Zie `.github/skills/new-streaming-function/template/streamingFunction.ts` voor de
volledige, kant-en-klare implementatie.
