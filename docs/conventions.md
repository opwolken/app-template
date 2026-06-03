# Conventies

Eén patroon per concept. Als iets twee keer voorkomt, hoort het in een helper.

---

## Bestandsnamen

| Type | Naming | Voorbeeld |
|------|--------|-----------|
| React component | `PascalCase.tsx` | `PostCard.tsx` |
| Hook | `useCamelCase.ts` | `usePosts.ts` |
| Service / util | `camelCase.ts` | `firestore.ts`, `format.ts` |
| Entity | `camelCase.ts` (enkelvoud) | `post.ts`, `invoice.ts` |
| Next.js page | `page.tsx` (in folder) | `app/(app)/posts/page.tsx` |
| Cloud function | `camelCase.ts` | `generateText.ts` |
| Type file | `types.ts` of inline met entity |

---

## Entity-naming

| Wat | Convention | Voorbeeld |
|-----|-----------|-----------|
| Collection naam | meervoud, camelCase | `posts`, `recipeVariants` |
| TypeScript type | enkelvoud, PascalCase | `Post`, `RecipeVariant` |
| Schema variabele | `<entity>Schema` | `postSchema` |
| Converter | `<entity>Converter` | `postConverter` |
| Input type | `<Entity>Input` (zonder auto-fields) | `PostInput` |
| Service functies | `create<Entity>`, `update<Entity>`, `delete<Entity>`, `on<Entity>sSnapshot` | `createPost`, `onPostsSnapshot` |
| Hook | `use<Entity>s` (list), `use<Entity>(id)` (single) | `usePosts`, `usePost(id)` |

---

## Folder-kaart (recap)

```
app/               — pages
components/
  ui/              — primitives (Button, Input, Modal)
  crud/            — generic (EntityList, EntityForm)
  <feature>/       — domain-specific
hooks/             — React hooks, één hook per file
lib/
  firebase/        — SDK init + admin
  entities/        — schemas + services per entity
  taxonomy/        — tagging/categorization
  storage/         — media upload/download
  llm/             — Gemini wrappers
  i18n/            — translations + useT
  utils/           — cn, format, scrollLock
functions/
  src/             — Node.js TypeScript
  python/          — Python 3.12
public/            — static assets
```

---

## Import volgorde

1. React + Next.js
2. Externe libraries (`lucide-react`, `zod`, `firebase`)
3. Internal: `@/lib/...`
4. Internal: `@/components/...`, `@/hooks/...`
5. Relative imports (`./sibling`)
6. Types (optioneel apart)
7. Styles (als niet via Tailwind)

```tsx
import { useState } from "react";
import { redirect } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { z } from "zod";

import { createPost } from "@/lib/entities/post";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";

import type { Post } from "@/lib/entities/post";
```

---

## Git branches

- `main` — stabiel, deploybaar.
- `idea/korte-omschrijving` — losse gedachte.
- `spike/korte-omschrijving` — experiment / tech verkenning.
- `fix/korte-omschrijving` — bugfix.
- `feature/korte-omschrijving` — functionele toevoeging.
- Vermijd agent-specifieke branchprefixen; gebruik de standaardprefixen hierboven.

---

## Commit-messages

Conventional commits-stijl:

```
feat: voeg tag-picker toe aan post form
fix: herstel infinite loop in usePosts bij unmount
refactor: splits PostDetail op in kleinere componenten
docs: update firebase-setup met Blaze plan stap
style: pas spacing aan in PostCard
chore: update firebase-tools naar 14.x
test: voeg rules test toe voor posts collection
```

Body mag extra context bevatten. Link naar `decision-log.md` entry als relevant.

---

## PR-discipline

Gebruik `.github/pull_request_template.md`. Verplicht:

- Samenvatting (wat verandert).
- Waarom nu (context / aanleiding).
- Type wijziging (idea / spike / fix / feature / docs / refactor).
- Branch-context.
- Impact (UX / data / security / ...).
- Test-status.
- Documentatie bijgewerkt (checkbox per doc).
- Open punten / risico's.

---

## NL / EN

- **UI-teksten:** altijd via `lib/i18n/translations.ts`. Nooit hardcoded.
- **Code comments:** Engels.
- **Variabelnamen:** Engels.
- **Commit messages:** mag Nederlands of Engels — kies één stijl per project en houd vast.
- **Docs (`docs/**/*.md`):** Nederlands (deze template).

---

## Fout-codes (HttpsError)

Cloud Functions gebruiken standaard codes. Client-side handler matcht:

```ts
try {
  await fn(input);
} catch (err: any) {
  switch (err.code) {
    case "unauthenticated": return "Inloggen vereist.";
    case "permission-denied": return "Geen toegang.";
    case "invalid-argument": return "Ongeldige invoer.";
    case "resource-exhausted": return "Te veel aanroepen. Wacht even.";
    case "unavailable": return "Service tijdelijk niet beschikbaar.";
    case "deadline-exceeded": return "Duurde te lang. Probeer opnieuw.";
    default: return "Er ging iets mis.";
  }
}
```

---

## Timestamps

- **Altijd** `serverTimestamp()` voor `createdAt` / `updatedAt`. Client-side `new Date()` is inaccuraat bij clock-drift.
- Lees als Firestore `Timestamp`, converteer naar `Date` in de UI: `timestamp.toDate()`.

---

## IDs

- Firestore auto-IDs voor entities (`addDoc`).
- Slugs als aparte field als je ze in URLs wil: `slug: string`, uniek via Cloud Function `onCreate` check.
- Gebruik `crypto.randomUUID()` voor client-generated IDs (bv. form-field keys).

---

## Tailwind — toegestane afwijkingen

- **Custom shadows** uit `tailwind.config.ts` (gedefinieerd in [`design-system.md`](design-system.md)).
- **Custom colors** (surface / brand / accent).
- **Geen** `style={{ ... }}` inline CSS tenzij dynamisch (bv. progress bar width).
- **Geen** CSS modules tenzij strikt nodig (bv. animaties die Tailwind niet supported).
