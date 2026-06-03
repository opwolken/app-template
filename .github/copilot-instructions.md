# Copilot Instructions — Firebase + Next.js Template

## Referentiedocumenten — lees op het juiste moment

| Document | Wanneer |
|----------|---------|
| `AGENTS.md` | **Altijd eerst** voor gedeelde agent-werkwijze en canonical `.github`-structuur |
| `project-state.md` | **Altijd eerst** bij niet-triviale taken |
| `decision-log.md` | Bij eerdere keuzes, scopewijzigingen |
| `docs/design-system.md` | **Altijd** bij UI werk |
| `docs/ux.md` | Bij interactie, forms, modals, loading/error states |
| `docs/dev.md` | Bij hooks, Firebase, Cloud Functions, performance |
| `docs/data-model.md` | Bij nieuwe entities of taxonomieën |
| `docs/security.md` | Bij rules of auth-wijzigingen |
| `docs/llm.md` | Bij Gemini / prompts |
| `docs/cloud-functions.md` | Bij Node.js of Python functions |
| `docs/i18n.md` | Bij UI-teksten |
| `CLAUDE.md` | Alleen voor Claude Code compatibiliteit |

---

## Projectgeheugen en update-discipline

Deze repo gebruikt een gedeeld projectgeheugen met een Copilot-first customization-structuur.

### Leidende documenten

- `project-state.md` → actuele status, prioriteiten, backlog, risico's
- `decision-log.md` → waarom keuzes zijn gemaakt
- `AGENTS.md` → gedeelde agent-werkwijze en canonical `.github`-structuur
- `CLAUDE.md` → compatibiliteitslaag voor Claude Code

### Canonieke customization-locaties voor Copilot

- `.github/copilot-instructions.md` → repository custom instructions
- `.github/agents/*.agent.md` → custom agents
- `.github/prompts/*.prompt.md` → herbruikbare slash commands
- `.github/skills/<name>/SKILL.md` → task-specifieke skills
- `.github/hooks/*.json` → workspace hooks

### Geimporteerde skills

Deze repo bevat een Copilot-first port van geselecteerde skills uit `mattpocock/skills`.

- Skillnamen blijven Engelstalig voor command-discovery.
- De inhoud is Nederlandstalig waar dat geen precisie kost; jargon blijft Engels.
- Repo-configuratie voor deze skills leeft in `docs/agents/`.
- `setup-agent-skills` vervangt de upstream `setup-matt-pocock-skills`.

Beschikbaar:

- `/setup-agent-skills`
- `/grill-me`
- `/grill-with-docs`
- `/caveman`
- `/diagnose`
- `/tdd`
- `/zoom-out`
- `/improve-codebase-architecture`
- `/to-prd`
- `/to-issues`
- `/triage`
- `/setup-pre-commit`
- `/write-a-skill`

Default repo-configuratie:

- Issue tracker: lokale markdown onder `.scratch/` tot er een echte remote-tracker is
- Triage labels: canonieke defaults uit `docs/agents/triage-labels.md`
- Domain docs: lees `project-state.md`, `decision-log.md`, `AGENTS.md`, dit bestand, en daarna `CONTEXT.md` / `docs/adr/` als die bestaan

`.claude/*` mag blijven bestaan, maar is niet de primaire bron voor nieuwe Copilot-customizations.

### Verplichte leesvolgorde bij niet-triviale taken

1. `project-state.md`
2. `decision-log.md` indien relevant
3. `AGENTS.md`
4. Relevante projectinstructies (dit bestand)
5. `docs/*.md` afhankelijk van het werk

### Wanneer documenten bijwerken

**`project-state.md`** — wanneer:

- prioriteiten veranderen;
- een feature wezenlijk verandert;
- nieuwe open punten of risico's ontstaan;
- een branch of agent-run relevante context toevoegt.

**`decision-log.md`** — wanneer:

- een keuze uitleg nodig heeft;
- scope verandert;
- een experiment of workaround later begrijpelijk moet blijven;
- een telefoon-branch een inhoudelijke reden heeft.

**Dit bestand en `AGENTS.md`** — wanneer:

- de agent-werkwijze verandert;
- nieuwe leidende projectdocumenten worden toegevoegd;
- documentatie-afspraken wijzigen.

Werk `CLAUDE.md` alleen mee bij als de Claude-compatibiliteit ook verandert.

### Branchnamen en PR-discipline

Prefixen:

- `idea/` — losse gedachte / vroege richting
- `spike/` — experiment / tech verkenning
- `fix/` — bugfix
- `feature/` — functionele toevoeging

Gebruik voor mergebare wijzigingen de PR-template in `.github/pull_request_template.md` en leg daar vast:

- waarom de wijziging is aangevraagd;
- experiment of definitief;
- impact en risico's;
- wat nog openstaat.

---

## Tech stack

| Laag | Technologie |
|------|-------------|
| Frontend | Next.js 15 (App Router) + React 19 + TypeScript |
| Styling | Tailwind CSS 3 |
| Icons | Lucide React |
| Auth | Firebase Auth (Google) |
| Database | Firestore |
| Storage | Firebase Storage |
| Hosting | Firebase Hosting (default) of Vercel |
| Cloud Functions | Node.js v2 + Python 3.12 |
| AI | Google Gemini via Cloud Function proxy |

---

## Coding conventions

- **TypeScript strict mode** — `strict: true` in `tsconfig.json`.
- **Functionele React components** met hooks.
- **`async/await`** boven raw Promises.
- **Tailwind** voor alle styling — geen CSS modules, geen inline styles.
- **Firebase v9+ modulaire SDK** imports.
- **UI-tekst in Nederlands** via `lib/i18n/translations.ts`. Code comments + variabelen Engels.
- **Mobile-first:** test op 390px en 414px.
- **Error boundaries** rond zware/externe componenten (LLM, editor).
- **Loading states** voor alle async operaties.

---

## Firestore data model

Zie `docs/data-model.md` voor het entity-pattern.

Elke entity heeft:

1. Zod schema (`lib/entities/<name>.ts`).
2. Firestore converter.
3. Service met CRUD + `onXxxSnapshot`.
4. Hook (`hooks/use<Entity>s.ts`).
5. Pages (`app/(app)/<entities>/...`).

---

## Security rules pattern

```
function isAllowed() {
  return request.auth != null &&
    request.auth.uid in ['UID_1', 'UID_2'];
}
match /{document=**} {
  allow read, write: if isAllowed();
}
```

Zie `docs/security.md` voor complexere patronen.

---

## Build & deploy

```bash
npm run dev                          # lokaal op :3000
npm run build                        # productie build
firebase deploy                      # alles
firebase deploy --only hosting
firebase deploy --only functions
firebase deploy --only firestore:rules
```

Cache bypass bij snelle iteraties: `?nocache=1` (uit), `?nocache=0` (aan).

---

## Environment variables

`.env.local`:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_USE_FIREBASE_EMULATOR=false
```

Cloud Functions secrets via `firebase functions:secrets:set <KEY>`.
