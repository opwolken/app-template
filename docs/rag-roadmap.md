# RAG Roadmap — volgende stap

> **Status:** nog niet in template. Dit document is de schets voor wanneer we RAG gaan toevoegen.

RAG (Retrieval-Augmented Generation) laat je LLM antwoorden laten baseren op jouw eigen Firestore-data — recepten, facturen, notities, wat dan ook.

---

## Doel

Een gebruiker vraagt: "Wat heb ik vorig jaar aan verf uitgegeven?" → de app zoekt relevante invoices, voegt ze als context toe aan de LLM-prompt, en het antwoord is gegrond op de eigen data.

---

## Stack-opties met Firebase

### Optie A — Firestore Vector Search (aanbevolen zodra stable)

Firestore ondersteunt sinds 2024 vector embeddings als veldtype. Native, geen extra infra.

- **Waar:** `firestore.rules` en een `vector` field in je docs.
- **Embedding model:** Google `text-embedding-004` (768-dim) of `gemini-embedding-001` (3072-dim).
- **Query:** `findNearest()` in Firestore Admin SDK.

Sample schema:

```ts
// posts/{id}
{
  title: "...",
  body: "...",
  embedding: FieldValue.vector([/* 768 floats */]),  // vector field
}
```

Query in Cloud Function:

```ts
const snap = await db.collection("posts")
  .findNearest({
    vectorField: "embedding",
    queryVector: FieldValue.vector(queryEmbedding),
    limit: 10,
    distanceMeasure: "COSINE",
  })
  .get();
```

**Voordelen:** native, geen sync-issues, werkt met rules.
**Nadelen:** nog relatief nieuw; check actuele docs van Firebase.

### Optie B — Vertex AI Vector Search

Losse managed service van Google Cloud. Schaalt naar miljoenen vectors.

- **Nadeel:** aparte index, moet je synchroniseren met Firestore (via triggers).
- **Voordeel:** snel, schaalbaar, filtering.

Alleen als je > 100k docs hebt.

### Optie C — Lokale/self-hosted (Postgres + pgvector, Chroma, Qdrant)

Voor volledige controle. Niet aanbevolen voor persoonlijke apps — extra ops.

---

## Stappen om RAG toe te voegen (wanneer we gaan)

### 1. Embedding pipeline

Cloud Function trigger die bij elke write een embedding genereert:

```ts
// functions/src/rag/onPostWritten.ts
export const onPostWritten = onDocumentWritten("posts/{postId}", async (event) => {
  const after = event.data?.after.data();
  if (!after) return; // deleted
  const text = `${after.title}\n\n${after.body}`;
  const embedding = await embed(text);  // Gemini text-embedding-004
  await event.data.after.ref.update({ embedding: FieldValue.vector(embedding) });
});
```

### 2. Search Cloud Function

```ts
// functions/src/rag/search.ts
export const ragSearch = onCall({ region: "europe-west1", secrets: [geminiKey] }, async (request) => {
  const { query, topK = 5 } = request.data;
  const queryEmbedding = await embed(query);
  const snap = await db.collection("posts").findNearest({
    vectorField: "embedding",
    queryVector: FieldValue.vector(queryEmbedding),
    limit: topK,
    distanceMeasure: "COSINE",
  }).get();
  return { hits: snap.docs.map(d => ({ id: d.id, ...d.data() })) };
});
```

### 3. Ask Cloud Function

```ts
// functions/src/rag/ask.ts
export const ragAsk = onCall(/* ... */, async (request) => {
  const { question } = request.data;
  const hits = await internalSearch(question, 5);
  const context = hits.map(h => `### ${h.title}\n${h.body}`).join("\n\n");
  const prompt = `Beantwoord de vraag alleen op basis van de context. Als het antwoord niet in de context staat, zeg "ik weet het niet".\n\nContext:\n${context}\n\nVraag: ${question}`;
  const answer = await generateText({ model: "gemini-2.5-flash", prompt });
  return { answer, sources: hits.map(h => ({ id: h.id, title: h.title })) };
});
```

### 4. UI

Een simpele chat-achtige page:

```tsx
// app/(app)/ask/page.tsx
const ask = useCallable("ragAsk");
const [question, setQuestion] = useState("");
const [answer, setAnswer] = useState<{ answer: string; sources: any[] } | null>(null);

async function onSubmit() {
  const { data } = await ask({ question });
  setAnswer(data);
}
```

Met bronvermelding (titels + links naar de originele docs).

### 5. Index declareren

In `firestore.indexes.json`:

```json
{
  "indexes": [
    {
      "collectionGroup": "posts",
      "queryScope": "COLLECTION",
      "vectorConfig": {
        "dimension": 768,
        "flat": {}
      },
      "fields": [
        { "fieldPath": "embedding", "vectorConfig": { "dimension": 768 } }
      ]
    }
  ]
}
```

---

## Beperkingen om over na te denken

- **Embedding cost:** ~€0.00001 per 1k tokens. Voor een klein archief verwaarloosbaar.
- **Rules + vector search:** je moet in je rules toestaan dat server (Admin SDK) de vectors leest. Client hoeft nooit vectors te zien.
- **Sync:** verwijder een doc → verwijder embedding. Update → re-embed. Trigger regelt dit.
- **Size:** elke doc +3-12 KB aan vector-data. Voor 10k docs = 30-120 MB. Prima.

---

## Checklist voor implementatie

- [ ] Bepaal welke collecties doorzoekbaar moeten zijn.
- [ ] Schrijf onWrite trigger die embedding genereert.
- [ ] Maak `ragSearch` en `ragAsk` Cloud Functions.
- [ ] Voeg vector-index toe aan `firestore.indexes.json`.
- [ ] Backfill bestaande docs: script dat alle docs één keer door de embed-pipeline haalt.
- [ ] UI: chat-pagina met bronvermelding.
- [ ] Logging: sla elke vraag + antwoord + bronnen op voor debug.
- [ ] Rate limiting: max X ragAsk calls per user per minuut.

---

## Alternatief: agent-style tool-use

In plaats van RAG kan je Gemini ook rechtstreeks met Firestore laten praten via **tool-use / function-calling**:

```ts
const tools = [
  {
    name: "queryPosts",
    parameters: { /* Zod-achtig schema */ },
    handler: async (args) => db.collection("posts").where(...).get(),
  },
];
```

Voordeel: geen embeddings nodig, exacte queries.
Nadeel: Gemini moet de juiste tool kiezen — werkt goed voor structured data, minder voor "wat dacht ik ook alweer over X".

Gebruik RAG voor natuurlijke-taal search in onstructureerde content, tool-use voor structured queries op bekende schema's.

---

## Geleerde lessen (uit recept-app, productie)

Concrete dingen die je boven misschien anders zou inschatten — gevonden tijdens
het live zetten van Firestore Vector Search in recept-app:

- **Embedding-model:** `text-embedding-004` werd op de Gemini API-key
  **uitgefaseerd** (`404 models/text-embedding-004 is not found for API version
  v1beta`). Gebruik `gemini-embedding-001` met **`outputDimensionality: 768`** —
  dan blijft je bestaande 768-dim vector-index ongewijzigd geldig. COSINE-afstand
  is schaal-invariant, dus die dimensiereductie is veilig.
- **Eén trigger vult alles:** laat de `onDocumentWritten`-trigger de embedding
  zetten bij *elke* write (ook varianten/afgeleiden). Dan hoeven andere
  schrijfpaden (callables, imports) de embedding niet zelf te zetten — ze erven
  hem via de trigger. Zo is een nieuw doc meteen doorzoekbaar.
- **Embedding server-only via rules-split:** splits de collectie-rule in
  `create`/`update`: `create` verbiedt `embedding` in de payload, `update` eist
  dat `embedding` ongewijzigd blijft
  (`request.resource.data.get('embedding', null) == resource.data.get('embedding', null)`).
  Split i.p.v. één `write`-predikaat, zodat je `resource` nooit dereferencet op
  een create (waar het null is). Zo kan alleen de Admin SDK (trigger) embeddings
  schrijven, en blokkeer je niet per ongeluk gewone editor-edits.
- **Backfill-script** is verplicht voor bestaande docs: één keer alles door de
  embed-pipeline halen via de Admin SDK. Houd er rekening mee dat een
  model-/dimensiewissel een volledige re-backfill betekent.
- **Filteren op afgeleiden:** voeg composite indexes toe (bv. `parentId+status`)
  als je `findNearest` later wilt combineren met een `where`-filter.
