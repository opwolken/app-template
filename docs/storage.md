# Storage — Media Uploads

Firebase Storage voor afbeeldingen, PDF's, en andere bestanden. Rules zijn allowlist-gebaseerd (zie [`security.md`](security.md)).

---

## Upload service

`lib/storage/upload.ts` biedt één generieke upload met progress + cancel:

```ts
export function uploadFile(
  path: string,
  file: File,
  onProgress?: (pct: number) => void
): { promise: Promise<{ url: string; path: string }>; cancel: () => void };
```

Gebruik:

```ts
const { promise, cancel } = uploadFile(
  `posts/${postId}/cover/${file.name}`,
  file,
  (pct) => setProgress(pct)
);

const { url } = await promise;
```

---

## Storage-paden — conventie

Altijd `<collection>/<entityId>/<subtype>/<filename>`:

- `posts/abc123/cover/hero.jpg`
- `posts/abc123/inline/20260401-diagram.png`
- `invoices/xyz789/attachments/contract.pdf`
- `users/<uid>/avatar/me.jpg`

`filename` prefix met `Date.now()` of UUID om collisions te voorkomen:

```ts
const filename = `${Date.now()}_${safeName(file.name)}`;
```

Waar `safeName` unicode, spaties en special chars filtert:

```ts
export const safeName = (n: string) =>
  n.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 100);
```

---

## Thumbnails

Firebase Storage heeft **geen ingebouwde resize**. Drie opties:

### A. Client-side resize vóór upload (aanbevolen voor profielfoto's, thumbnails)

```ts
import { resizeImage } from "@/lib/storage/resize";

const thumbnail = await resizeImage(file, { maxWidth: 400, quality: 0.8 });
await uploadFile(`posts/${id}/thumb/t_${file.name}`, thumbnail);
```

Zie `lib/storage/resize.ts`.

### B. Extension: "Resize Images"

Firebase Extensions heeft een one-click resize. Settings → Extensions → zoek "Resize Images".

Output: voor elke upload naar `posts/` schrijft het extension `posts/.../image_200x200.jpg`, `image_600x600.jpg`, etc.

**Voordeel:** server-side, altijd consistent.
**Nadeel:** extra kosten (~€1/maand bij light use).

### C. Cloud Function trigger

Schrijf zelf een `onObjectFinalized` trigger in `functions/src/media/thumbnails.ts` die Sharp gebruikt om te resizen. Meer werk, volledige controle.

**Default in template:** Optie A (client-side). Simpel, gratis, werkt meestal.

---

## Afbeeldingen verwijderen

Als je een Firestore doc verwijdert, blijven Storage-files achter tenzij je ze ook schoonmaakt:

```ts
async function deletePost(id: string) {
  const post = await getPost(id);
  if (post.coverImageUrl) {
    await deleteFile(pathFromUrl(post.coverImageUrl));
  }
  await deleteDoc(doc(db, "posts", id));
}
```

Of gebruik een Cloud Function `onDocumentDeleted` trigger:

```ts
// functions/src/posts/onDelete.ts
export const onPostDeleted = onDocumentDeleted("posts/{postId}", async (event) => {
  const post = event.data?.data();
  if (!post?.coverImageUrl) return;
  await admin.storage().bucket().file(post.coverPath).delete();
});
```

---

## Publieke vs privé media

- **Privé:** alle standaard paden. Download URL is long-lived maar niet te enumereren — alleen zichtbaar voor wie hem kent. Rules blokkeren extra requests.
- **Publiek:** `public/**` path. `storage.rules` staat `allow read: if true` toe voor deze prefix. Gebruik voor avatars, preview thumbnails, logos.

---

## Bestandsformaat en -grootte

Client-side validatie:

```ts
const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

if (file.size > MAX_SIZE) throw new Error("Bestand te groot (max 10 MB)");
if (!ALLOWED.includes(file.type)) throw new Error("Bestandstype niet toegestaan");
```

Server-side validatie kan in een Cloud Function trigger die de file checkt en verwijdert als de content-type mismatch met de extensie.

---

## Media in Firestore — URL of path?

**Sla zowel `url` als `path` op:**

```ts
{
  coverImageUrl: "https://firebasestorage.googleapis.com/...",
  coverImagePath: "posts/abc123/cover/hero.jpg"
}
```

- `url` is wat je in `<img src>` zet.
- `path` heb je nodig om het bestand te verwijderen.

Als je alleen `url` opslaat, moet je die parsen met `pathFromUrl()` in `lib/storage/upload.ts`.
