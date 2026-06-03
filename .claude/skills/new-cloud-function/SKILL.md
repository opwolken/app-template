---
name: new-cloud-function
description: Scaffold een nieuwe Cloud Function (Node.js TypeScript callable, Node.js HTTP, Firestore trigger, Storage trigger, of Python). Gebruik wanneer de user iets server-side wil draaien — bijvoorbeeld "ik wil bij het uploaden van een foto automatisch een thumbnail maken", "schrijf een functie die elke nacht een rapport genereert".
---

# Skill — New Cloud Function

Scaffold een Cloud Function in de juiste codebase (Node.js TS of Python) met de juiste trigger.

## Wanneer gebruiken

- User vraagt expliciet `/new-cloud-function`.
- User wil iets dat alleen server-side mag (LLM-keys, admin SDK, Stripe webhooks).
- User wil iets dat reageert op een Firestore/Storage event.
- User wil iets op een schema (cron).

## Wanneer NIET

- Eenmalige migratie → schrijf een `scripts/<name>.ts` met Admin SDK ipv een function.
- UI-only werk → React route/component.

## Stappen

### 1. Bepaal trigger-type

| Trigger             | Wanneer                                               | Codebase  |
| ------------------- | ----------------------------------------------------- | --------- |
| `onCall`            | Client roept aan met auto-auth (httpsCallable)        | nodejs    |
| `onRequest`         | Externe webhook of public HTTP API                    | nodejs    |
| `onDocumentWritten` | Trigger op Firestore create/update/delete             | nodejs    |
| `onObjectFinalized` | Trigger op Storage upload                             | nodejs    |
| `onSchedule`        | Cron-style (bijv. dagelijks rapport)                  | nodejs    |
| Python `on_request` | Scraping / heavy data processing / ML libs           | python    |

### 2. Bepaal codebase

- **Node.js TS** (default) — `functions/nodejs/src/<name>.ts`
- **Python** — `functions/python/<name>.py` (alleen als je BeautifulSoup, pandas, sklearn, etc. nodig hebt)

### 3. Boilerplate

#### Callable (`onCall`)

```ts
// functions/nodejs/src/myAction.ts
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { z } from "zod";
import { verifyRole } from "./helpers/verifyRole";

const schema = z.object({
  // input shape
});

export const myAction = onCall(
  { region: "europe-west4", maxInstances: 10 },
  async (request) => {
    verifyRole(request.auth, "editor");
    const input = schema.parse(request.data);
    // ... business logic
    return { ok: true };
  }
);
```

Registreer in `functions/nodejs/src/index.ts`:

```ts
export { myAction } from "./myAction";
```

Client-call:

```ts
import { httpsCallable, getFunctions } from "firebase/functions";
const fn = httpsCallable(getFunctions(undefined, "europe-west4"), "myAction");
await fn({ /* input */ });
```

#### Firestore trigger

```ts
import { onDocumentWritten } from "firebase-functions/v2/firestore";
import { getFirestore } from "firebase-admin/firestore";

export const onPostWritten = onDocumentWritten(
  { region: "europe-west4", document: "posts/{id}" },
  async (event) => {
    const before = event.data?.before.data();
    const after  = event.data?.after.data();
    if (!after) return; // delete
    // ... bijv. zoek-index updaten
  }
);
```

#### Storage trigger

```ts
import { onObjectFinalized } from "firebase-functions/v2/storage";
import sharp from "sharp";
import { getStorage } from "firebase-admin/storage";

export const onImageUploaded = onObjectFinalized(
  { region: "europe-west4", memory: "512MiB" },
  async (event) => {
    const { bucket, name, contentType } = event.data;
    if (!contentType?.startsWith("image/")) return;
    if (name.includes("/thumbs/")) return;
    // genereer thumb met sharp, upload terug
  }
);
```

#### Scheduled (cron)

```ts
import { onSchedule } from "firebase-functions/v2/scheduler";

export const dailyDigest = onSchedule(
  { region: "europe-west4", schedule: "every day 08:00", timeZone: "Europe/Amsterdam" },
  async () => {
    // ... bouw + verstuur digest
  }
);
```

#### Python (HTTP)

```python
# functions/python/my_scraper.py
from firebase_functions import https_fn, options
from firebase_admin import initialize_app, firestore

initialize_app()

@https_fn.on_request(region="europe-west4", memory=options.MemoryOption.MB_512)
def my_scraper(req: https_fn.Request) -> https_fn.Response:
    # ... scrape logic
    return https_fn.Response("ok")
```

Registreer in `functions/python/main.py`:

```python
from my_scraper import my_scraper  # exporteert function
```

### 4. Secrets

Geheimen NIET in code:

```bash
firebase functions:secrets:set GEMINI_API_KEY
firebase functions:secrets:set STRIPE_WEBHOOK_SECRET
```

Gebruik in functie:

```ts
import { defineSecret } from "firebase-functions/params";
const GEMINI_API_KEY = defineSecret("GEMINI_API_KEY");

export const llmCall = onCall(
  { secrets: [GEMINI_API_KEY] },
  async (request) => {
    const key = GEMINI_API_KEY.value();
    // ...
  }
);
```

### 5. Region

**Default = `europe-west4` (Eemshaven)** voor lage latency vanuit NL/BE en GDPR-compliance. Overschrijf alleen met goede reden.

### 6. Deploy

```bash
# Alleen Node.js codebase
firebase deploy --only functions:default

# Alleen Python codebase
firebase deploy --only functions:scraper

# Eén specifieke function
firebase deploy --only functions:default:myAction
```

### 7. Logs

```bash
firebase functions:log --only myAction --lines 50
```

Of via Firebase Console → Functions → Logs.

### 8. Update docs

- `docs/cloud-functions.md` — voeg een regel toe in de tabel met functions.
- `project-state.md` — alleen als de function een feature-blocker oplost.
- `decision-log.md` — alleen als de keuze ongebruikelijk is (bijv. Python ipv Node).

## Conventies

- Eén bestand per function in `src/`.
- Re-exporteer alles vanuit `index.ts`.
- Helpers in `src/helpers/`.
- `region: "europe-west4"` altijd expliciet.
- Input altijd valideren met Zod (Node) of Pydantic (Python).
- Functions < 1 minuut runtime — voor langer werk: Cloud Run of split in chunks via Cloud Tasks.
- Geen state tussen invocations (cold start = leeg geheugen).

## Voorbeelden

- `setRole` (callable, admin only) — staat al in template
- `onPostWritten` — sync naar Algolia / typesense
- `onImageUploaded` — generate thumbs (200/600/1200px), schrijf naar `path/thumbs/`
- `dailyDigest` — verzamel events van afgelopen 24u, mail samenvatting
- `scrapeUrl` (Python) — fetch + BeautifulSoup → entity-fields voorstellen
