---
name: new-streaming-function
description: Scaffold een streaming Cloud Function — een onRequest + Server-Sent Events endpoint (handmatige CORS allow-list + Bearer ID-token verificatie) voor token-voor-token output. Gebruik wanneer een callable niet volstaat omdat je wilt streamen (bijv. een LLM-chatantwoord dat live binnenkomt).
---

# Skill — New streaming function

Een **callable kan niet streamen** (het buffert de hele respons). Voor live,
token-voor-token feedback gebruik je een `onRequest`-function die zelf de auth
doet en de respons als **Server-Sent Events** (`text/event-stream`) wegschrijft.

## Wanneer gebruiken

- Een chat-/LLM-antwoord dat je woord voor woord wilt tonen.
- Een lang lopende job waarvan je voortgang live wilt pushen.

## Wanneer NIET

- Gewone request/response met auto-auth → `httpsCallable` (callable). Veel
  simpeler; geen handmatige CORS/Bearer nodig.
- Side-effecting writes → houd die in **aparte callables**. Laat dit endpoint
  read/stream-only en altijd "voorstel eerst, schrijven later".

## Het patroon (`template/streamingFunction.ts`)

1. **Handmatige CORS** (`cors: false`): allow-list de hosting-origins zelf, zodat
   je kunt streamen én de preflight onder controle hebt.
2. **Bearer-auth**: verifieer `Authorization: Bearer <ID-token>` met de Admin SDK
   (`getAuth().verifyIdToken`) + check de rol-claim. Een callable doet dit
   automatisch; hier doe je het met de hand.
3. **SSE-headers**: `Content-Type: text/event-stream`, `Cache-Control:
   no-cache, no-transform`, `Connection: keep-alive`, dan `res.flushHeaders()`.
4. **Frames**: schrijf `data: ${JSON.stringify(event)}\n\n` per event; sluit met
   `res.end()` in een `finally`.

Streaming kost ~dezelfde tokens als blocking — het is puur een UX-win (sneller
eerste teken).

## Client (browser)

```ts
const res = await fetch(STREAM_URL, {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
  body: JSON.stringify({ message }),
});
const reader = res.body!.getReader();
const decoder = new TextDecoder();
let buf = "";
for (;;) {
  const { value, done } = await reader.read();
  if (done) break;
  buf += decoder.decode(value, { stream: true });
  const frames = buf.split("\n\n");
  buf = frames.pop() ?? "";
  for (const f of frames) {
    if (!f.startsWith("data: ")) continue;
    const event = JSON.parse(f.slice(6));
    // handle { type: "chunk" | "done" | "error", ... }
  }
}
```

## Stappen

1. Kopieer `template/streamingFunction.ts` naar `functions/nodejs/src/` en
   hernoem de export.
2. Pas `ALLOWED_ORIGINS` aan naar jouw hosting-domeinen.
3. Vervang de demo-producer (het `for`-lus over woorden) door je echte bron —
   bijv. een Gemini/LLM streaming-call (function-calling + SSE doorpompen).
4. Bind eventuele secrets (LLM-keys) op de function.
5. Re-exporteer vanuit `functions/nodejs/src/index.ts` en deploy. Geef de Cloud
   Run-service `roles/run.invoker` voor `allUsers` (zie `docs/cloud-functions.md`).

## Referenties

- `docs/streaming.md` — het volledige patroon + valkuilen.
- `template/streamingFunction.ts` — kant-en-klare onRequest + SSE.
