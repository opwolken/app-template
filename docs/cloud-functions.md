# Cloud Functions — Node.js & Python

Twee codebases in `functions/`:

- `functions/src/**` — Node.js (TypeScript). Voor LLM-proxies, lichte API-calls, Firestore triggers.
- `functions/python/**` — Python 3.12. Voor scraping, ML, zware data-processing, taken met Python-ecosystem dependencies.

Beide draaien als `europe-west1` en gebruiken de `onCall` / `on_call` callable pattern voor auth-gate.

---

## Node.js functions

### Structuur

```
functions/
├── src/
│   ├── index.ts           — entry: alleen imports + exports
│   ├── llm/generate.ts    — één function per bestand
│   └── media/thumbnails.ts
├── package.json
└── tsconfig.json
```

### Template voor een nieuwe function

```ts
// functions/src/myFeature/doSomething.ts
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { logger } from "firebase-functions";
import { defineSecret } from "firebase-functions/params";

const someSecret = defineSecret("SOME_API_KEY");

export const doSomething = onCall({
  region: "europe-west1",
  memory: "512MiB",
  timeoutSeconds: 60,
  maxInstances: 10,
  secrets: [someSecret],
}, async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Inloggen vereist");
  }

  const { input } = request.data ?? {};
  if (!input || typeof input !== "string") {
    throw new HttpsError("invalid-argument", "input (string) ontbreekt");
  }

  try {
    logger.info("doSomething called", { uid: request.auth.uid });
    const result = await process(input, someSecret.value());
    return { result };
  } catch (err) {
    logger.error("doSomething failed", err);
    throw new HttpsError("internal", "Actie mislukt");
  }
});
```

In `functions/src/index.ts`:

```ts
export { doSomething } from "./myFeature/doSomething";
```

### Aanroepen vanuit client

```ts
import { httpsCallable, getFunctions } from "firebase/functions";
import { app } from "@/lib/firebase/client";

const fns = getFunctions(app, "europe-west1");
const doSomethingFn = httpsCallable<{ input: string }, { result: string }>(
  fns,
  "doSomething"
);

const { data } = await doSomethingFn({ input: "hoi" });
```

### Triggers (onDocumentWritten, onSchedule, ...)

```ts
import { onDocumentCreated } from "firebase-functions/v2/firestore";

export const onPostCreated = onDocumentCreated("posts/{postId}", async (event) => {
  const post = event.data?.data();
  logger.info("New post", { id: event.params.postId, title: post?.title });
  // Bijv.: genereer thumbnail, stuur notificatie, ...
});
```

---

## Python functions

### Structuur

```
functions/python/
├── main.py                    — entry, alle @https_fn.on_call decorators
├── tasks/
│   └── example_task.py        — één task per bestand
├── requirements.txt
└── .gitignore
```

### Template

```python
# functions/python/main.py
import os
from firebase_functions import https_fn, options
import firebase_admin

if not firebase_admin._apps:
    firebase_admin.initialize_app()

from tasks.example_task import run_example


@https_fn.on_call(
    region="europe-west1",
    memory=options.MemoryOption.MB_512,
    timeout_sec=120,
    max_instances=5,
    secrets=["SOME_API_KEY"],
)
def example_task(req: https_fn.CallableRequest) -> dict:
    if req.auth is None:
        raise https_fn.HttpsError(
            code=https_fn.FunctionsErrorCode.UNAUTHENTICATED,
            message="Inloggen vereist",
        )

    input_data = req.data.get("input") if isinstance(req.data, dict) else None
    if not input_data:
        raise https_fn.HttpsError(
            code=https_fn.FunctionsErrorCode.INVALID_ARGUMENT,
            message="input ontbreekt",
        )

    try:
        result = run_example(input_data)
        return {"success": True, "data": result}
    except Exception as e:
        raise https_fn.HttpsError(
            code=https_fn.FunctionsErrorCode.INTERNAL,
            message=f"Mislukt: {e}",
        )
```

```python
# functions/python/tasks/example_task.py
def run_example(input_str: str) -> dict:
    # jouw logica hier
    return {"echo": input_str.upper()}
```

### Aanroepen vanuit client

Identiek aan Node.js — client weet niet welk runtime draait:

```ts
const exampleFn = httpsCallable(fns, "example_task");
const { data } = await exampleFn({ input: "hallo" });
```

---

## `firebase.json` multi-codebase

```json
{
  "functions": [
    {
      "source": "functions",
      "codebase": "default",
      "ignore": ["node_modules", ".git", "python", "*.local"]
    },
    {
      "source": "functions/python",
      "codebase": "python",
      "runtime": "python312",
      "ignore": ["__pycache__", ".git", "*.pyc", "venv"]
    }
  ]
}
```

Deploy selectief:

```bash
firebase deploy --only functions:default
firebase deploy --only functions:python
firebase deploy --only functions:default:doSomething    # één function
```

---

## Lokaal testen

### Node.js emulator

```bash
cd functions
npm run serve   # start emulator
# → http://localhost:5001
```

### Python emulator

```bash
cd functions/python
source venv/bin/activate
firebase emulators:start --only functions
```

### Client naar emulator

Als `NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true`, connecteert `lib/firebase/client.ts` automatisch naar `http://localhost:5001`.

---

## Cost & performance tips

- **`maxInstances`** — altijd zetten (bijv. 10) om runaway kosten te voorkomen.
- **`concurrency`** — default 80. Voor zware CPU tasks zet lager (bijv. 1).
- **`minInstances: 1`** — warme instance, geen cold starts, maar je betaalt 24/7. Alleen voor latency-kritieke paths.
- **Cold start:** Node.js ~1s, Python ~3-5s. Niet ideaal voor UI-calls; overweeg `minInstances: 1` voor hot paths.
- **Timeout:** default 60s, max 540s (9 min). Zet hoog voor scraping / LLM, laag voor lichte calls.

---

## Logs

```bash
# Laatste 100 regels voor één function
firebase functions:log --only doSomething --limit 100

# Live tail
firebase functions:log --only doSomething -f
```

Of via Firebase Console → Functions → [naam] → Logs.

---

## Fout-codes

Standaard HttpsError codes:

- `unauthenticated` — geen login
- `permission-denied` — login, maar geen rechten (allowlist)
- `invalid-argument` — input klopt niet
- `resource-exhausted` — rate limit of quota
- `internal` — onverwachte server error
- `unavailable` — externe service down
- `deadline-exceeded` — timeout

Gebruik deze consistent zodat client-side error handling één pattern volgt.

---

## Hard geleerde lessen (uit recept-app)

Valkuilen die je een halve dag debuggen besparen — allemaal echt tegengekomen bij
het deployen van 2nd-gen functions:

- **`allUsers`-invoker (org-policy):** een 2nd-gen callable/`onRequest` is niet
  automatisch publiek aanroepbaar. Firebase zet de `roles/run.invoker`-binding
  soms niet (vermoedelijk org-policy) → de browser krijgt een **CORS-preflight
  403**. Fix per functie handmatig:
  ```bash
  gcloud run services add-iam-policy-binding <functionName> \
    --region=europe-west4 --member=allUsers --role=roles/run.invoker
  ```
- **Callable vs `onRequest`:** een **callable kan niet streamen** (buffert de hele
  respons). Wil je token-voor-token output, gebruik dan een `onRequest` met
  handmatige CORS-allow-list + Bearer-ID-token-verificatie + `text/event-stream`.
  Zie de `new-streaming-function` skill en `docs/streaming.md`.
- **Secrets per functie binden:** een secret is pas beschikbaar als je hem op
  *die* functie bindt (`secrets: [MY_KEY]`). Deelt een gedeelde module (bv. een
  extractor) een secret, dan moet **elke** functie die de module gebruikt de
  secret binden — anders is `MY_KEY.value()` leeg op runtime.
- **Fout-afhandeling = de échte message teruggeven:** wikkel de hele handler in
  try/catch en geef niet-`HttpsError`-fouten door als `internal` mét de echte
  message (+ `logger.error`). Anders zie je client-side alleen een generiek
  "internal" en debug je blind.
- **Geblokkeerde server-fetches:** sommige sites (Cloudflare/bot-bescherming)
  geven je server-side `fetch()` een **403** (datacenter-IP). Gooi dan niet, maar
  val terug op een alternatief (bv. Gemini `url_context`, waarbij Google de
  pagina zelf ophaalt). Zie `docs/ai-extraction.md`.
- **Python venv lokaal:** een volledige `firebase deploy` faalt als de
  `functions/python`-codebase geen lokale venv heeft, ook al wijzig je alleen
  Node-functions. Deploy gericht (`--only functions:foo`) of zet de venv op.
