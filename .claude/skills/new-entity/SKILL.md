---
name: new-entity
description: Scaffold een nieuwe CRUD entity (Firestore collection + types + service + hooks + list/detail/form pages). Gebruik wanneer de user vraagt om een nieuwe content type — bijvoorbeeld "voeg een recipes collection toe" of "ik wil invoices kunnen beheren".
---

# Skill — New Entity

Scaffold een complete nieuwe entity volgens de template-conventies. Eén entity = één Firestore collection + één set TypeScript types + één service + één hook + drie pages (list / detail / new).

## Wanneer gebruiken

- User vraagt expliciet `/new-entity <name>`.
- User vraagt om een nieuwe data-type / content-type beheerbaar te maken.
- User noemt een specifiek voorbeeld dat goed in een entity past (recipes, invoices, houses, products, etc.).

## Wat NIET in deze skill

- Taxonomieën (categorieën, tags) → `/new-taxonomy`
- Cloud Functions → `/new-cloud-function`

## Stappen

### 1. Verzamel input

Vraag de user (of leid af uit de prompt):

- **Naam** — singular, lowercase, Engels (bijv. `recipe`, niet `recepten`).
- **Velden** — minimaal `title`. Vraag: tekstvelden? rich text? media-array? prijs? datum? taxonomie-refs?
- **Taxonomieën** — categorieën? tags? custom?
- **Permissies** — default = role-based (viewer/editor/admin). Vraag of per-document `ownerId` nodig is.

### 2. Bestanden aanmaken

Voor entity `widget` (vervang door werkelijke naam):

```
lib/entities/widget.ts                 # type + Zod schema + converter
lib/services/widgets.ts                # CRUD service (list/get/create/update/delete)
hooks/useWidgets.ts                    # useCollection wrapper
hooks/useWidget.ts                     # useDocument wrapper
app/(app)/widgets/page.tsx             # list page
app/(app)/widgets/[id]/page.tsx        # detail page
app/(app)/widgets/new/page.tsx         # new page
components/widgets/WidgetForm.tsx      # form (gebruikt EntityForm)
components/widgets/WidgetCard.tsx      # card voor list
```

### 3. Boilerplate volgen

**Type + schema** — `lib/entities/widget.ts`:

```ts
import { z } from "zod";
import { Timestamp } from "firebase/firestore";
import { baseEntitySchema, type BaseEntity } from "./base";

export const widgetSchema = baseEntitySchema.extend({
  title: z.string().min(1),
  description: z.string().optional(),
  // voeg veldspecifieke validatie hier toe
  categoryId: z.string().optional(),
  tagIds: z.array(z.string()).default([]),
});

export type Widget = z.infer<typeof widgetSchema> & BaseEntity;
export const WIDGETS_COLLECTION = "widgets";
```

**Service** — `lib/services/widgets.ts` — gebruik `createEntityService(WIDGETS_COLLECTION, widgetSchema)` uit `lib/entities/base.ts`.

**Hook** — `hooks/useWidgets.ts`:

```ts
import { useCollection } from "./useCollection";
import { WIDGETS_COLLECTION, widgetSchema, type Widget } from "@/lib/entities/widget";

export const useWidgets = (filters?: Record<string, unknown>) =>
  useCollection<Widget>(WIDGETS_COLLECTION, widgetSchema, filters);
```

**Pages** — copy-paste van `app/(app)/posts/*` en vervang `post`/`Post`/`posts` door je entity-naam.

### 4. Navigation

Voeg een link toe aan `components/layout/Nav.tsx`:

```tsx
<NavLink href="/widgets">{t("widgets.nav")}</NavLink>
```

En i18n-strings in `lib/i18n/translations.ts`:

```ts
widgets: {
  nav: { nl: "Widgets", en: "Widgets" },
  empty: { nl: "Nog geen widgets", en: "No widgets yet" },
  new: { nl: "Nieuwe widget", en: "New widget" },
  // ...
}
```

### 5. Indexes

Als je query gaat orderen op `createdAt` + filteren op `categoryId`/`tagIds`, voeg een composite index toe aan `firestore.indexes.json`:

```json
{
  "collectionGroup": "widgets",
  "queryScope": "COLLECTION",
  "fields": [
    { "fieldPath": "categoryId", "order": "ASCENDING" },
    { "fieldPath": "createdAt", "order": "DESCENDING" }
  ]
}
```

Deploy: `firebase deploy --only firestore:indexes`.

### 6. Rules

Open `firestore.rules` en voeg toe:

```
match /widgets/{id} {
  allow read:  if isViewer();
  allow write: if isEditor();
}
```

Deploy: `firebase deploy --only firestore:rules`.

### 7. Update docs

- `docs/data-model.md` — voeg sectie toe met de velden + collection.
- `project-state.md` — voeg de nieuwe entity onder "actuele features".
- `decision-log.md` — alléén als er een ongebruikelijke keuze is gemaakt (bijv. denormalisatie).

### 8. Verifieer

```bash
npm run typecheck
npm run lint
npm run dev
```

Open `/widgets` in de browser. Controleer: lijst, nieuw aanmaken, detail openen, edit, delete.

## Conventies

- Naam altijd singular in code (`widget`), plural in URL (`/widgets`) en collection (`widgets`).
- Velden in camelCase.
- `createdAt` / `updatedAt` automatisch via `serverTimestamp()` in de service.
- Geen `category` als string — altijd `categoryId` met FK naar `categories` collection.
- Media als array van `MediaRef` objects: `{ path: string, url: string, width?: number, height?: number }`.
- Rich text als HTML string (sanitized). Voor Markdown gebruik je `lib/utils/markdown.ts`.

## Voorbeelden

### Recipe (taxonomie-rich)

```
Velden: title, description, ingredients (array), steps (array), photoIds (MediaRef[]),
        categoryId, tagIds, prepMinutes, cookMinutes, servings, sourceUrl
Taxonomies: categories (cuisine), tags (diet, season)
```

### Invoice (line items + status)

```
Velden: number, clientId, lineItems (array), status, dueDate, totalCents,
        currency, pdfRef, sentAt, paidAt
Taxonomies: optional clientId FK
Indexes: clientId+status, dueDate+status
```

### House (Funda-like)

```
Velden: address, city, postalCode, priceCents, surfaceM2, rooms, photos (MediaRef[]),
        latitude, longitude, listingStatus, sourceUrl
Indexes: city+priceCents, listingStatus+createdAt
```
