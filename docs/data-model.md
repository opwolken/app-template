# Data Model — Entities en Taxonomieën

Deze template behandelt elk domeinobject (post, invoice, recipe, huis, klant) als een **entity**. Entities volgen één patroon zodat CRUD, forms, lists en rules herbruikbaar zijn.

---

## Entity-pattern

### 1. Schema (Zod)

Elke entity heeft een schema in `lib/entities/<name>.ts`:

```ts
import { z } from "zod";

export const postSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  body: z.string().default(""),
  status: z.enum(["draft", "published"]).default("draft"),
  tagIds: z.array(z.string()).default([]),      // taxonomie-ref
  coverImageUrl: z.string().url().nullable().default(null),
  createdBy: z.string(),
  createdAt: z.any(),                            // Firestore Timestamp
  updatedAt: z.any(),
});

export type Post = z.infer<typeof postSchema>;
export type PostInput = Omit<Post, "id" | "createdBy" | "createdAt" | "updatedAt">;
```

### 2. Firestore converter

Zorgt dat reads altijd typed zijn:

```ts
import { FirestoreDataConverter } from "firebase/firestore";

export const postConverter: FirestoreDataConverter<Post> = {
  toFirestore: (post) => {
    const { id, ...rest } = post;
    return rest;
  },
  fromFirestore: (snap) => {
    const data = snap.data();
    return { id: snap.id, ...data } as Post;
  },
};
```

### 3. Service (CRUD)

```ts
const collRef = () => collection(db, "posts").withConverter(postConverter);

export async function createPost(input: PostInput) {
  const user = requireUser();
  const ref = await addDoc(collRef(), {
    ...input,
    createdBy: user.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updatePost(id: string, patch: Partial<PostInput>) {
  await updateDoc(doc(collRef(), id), { ...patch, updatedAt: serverTimestamp() });
}

export async function deletePost(id: string) {
  await deleteDoc(doc(collRef(), id));
}

export function onPostsSnapshot(cb: (posts: Post[]) => void, onError?: (e: Error) => void) {
  const q = query(collRef(), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data())), onError);
}
```

### 4. Hook

Wrappt service in React state:

```ts
export function usePosts() {
  return useCollection<Post>("posts", { orderBy: "createdAt", direction: "desc" });
}
```

Zie `hooks/useCollection.ts` voor de generieke implementatie.

---

## Taxonomieën

Een **taxonomie** is een hergebruikbare set labels die je aan entities hangt. Bijvoorbeeld:

- `tags` — vrij, door gebruiker aanmaakbaar.
- `categories` — hiërarchisch, beheerd.
- `statuses` — vaste set, hardcoded.

### Opslag

Taxonomieën zijn gewoon entities met hun eigen collection:

```ts
// lib/entities/tag.ts
export const tagSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  slug: z.string(),
  color: z.string().nullable().default(null),
  parentId: z.string().nullable().default(null),    // voor hiërarchie
  order: z.number().default(0),
  createdAt: z.any(),
});
```

### Koppelen aan entities

Twee patronen:

#### A. Embedded IDs (lichtgewicht, eenvoudig)

Op de entity staat een `tagIds: string[]` array:

```ts
// post.tagIds = ["tag-a", "tag-b"]
```

- **Voordeel:** één read geeft post + tag-IDs; filters via `array-contains`.
- **Nadeel:** bij rename van tag moet je nergens updaten, want de ID blijft. Maar als je een tag verwijdert, blijven "dangling" IDs achter — filter in de UI op bestaande tags.
- **Index nodig:** `tagIds` array-contains + `createdAt` desc (zie `firestore.indexes.json`).

#### B. Junction collection (schaalbaar, many-to-many met metadata)

```
taxonomyAssignments/{id} {
  entityType: "post",
  entityId: "post-123",
  taxonomy: "tag",
  termId: "tag-a",
  order: 0,
  createdAt: Timestamp
}
```

- **Voordeel:** metadata per koppeling (bv. `order`, `addedBy`).
- **Nadeel:** 2 reads voor post + tags. Gebruik alleen als embedded arrays beperkend worden (>50 tags per post).

De template default = **pattern A**. Voor pattern B staat een voorbeeldservice klaar in `lib/taxonomy/service.ts` (uitgecomment).

### UI

`components/taxonomy/TaxonomyPicker.tsx` accepteert:

```tsx
<TaxonomyPicker
  collection="tags"
  selectedIds={post.tagIds}
  onChange={(ids) => updatePost(post.id, { tagIds: ids })}
  allowCreate
/>
```

---

## Veelvoorkomende entity-types (cheatsheet)

| Domein | Entity collection | Taxonomie(ën) | Media |
|--------|------------------|----------------|-------|
| Recepten | `recipes` | `cuisines`, `mealTypes` | hero-foto + stap-foto's |
| Facturen | `invoices` | `customers` (ref), `statuses` (enum) | PDF-attachments |
| Huizen | `houses` | `rooms` (subcollection), `styles` | fotogalerij |
| Klanten | `clients` | `tags`, `segments` | avatar |
| Posts/blog | `posts` | `tags`, `categories` | cover + inline media |
| Inventaris | `items` | `locations`, `categories` | foto |

---

## Subcollections vs top-level

Gebruik **subcollection** als de relatie strikt 1-op-n is en je altijd met de parent leest:

- `houses/{id}/rooms/{id}` — rooms zonder huis betekenen niks.
- `invoices/{id}/lineItems/{id}` — alleen relevant binnen factuur.

Gebruik **top-level** als:

- De entity zelfstandig bestaat (ook zonder parent).
- Je over alle items wil querien zonder parent-ID.

Voorbeeld in template: `posts` (top-level) + `tags` (top-level, geen parent relatie).

---

## Naamgeving

- **Collection namen:** meervoud, camelCase als uit meerdere woorden: `posts`, `recipeVariants`, `budgetCategories`.
- **Entity types (TS):** enkelvoud, PascalCase: `Post`, `RecipeVariant`, `BudgetCategory`.
- **ID-velden op andere docs:** `<entity>Id`: `authorId`, `categoryId`, `tagIds`.

---

## Migraties

Als een veld verandert in schema, schrijf een script in `scripts/migrate-<name>.ts`:

```ts
// scripts/migrate-add-slug-to-posts.ts
import { initAdmin } from "../lib/firebase/admin";
import slugify from "slugify";

async function run() {
  const { db } = initAdmin();
  const snap = await db.collection("posts").get();
  const batch = db.batch();
  for (const doc of snap.docs) {
    if (!doc.data().slug) {
      batch.update(doc.ref, { slug: slugify(doc.data().title, { lower: true }) });
    }
  }
  await batch.commit();
  console.log(`Updated ${snap.size} posts`);
}

run();
```

Draaien: `npx tsx scripts/migrate-add-slug-to-posts.ts`.

Log elke migratie in `decision-log.md`.
