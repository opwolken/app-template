# Development Best Practices

> Lees bij React componenten, hooks, Firebase, Cloud Functions, performance, foutafhandeling.

---

## React / Next.js App Router

### Server vs Client Components

Default: **server component**. Voeg `"use client"` alleen toe als je:

- Hooks gebruikt (`useState`, `useEffect`, Firebase hooks).
- Browser-API's gebruikt (`window`, `localStorage`).
- Event handlers nodig hebt.

Plaats `"use client"` op het kleinste nodige niveau. Een hele pagina als client component is vaak overbodig — houd de `page.tsx` als server component en client-cast alleen sub-componenten.

### Component structuur

- Functionele componenten, één verantwoordelijkheid per bestand.
- PascalCase voor componenten, camelCase voor hooks/utils.
- Eén component per bestand, zelfde naam als bestand.

```tsx
// ✅ Goed
export default function PostCard({ post, onEdit, onDelete }: PostCardProps) { ... }

// ❌ Niet
export default function Card({ data, type, onAction1, onAction2 }) {
  if (type === "post") ...
  if (type === "comment") ...
}
```

### Props

- Destructuring in signature met defaults.
- Vermijd prop drilling dieper dan 2 niveaus → hook of context.

### Conditional rendering

```tsx
// Kort: &&
{isLoading && <LoadingSkeleton />}

// Lang: ternary
{rooms.length > 0 ? <RoomList rooms={rooms} /> : <EmptyState />}

// Complex: early return
if (isLoading) return <LoadingSkeleton />;
if (error) return <ErrorState error={error} />;
if (!data) return null;
return <Content data={data} />;
```

---

## Custom hooks

### Wanneer hook maken

- State + logica in meerdere componenten nodig.
- Complexe state met meerdere samenhangende waarden.
- Firebase listener met cleanup → altijd in een hook.

### Patroon

```ts
export function usePosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const unsub = onPostsSnapshot(
      (posts) => { setPosts(posts); setLoading(false); },
      (err) => { console.error("usePosts:", err); setError(err); setLoading(false); }
    );
    return unsub;
  }, []);

  return { posts, loading, error };
}
```

Met parameters — stabiele primitives in de dependency array:

```ts
export function usePost(id: string) {
  useEffect(() => {
    if (!id) return;
    // ...
  }, [id]);
}
```

### Vermijd in hooks

- `useState` voor afgeleide waarden → `useMemo`.
- Directe DOM manipulatie → `useRef`.
- Side effects buiten `useEffect`.

---

## Firestore patronen

### Modulaire imports

```ts
import { collection, doc, onSnapshot, addDoc, updateDoc, deleteDoc, query, where, orderBy, serverTimestamp } from "firebase/firestore";
```

### Realtime listeners — altijd cleanup

```ts
useEffect(() => {
  const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
  const unsub = onSnapshot(q, (snap) => {
    setPosts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
  return unsub;
}, []);
```

### Eenmalige reads

Gebruik `getDocs` voor niet-realtime data — goedkoper:

```ts
const snap = await getDocs(query(collection(db, "products"), orderBy("createdAt", "desc")));
```

### Schrijven

```ts
// Add
const ref = await addDoc(collection(db, "posts"), {
  title,
  createdBy: user.uid,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});

// Update — alleen gewijzigde velden
await updateDoc(doc(db, "posts", id), { title, updatedAt: serverTimestamp() });

// Delete
await deleteDoc(doc(db, "posts", id));
```

### Foutafhandeling

```ts
async function savePost(data: Post) {
  try {
    await updateDoc(doc(db, "posts", id), data);
    toast.success("Opgeslagen");
  } catch (err) {
    console.error("savePost:", err);
    toast.error("Opslaan mislukt. Probeer opnieuw.");
  }
}
```

### Queries met indexes

Samengestelde queries hebben een composite index nodig (declareer in `firestore.indexes.json`):

```ts
const q = query(
  collection(db, "posts"),
  where("status", "==", "published"),
  where("tagIds", "array-contains", "tag-a"),
  orderBy("createdAt", "desc")
);
```

Firebase logt in de console een URL om de index direct aan te maken — klik die aan.

---

## Firebase Storage

```ts
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from "firebase/storage";

async function upload(file: File, path: string) {
  const storageRef = ref(storage, path);
  const task = uploadBytesResumable(storageRef, file);

  return new Promise<string>((resolve, reject) => {
    task.on("state_changed",
      (snap) => {
        const pct = (snap.bytesTransferred / snap.totalBytes) * 100;
        // onProgress?.(pct);
      },
      reject,
      async () => resolve(await getDownloadURL(task.snapshot.ref))
    );
  });
}
```

---

## State management

| Data type | Bewaar als |
|-----------|------------|
| UI state (modal open) | `useState` in component |
| Form in progress | `useState` in component |
| Gedeelde app data (entities) | Firestore + hook |
| Afgeleid van state | `useMemo` |
| DOM ref | `useRef` |

### useMemo / useCallback

```ts
// Dure berekening
const total = useMemo(() => items.reduce((s, i) => s + i.price, 0), [items]);

// Stable callback voor child props
const handleDelete = useCallback((id: string) => deletePost(id), []);
```

**Niet voor elke functie** — alleen als perf het vereist.

---

## Async & foutafhandeling

```ts
async function handleSubmit(e: FormEvent) {
  e.preventDefault();
  setSubmitting(true);
  try {
    await save(formData);
    onClose();
  } catch (err) {
    console.error("handleSubmit:", err);
    setError("Opslaan mislukt. Probeer opnieuw.");
  } finally {
    setSubmitting(false);
  }
}
```

### Logging

- Functienaam als prefix: `console.error("usePosts:", err)`.
- `console.error` voor echte fouten, `console.warn` voor verwachte edge-cases.
- Geen `console.log` in productie code.

### Retry

```ts
async function withRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try { return await fn(); }
    catch (err) {
      if (i === maxRetries - 1) throw err;
      await new Promise(r => setTimeout(r, Math.pow(2, i) * 1000));
    }
  }
  throw new Error("unreachable");
}
```

---

## Tailwind

### Volgorde van classes

1. Layout (flex, grid, position)
2. Grootte (w-, h-)
3. Spacing (p-, m-, gap-)
4. Typografie (text-, font-)
5. Kleuren (bg-, text-, border-)
6. Borders (border, rounded-)
7. Effecten (shadow-, opacity-)
8. Interactie (hover:, focus:, active:)
9. Animaties (transition-, animate-)
10. Responsive (sm:, lg:)

### Lange class-strings

```tsx
<button className={`
  w-full py-4 px-6
  bg-brand-400 text-white text-sm font-medium
  rounded-2xl
  transition-all duration-300
  hover:bg-brand-300 hover:-translate-y-0.5
  disabled:opacity-40 disabled:cursor-not-allowed
`}>
```

Of `cn()` helper (zie `lib/utils/cn.ts`):

```tsx
<div className={cn(
  "px-4 py-3 rounded-xl border",
  isActive ? "bg-white text-brand-600" : "text-slate-400"
)}>
```

### Responsive

Mobile-first:

```tsx
<div className="px-4 lg:px-12">
<div className="grid-cols-1 lg:grid-cols-3">
```

---

## Performance

### React rendering

```tsx
// Vermijd onnodige re-renders in lijsten
{posts.map(post => <PostCard key={post.id} post={post} onEdit={handleEdit} />)}

// Memo voor zware componenten (spaarzaam)
const HeavyChart = memo(function HeavyChart({ data }) { ... });
```

### Code splitting

```tsx
import { lazy, Suspense } from "react";
const HeavyEditor = lazy(() => import("@/components/editor/HeavyEditor"));

<Suspense fallback={<EditorSkeleton />}>
  <HeavyEditor />
</Suspense>
```

### Afbeeldingen

- `loading="lazy"` buiten viewport.
- Upload thumbnails apart (zie [`storage.md`](storage.md)).
- Firebase Storage URL's bevatten geen auto-resize — zorg voor pre-verkleinde versies.

### Firestore kosten

- `onSnapshot` alleen waar realtime nodig is.
- `getDocs` voor statische queries.
- Vermijd hele collections lezen als je één doc nodig hebt.
- Cache queries client-side — niet elke render opnieuw fetchen.

---

## Error boundaries

```tsx
// components/shared/ErrorBoundary.tsx
"use client";
import { Component, ReactNode } from "react";

type Props = { children: ReactNode; fallback?: ReactNode };
type State = { hasError: boolean };

export class ErrorBoundary extends Component<Props, State> {
  state = { hasError: false };

  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error: Error, info: any) {
    console.error("ErrorBoundary:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="p-6 text-center">
          <p className="text-sm text-slate-400">Iets ging mis.</p>
          <button onClick={() => this.setState({ hasError: false })} className="mt-3 text-sm text-brand-600 underline">
            Opnieuw proberen
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
```

---

## Testen

De template heeft geen test-framework by default. Bij projecten waar tests zinvol zijn:

- **Vitest** voor unit tests (snel, Vite-native).
- **@firebase/rules-unit-testing** voor Firestore rules.
- **Playwright** voor E2E.

Voeg toe wanneer je het nodig hebt, niet preventief.

---

## Git workflow

### Commit messages

```
feat: voeg tag-picker toe aan post form
fix: herstel infinite loop bij post save
refactor: splits PostPage op in kleinere componenten
docs: update firebase-setup met Blaze plan stap
style: pas spacing aan in PostCard
chore: update dependencies
```

### Wat commit

- Elke werkende stap — niet wachten.
- Na elke bugfix.
- Na elke werkende UI-toevoeging.
- **Nooit** broken code.

### Wat niet in git

- `.env.local`, secrets.
- `node_modules/`.
- `.firebase/` cache.
- `.next/`, `dist/`.
- `functions/python/venv/`.

---

## Debugging

### React DevTools

- Profiler tab voor re-renders.
- Inspector toont props/state.

### Firestore lokaal

```bash
firebase emulators:start
# → http://localhost:4000/firestore
```

### Firestore listener debuggen

```ts
const unsub = onSnapshot(q,
  (snap) => {
    console.log("Snapshot:", snap.docs.length, "docs");
    console.log("Changes:", snap.docChanges().map(c => c.type));
  },
  (err) => console.error("Snapshot error:", err.code, err.message)
);
```

### Cloud Function logs

```bash
firebase functions:log --only generateText --limit 100
```

### iOS debugging

- USB + Safari → Ontwikkelaar → [device] → [tab].
- Console errors zichtbaar in Safari DevTools.
