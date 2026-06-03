# Firebase + Next.js Template

Een opinionated template voor apps die je persoonlijk bouwt met deze stack:

- **Frontend:** Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS 3
- **Backend:** Firebase (Auth, Firestore, Storage, Hosting) + Cloud Functions (Node.js + Python 3.12)
- **AI:** Google Gemini via Cloud Function proxy
- **Agents:** GitHub Copilot-first, met Claude Code compatibiliteit

Bedoeld om snel te starten aan een nieuwe CRUD-app (huizen, recepten, facturen, klanten, wat dan ook) zonder elke keer de patronen opnieuw te bedenken.

---

## Wat staat er klaar

- Google sign-in + **rol-gebaseerde toegang via Firebase custom claims** (`admin` / `editor` / `viewer`).
- Admin-UI om rollen toe te kennen (`/users`) — backed door een callable Cloud Function (`setRole`) met audit-log.
- Generieke CRUD voor entities (voorbeeld: `posts`) met realtime listeners en Zod-validatie.
- Taxonomie-systeem (tags, categorieën) dat op elke entity te hangen is.
- Media uploads (Firebase Storage) met progress + dimensies + plek voor thumb-pipeline.
- LLM-aanroep naar Gemini via een Cloud Function (geen API key in de browser).
- Node.js én Python Cloud Functions, beide met `europe-west4` region en role-checked callable pattern.
- Firestore + Storage rules met role-checks via `request.auth.token.role`.
- i18n met NL als primaire taal, EN als fallback (docs NL, UI beide).
- Agent-werkwijze met `project-state.md`, `decision-log.md`, branch-conventie en PR-template.
- GitHub Copilot customizations onder `.github/` voor `/new-entity`, `/new-taxonomy`, `/new-cloud-function`, `/firebase-setup-check`, `/project-status`.

Nog **niet** in template — [`docs/rag-roadmap.md`](docs/rag-roadmap.md):

- Retrieval-Augmented Generation (RAG) met Firestore vector search. Schets + TODO staat klaar.

---

## Eerste keer gebruiken — snelroute

1. **Kopieer deze folder** naar de root van een nieuwe repo (`cp -r template/* template/.* nieuwe-repo/`).
2. **Lees** [`docs/firebase-setup.md`](docs/firebase-setup.md) en volg de klik-voor-klik Firebase setup (eenmalig ~15 min).
3. `npm install` + kopieer `.env.example` → `.env.local` en vul in.
4. `npm run dev` → open `/login`, log in met Google.
5. Run `npm run bootstrap-admin -- --uid=<jouw UID>` om jezelf admin te maken.
6. Refresh — je bent binnen. Andere users beheer je via `/users`.
7. Pas `lib/entities/post.ts` + `app/(app)/posts/**` aan naar je domein, of gebruik `/new-entity` in GitHub Copilot om een nieuw domein toe te voegen.

---

## Documentatie-index

### Setup & deploy

- [`docs/firebase-setup.md`](docs/firebase-setup.md) — klik-voor-klik Firebase project opzetten
- [`docs/getting-started.md`](docs/getting-started.md) — clone → install → run in 10 minuten
- [`docs/deployment.md`](docs/deployment.md) — build, deploy, CI, cache-bypass

### Architectuur

- [`docs/architecture.md`](docs/architecture.md) — hoe het geheel in elkaar zit
- [`docs/data-model.md`](docs/data-model.md) — hoe je entities en taxonomieën ontwerpt
- [`docs/security.md`](docs/security.md) — Firestore rules patronen + allowlist
- [`docs/auth.md`](docs/auth.md) — Google sign-in + Protected routes
- [`docs/storage.md`](docs/storage.md) — media uploads en thumbnails
- [`docs/llm.md`](docs/llm.md) — Gemini aanroepen via Cloud Functions
- [`docs/cloud-functions.md`](docs/cloud-functions.md) — Node.js en Python functions
- [`docs/i18n.md`](docs/i18n.md) — NL/EN teksten
- [`docs/rag-roadmap.md`](docs/rag-roadmap.md) — roadmap voor RAG met Firestore

### Conventies & stijl

- [`docs/design-system.md`](docs/design-system.md) — kleuren, typografie, componenten
- [`docs/ux.md`](docs/ux.md) — interactiepatronen, modals, loading, fouten
- [`docs/dev.md`](docs/dev.md) — React, Firestore, Cloud Functions best practices
- [`docs/conventions.md`](docs/conventions.md) — naamgeving, commits, branches
- [`docs/agent-workflow.md`](docs/agent-workflow.md) — Copilot-first agent workflow

### Projectgeheugen

- [`project-state.md`](project-state.md) — actuele status (per project invullen)
- [`decision-log.md`](decision-log.md) — waarom keuzes zijn gemaakt (per project invullen)
- [`AGENTS.md`](AGENTS.md) — gedeelde agent-werkwijze
- [`CLAUDE.md`](CLAUDE.md) — compatibiliteit voor Claude Code
- [`.github/copilot-instructions.md`](.github/copilot-instructions.md) — instructies voor GitHub Copilot

---

## Leidende principes

1. **Rust** — minder is meer. Geen visuele ruis, geen onnodige confirmaties.
2. **Feedback** — elke actie krijgt een zichtbare reactie.
3. **Vertrouwen** — data gaat nooit verloren. Optimistic updates met rollback.
4. **Standaardisatie** — één patroon per concept. Als iets twee keer voorkomt, hoort het in een helper.
5. **Mobile-first** — ontwerp voor 390px, voeg desktop later toe met `lg:` breakpoints.
6. **NL/EN** — UI-teksten komen uit `lib/i18n/translations.ts`. Docs zijn Nederlands.
7. **Agent-first** — `project-state.md` + `decision-log.md` zijn de waarheid. Elke niet-triviale wijziging update die bestanden.

---

## Template folder structuur

```
template/
├── README.md                        ← dit bestand
├── AGENTS.md                        ← gedeelde agent-werkwijze
├── CLAUDE.md                        ← compatibiliteit voor Claude Code
├── project-state.md                 ← actuele status (leeg, per project invullen)
├── decision-log.md                  ← keuzes en waarom (leeg, per project invullen)
├── docs/                            ← volledige documentatie (zie index)
├── .github/
│   ├── copilot-instructions.md      ← agent-instructies GitHub Copilot
│   ├── agents/                      ← custom agents voor Copilot
│   ├── prompts/                     ← slash commands / prompt files
│   ├── skills/                      ← skills voor Copilot
│   ├── hooks/                       ← workspace hooks voor Copilot
│   └── pull_request_template.md     ← PR template
├── .claude/
│   ├── settings.json                ← Claude Code compatibiliteit
│   ├── agents/                      ← compatibiliteitskopieen van agents
│   ├── skills/                      ← compatibiliteitskopieen van skills
│   └── hooks/                       ← compatibiliteitshooks
├── app/                             ← Next.js App Router
│   ├── layout.tsx                   ← root layout
│   ├── page.tsx                     ← landing/home
│   ├── globals.css                  ← Tailwind + fonts
│   ├── login/page.tsx               ← Google sign-in
│   ├── (app)/                       ← protected routes group
│   │   ├── layout.tsx               ← auth guard + navigatie
│   │   ├── posts/                   ← voorbeeld entity: posts
│   │   │   ├── page.tsx             ← list
│   │   │   ├── new/page.tsx         ← create
│   │   │   └── [id]/page.tsx        ← detail + edit
│   │   └── categories/page.tsx      ← voorbeeld taxonomie
│   └── api/health/route.ts          ← health check
├── components/
│   ├── ui/                          ← Button, Input, Modal, Toast, EmptyState, ...
│   ├── auth/                        ← ProtectedRoute, UserMenu
│   ├── crud/                        ← EntityList, EntityForm (generiek)
│   ├── layout/                      ← Header, Navigation
│   ├── media/                       ← ImageUploader, ImageGallery
│   └── taxonomy/                    ← TaxonomyPicker
├── hooks/
│   ├── useAuth.ts                   ← Firebase auth state
│   ├── useCollection.ts             ← generieke realtime collectie-hook
│   ├── useDocument.ts               ← generieke single-doc hook
│   ├── useTaxonomy.ts               ← taxonomie state
│   └── useMediaUpload.ts            ← upload progress + cancel
├── lib/
│   ├── firebase/
│   │   ├── client.ts                ← browser SDK init
│   │   ├── admin.ts                 ← Admin SDK (server actions / API routes)
│   │   └── converters.ts            ← Firestore ↔ TS type converters
│   ├── entities/
│   │   ├── base.ts                  ← generic entity types + CRUD helpers
│   │   ├── post.ts                  ← voorbeeld entity
│   │   └── category.ts              ← voorbeeld entity
│   ├── taxonomy/service.ts          ← tags/categorieën assigneren
│   ├── storage/upload.ts            ← file uploads + progress
│   ├── llm/gemini.ts                ← Cloud Function aanroepen
│   ├── i18n/                        ← translations + useT hook
│   └── utils/                       ← cn, format, etc.
├── functions/
│   ├── src/                         ← Node.js functions (TypeScript)
│   │   ├── index.ts                 ← entry point
│   │   └── llm/generate.ts          ← Gemini proxy
│   └── python/                      ← Python 3.12 functions
│       ├── main.py                  ← entry point
│       └── tasks/example_task.py
├── public/
│   ├── manifest.json                ← PWA manifest
│   └── icons/
├── firebase.json                    ← Firebase project config
├── firestore.rules                  ← security rules
├── firestore.indexes.json           ← composite indexes
├── storage.rules                    ← storage rules
├── .firebaserc.example              ← kopieer naar .firebaserc en vul project ID
├── .env.example                     ← kopieer naar .env.local en vul Firebase config
├── next.config.mjs
├── tailwind.config.ts
├── postcss.config.mjs
├── eslint.config.mjs
├── tsconfig.json
└── package.json
```

---

## Licentie

Persoonlijk gebruik. Geen expliciete licentie — de template bevat geen externe code die herdistributie vereist.
