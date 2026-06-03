---
name: new-taxonomy
description: Voeg een nieuwe taxonomie (collection van labels/categorieën waarnaar entities kunnen verwijzen) toe. Gebruik wanneer de user een nieuwe manier wil om content te classificeren — bijvoorbeeld "ik wil tags op recipes", "voeg cuisines toe als categorie".
---

# Skill — New Taxonomy

Een taxonomie is een platte lijst van labels die je per entity kan toewijzen. Eén taxonomie = één Firestore collection + één hook + één picker-component.

## Wanneer gebruiken

- User wil iets kunnen labelen / categoriseren / filteren.
- User noemt termen als "tags", "categorieën", "labels", "groepen", "soorten".
- Een entity-veld zou enum moeten zijn maar de waardes zijn user-managed.

## Wanneer NIET

- Voor een vaste enum (bijv. `status: 'draft' | 'published'`) → gewoon een Zod enum, geen aparte collection.
- Voor hiërarchische bomen (parent/child) → overweeg eerst plat te modelleren met een `parentId` veld in plaats van geneste collections.

## Twee patronen

### Pattern A — Generieke `taxonomies` collection (default)

Eén collection voor alle taxonomieën, met `type` als discriminator. Snelste pad, minste deploy-werk.

```
taxonomies/
  {id}: { type: 'category' | 'tag' | 'cuisine' | ..., name, slug, color?, order }
```

Filter in queries: `where('type', '==', 'tag')`.

### Pattern B — Eigen collection per taxonomie

Aparte collections (`categories/`, `tags/`, `cuisines/`). Helderder rules, betere indexes, maar meer collections om te beheren.

**Default = Pattern A.** Switch naar B als één taxonomie >1000 items krijgt of een eigen schema heeft (bijv. `categories` met `iconUrl` en `description`).

## Stappen (Pattern A)

### 1. Definieer

Vraag de user:

- **Naam** — singular (`tag`, `cuisine`, `season`).
- **Velden** — extra naast `name` + `slug`? `color`? `icon`? `description`?
- **Welke entities** verwijzen ernaar? — voor index-planning.

### 2. Type-toevoeging

`lib/entities/taxonomy.ts` bestaat al. Voeg je type toe aan de discriminator:

```ts
export const taxonomyTypes = ["category", "tag", "cuisine", "season"] as const;
export type TaxonomyType = (typeof taxonomyTypes)[number];
```

### 3. Hook

Specifieke hook in `hooks/useTaxonomies.ts`:

```ts
export const useCuisines = () => useTaxonomy("cuisine");
```

### 4. UI

Picker-component in `components/taxonomy/`:

```tsx
// Voor multi-select tags:
<TaxonomyMultiPicker type="tag" value={post.tagIds} onChange={setTagIds} />

// Voor single-select category:
<TaxonomyPicker type="category" value={post.categoryId} onChange={setCategoryId} />
```

### 5. Beheer-pagina

`app/(app)/taxonomies/[type]/page.tsx` bestaat al — werkt automatisch voor je nieuwe type via `useTaxonomy(type)`.

Voeg een entry toe aan `components/layout/Nav.tsx`:

```tsx
<NavLink href="/taxonomies/cuisine">{t("cuisines.nav")}</NavLink>
```

### 6. Op entity koppelen

Voeg in `lib/entities/<entity>.ts` toe:

```ts
cuisineIds: z.array(z.string()).default([]),
```

### 7. Indexes

Voor `where('type', '==', X) + orderBy('order')`:

```json
{
  "collectionGroup": "taxonomies",
  "queryScope": "COLLECTION",
  "fields": [
    { "fieldPath": "type", "order": "ASCENDING" },
    { "fieldPath": "order", "order": "ASCENDING" }
  ]
}
```

Deploy: `firebase deploy --only firestore:indexes`.

### 8. Update docs

- `docs/data-model.md` — sectie "Taxonomies" bijwerken.
- `project-state.md` — alleen als deze taxonomy een feature-blocker oplost.

## Conventies

- `slug` is uniek per `type` — genereer met `slugify(name)` uit `lib/utils/slugify.ts`.
- `order` is numeric (default 0) zodat user volgorde kan instellen via drag-and-drop.
- Taxonomie-refs op entities zijn altijd `<type>Ids: string[]` of `<type>Id: string` — nooit het hele label embedden (denormalisatie alleen als read-rate >100x write-rate).
- Verwijderen van een taxonomie = soft-delete (`deletedAt: Timestamp`) zodat oude refs niet breken. Cleanup via Cloud Function batch-job.
