# LLM — Gemini integratie

LLM-calls gaan **altijd** via Cloud Functions, nooit direct vanuit de browser. Redenen:

1. API keys blijven server-side.
2. Rate limiting en logging per user kan je afdwingen.
3. Prompt templates zijn makkelijker te versioneren.

---

## Architectuur

```
Browser → httpsCallable('generateText')  →  Cloud Function (Node.js)
                                          → Gemini API
                                          ← antwoord
         ←  resultaat                    ←
```

---

## Secrets

API key staat in Firebase Functions secret store:

```bash
firebase functions:secrets:set GEMINI_API_KEY
# Plak key van https://aistudio.google.com/apikey
```

In de function:

```ts
import { defineSecret } from "firebase-functions/params";
const geminiKey = defineSecret("GEMINI_API_KEY");

export const generateText = onCall({
  region: "europe-west1",
  secrets: [geminiKey],
  timeoutSeconds: 60,
  memory: "512MiB",
}, async (request) => {
  const apiKey = geminiKey.value();
  // ...
});
```

---

## Client-side aanroep

`lib/llm/gemini.ts`:

```ts
import { httpsCallable, getFunctions } from "firebase/functions";
import { app } from "@/lib/firebase/client";

const functions = getFunctions(app, "europe-west1");
const generateTextFn = httpsCallable<GenerateTextInput, GenerateTextOutput>(
  functions,
  "generateText"
);

export async function generateText(input: GenerateTextInput) {
  const result = await generateTextFn(input);
  return result.data;
}
```

---

## Input/output types (shared)

Om types consistent te houden tussen client en function:

```ts
// lib/llm/types.ts  — geshared import in beide kanten
export type GenerateTextInput = {
  model: "gemini-2.5-flash" | "gemini-3-pro";
  system?: string;
  prompt: string;
  maxOutputTokens?: number;
  temperature?: number;
};

export type GenerateTextOutput = {
  text: string;
  usage: { inputTokens: number; outputTokens: number };
  model: string;
};
```

Zowel `lib/llm/gemini.ts` (client) als `functions/src/llm/generate.ts` (server) importeren uit `lib/llm/types.ts`.

---

## Prompt-strategie

Drie lagen:

1. **System prompt** — rol en constraints (`functions/src/llm/prompts/system.ts`).
2. **Context** — opgebouwd uit data uit Firestore (bijv. "Je werkt voor project X, de volgende entities bestaan: ...").
3. **User prompt** — wat de gebruiker intypt.

Voorbeeld:

```ts
const system = `Je bent een behulpzame assistent voor het domein ${domain}.
Antwoord altijd in het Nederlands, tenzij expliciet anders gevraagd.
Beperk je antwoord tot maximaal 3 paragrafen.`;

const context = `Beschikbare tags: ${tags.map(t => t.name).join(", ")}.`;

const prompt = `${system}\n\n${context}\n\nVraag: ${userInput}`;
```

Prompt-templates bewaar je in `functions/src/llm/prompts/` per use case.

---

## Modelkeuze

| Model | Snelheid | Kosten | Use case |
|-------|----------|--------|----------|
| `gemini-2.5-flash` | snel (~2s) | laag | categorisatie, autofill, korte antwoorden |
| `gemini-3-pro` | traag (~10s) | hoger | lange content, complex reasoning |

Laat de user kiezen als beide zinvol zijn, anders default naar `flash`.

---

## Retry logica

Gemini geeft soms `429 RESOURCE_EXHAUSTED` bij spikes. Exponentieel backoff:

```ts
async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (err: any) {
      if (err?.status === 429 && i < maxRetries - 1) {
        await sleep(Math.pow(2, i) * 1000 + Math.random() * 500);
        continue;
      }
      throw err;
    }
  }
  throw new Error("unreachable");
}
```

---

## Logging

Log elke call naar Firestore voor audit + kosten-inzicht:

```ts
await db.collection("llmCalls").add({
  userId: request.auth.uid,
  model,
  inputTokens: usage.inputTokens,
  outputTokens: usage.outputTokens,
  promptPreview: prompt.slice(0, 200),
  durationMs: Date.now() - startedAt,
  createdAt: FieldValue.serverTimestamp(),
});
```

Zo kan je maandelijks zien wie hoeveel heeft gekost.

---

## Structured output (JSON mode)

Gemini ondersteunt JSON-mode voor gegarandeerd parseerbare output:

```ts
const response = await model.generateContent({
  contents: [{ role: "user", parts: [{ text: prompt }] }],
  generationConfig: {
    responseMimeType: "application/json",
    responseSchema: {
      type: "object",
      properties: {
        title: { type: "string" },
        summary: { type: "string" },
        tags: { type: "array", items: { type: "string" } },
      },
      required: ["title", "summary"],
    },
  },
});
```

Handig voor: categorisatie, extraction uit documenten, autofill van forms.

---

## Multi-modal (images in prompts)

Voor vision-tasks:

```ts
const imageBase64 = await fetchImageAsBase64(imageUrl);
const response = await model.generateContent({
  contents: [{
    role: "user",
    parts: [
      { text: "Beschrijf wat er op deze afbeelding staat." },
      { inlineData: { mimeType: "image/jpeg", data: imageBase64 } },
    ],
  }],
});
```

Zie `functions/src/llm/generate.ts` voor een complete implementatie.

---

## Rate limiting per user

Binnen de function, check Firestore voor recente calls:

```ts
const recentCalls = await db.collection("llmCalls")
  .where("userId", "==", uid)
  .where("createdAt", ">", new Date(Date.now() - 60_000))
  .count()
  .get();

if (recentCalls.data().count > 30) {
  throw new HttpsError("resource-exhausted", "Te veel aanroepen. Wacht even.");
}
```

---

## Kosten inschatten

Gemini prijzen (ruwweg, check <https://ai.google.dev/pricing>):

- Flash: ~€0.0001 per 1k input tokens, ~€0.0004 per 1k output tokens.
- Pro: ~€0.001 input, ~€0.004 output.

Een typische vraag (500 in, 200 uit) kost dus **€0.0001** op Flash. Praktisch gratis bij persoonlijk gebruik.
