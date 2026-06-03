# Architectuur

High-level overzicht. Houd deze tekst kort — details staan in de onderwerpdocs.

---

## Lagen

```
┌──────────────────────────────────────────────────────────┐
│  Browser (Next.js client)                                │
│  ├─ app/            — App Router pages                   │
│  ├─ components/     — UI + domain components             │
│  ├─ hooks/          — Firebase + state hooks             │
│  └─ lib/            — services, entities, utils          │
└──────────────────────────────────────────────────────────┘
                        │
                        ▼ Firebase SDK (auth, firestore, storage, functions)
┌──────────────────────────────────────────────────────────┐
│  Firebase (managed)                                      │
│  ├─ Auth            — Google sign-in + allowlist         │
│  ├─ Firestore       — NoSQL document DB met rules        │
│  ├─ Storage         — media met rules                    │
│  └─ Hosting         — static export van Next.js          │
└──────────────────────────────────────────────────────────┘
                        │
                        ▼ Callable invoke
┌──────────────────────────────────────────────────────────┐
│  Cloud Functions (europe-west1)                          │
│  ├─ Node.js codebase (functions/src/**)                  │
│  │   └─ LLM proxy → Gemini API                           │
│  └─ Python codebase (functions/python/**)                │
│      └─ Scraping, zware tasks, custom processing         │
└──────────────────────────────────────────────────────────┘
                        │
                        ▼ extern
┌──────────────────────────────────────────────────────────┐
│  Google Gemini API                                       │
└──────────────────────────────────────────────────────────┘
```

---

## Data flow voorbeelden

### Een post aanmaken

1. Gebruiker vult formulier in op `app/(app)/posts/new/page.tsx`.
2. `components/crud/EntityForm.tsx` roept `lib/entities/post.ts::createPost()` aan.
3. Service valideert input met Zod-schema (`postSchema`).
4. Firestore `addDoc()` schrijft naar `posts/{id}`.
5. Rules checken of `request.auth.uid` in allowlist zit.
6. Firestore stuurt realtime update naar alle andere listeners (inclusief `useCollection('posts')` op de list page).

### Een afbeelding uploaden

1. `components/media/ImageUploader.tsx` accepteert file via drag-drop.
2. `hooks/useMediaUpload.ts` roept `lib/storage/upload.ts::uploadFile()` aan.
3. `uploadBytesResumable` met progress callback.
4. Na upload: `getDownloadURL()` → schrijf URL naar Firestore-doc.
5. Storage rules checken allowlist.

### LLM aanroep

1. Client roept `lib/llm/gemini.ts::generate()` aan.
2. Dit is een `httpsCallable` naar Cloud Function `generateText` (region `europe-west1`).
3. Cloud Function checkt `request.auth`, leest `GEMINI_API_KEY` secret.
4. Roept Gemini API aan, returneert resultaat.
5. Client slaat resultaat op in Firestore als log/audit trail.

---

## Directory-kaart → docs

Per map welke docs relevant zijn:

- `app/**` → [`ux.md`](ux.md), [`i18n.md`](i18n.md), [`design-system.md`](design-system.md)
- `components/ui/**` → [`design-system.md`](design-system.md)
- `components/crud/**` → [`data-model.md`](data-model.md), [`dev.md`](dev.md)
- `lib/firebase/**` → [`security.md`](security.md), [`auth.md`](auth.md)
- `lib/entities/**` → [`data-model.md`](data-model.md)
- `lib/taxonomy/**` → [`data-model.md`](data-model.md)
- `lib/storage/**` → [`storage.md`](storage.md)
- `lib/llm/**` → [`llm.md`](llm.md)
- `functions/**` → [`cloud-functions.md`](cloud-functions.md), [`llm.md`](llm.md)

---

## Beperkingen

- **No SSR by default** (`output: 'export'`). Prima voor persoonlijke apps; schakel naar Vercel als je SSR/ISR/Server Actions wil.
- **Geen App Check.** Voor persoonlijk gebruik met UID-allowlist is rules voldoende. Zet aan bij publieke apps.
- **Geen multi-tenant.** Allowlist is platform-breed. Voor multi-tenant app: rewrite rules met `resource.data.ownerId == request.auth.uid`.
