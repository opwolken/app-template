# Authentication — Google sign-in + custom claims

Firebase Auth met Google provider. Toegang via **rol-gebaseerde custom claims** (`admin` / `editor` / `viewer`). Zie [`security.md`](security.md) voor de rules.

---

## User flow

```
1. User landt op /login
2. Klikt "Inloggen met Google" → popup
3. Google OAuth → Firebase Auth krijgt ID token
4. onAuthStateChanged fire → user state hydrated, claims uitgelezen
5. (app) layout checkt user + role
   - Geen user        → redirect /login
   - User zonder rol  → toon "Geen toegang, vraag een admin" UI
   - User met rol     → render app
6. Admins zien extra /(app)/users beheerscherm
```

---

## useAuth hook

`hooks/useAuth.ts`:

```ts
import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut, type User } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase/client";

export type Role = "admin" | "editor" | "viewer" | null;

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const token = await u.getIdTokenResult();
        setRole((token.claims.role as Role) ?? null);
      } else {
        setRole(null);
      }
      setLoading(false);
    });
  }, []);

  return {
    user,
    role,
    loading,
    isAdmin:  role === "admin",
    isEditor: role === "admin" || role === "editor",
    isViewer: role !== null,
    signIn:   () => signInWithPopup(auth, googleProvider),
    signOut:  () => firebaseSignOut(auth),
    /** Force-refresh claims (na rolwijziging). */
    refresh:  () => auth.currentUser?.getIdToken(true),
  };
}
```

---

## Protected routes

De `(app)` route group heeft een layout die user + role checkt:

```tsx
// app/(app)/layout.tsx
"use client";
import { useAuth } from "@/hooks/useAuth";
import { redirect } from "next/navigation";
import { AppSkeleton } from "@/components/layout/AppSkeleton";
import { NoAccess } from "@/components/auth/NoAccess";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, role, loading } = useAuth();

  if (loading) return <AppSkeleton />;
  if (!user)   redirect("/login");
  if (!role)   return <NoAccess />;

  return <div className="min-h-screen bg-surface">{children}</div>;
}
```

---

## Server-side auth (Next.js Server Actions / API routes)

Voor server-side Firestore reads/writes gebruik je de Admin SDK (bypass rules) maar verifieer je nog wel het ID token + role:

```ts
// lib/firebase/admin.ts
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function init() {
  if (getApps().length) return;
  initializeApp({
    credential: cert({
      projectId:   process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey:  process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    }),
  });
}

export const adminAuth = () => { init(); return getAuth(); };
export const adminDb   = () => { init(); return getFirestore(); };
```

Helper voor route handlers:

```ts
// lib/auth/verify.ts
import { adminAuth } from "@/lib/firebase/admin";
import type { Role } from "@/hooks/useAuth";

export async function verifyRequest(req: Request, requiredRole: Role = "viewer") {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) throw new Response("Unauthorized", { status: 401 });

  const decoded = await adminAuth().verifyIdToken(token);
  const role = (decoded.role as Role) ?? null;

  const allowed =
    requiredRole === "admin"  ? role === "admin" :
    requiredRole === "editor" ? role === "admin" || role === "editor" :
                                role !== null;

  if (!allowed) throw new Response("Forbidden", { status: 403 });
  return { uid: decoded.uid, role };
}
```

Gebruik in een route:

```ts
// app/api/example/route.ts
import { verifyRequest } from "@/lib/auth/verify";

export async function POST(req: Request) {
  const { uid, role } = await verifyRequest(req, "editor");
  // ... business logic
}
```

Client stuurt ID-token mee:

```ts
const token = await auth.currentUser?.getIdToken();
await fetch("/api/example", {
  method: "POST",
  headers: { Authorization: `Bearer ${token}` },
});
```

---

## Rollen toekennen

Custom claims kunnen alleen via Admin SDK gezet worden. De template biedt een **callable Cloud Function** `setRole`:

```ts
// functions/src/setRole.ts (Node.js)
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

export const setRole = onCall(async (request) => {
  const callerRole = request.auth?.token.role;
  if (callerRole !== "admin") {
    throw new HttpsError("permission-denied", "Only admins can set roles.");
  }

  const { uid, role } = request.data as {
    uid: string;
    role: "admin" | "editor" | "viewer" | null;
  };
  if (!uid) throw new HttpsError("invalid-argument", "uid is required.");

  await getAuth().setCustomUserClaims(uid, role ? { role } : null);

  await getFirestore().collection("audit").doc("role-changes")
    .collection("entries").add({
      uid,
      role,
      changedBy: request.auth!.uid,
      changedAt: FieldValue.serverTimestamp(),
    });

  return { ok: true };
});
```

Client gebruikt het via de `httpsCallable` helper:

```ts
// hooks/useSetRole.ts
import { getFunctions, httpsCallable } from "firebase/functions";
import { useAuth } from "./useAuth";

export function useSetRole() {
  const { refresh } = useAuth();
  const fn = httpsCallable(getFunctions(undefined, "europe-west4"), "setRole");

  return async (uid: string, role: "admin" | "editor" | "viewer" | null) => {
    await fn({ uid, role });
    // Als je je eigen rol wijzigt: claims-cache pas na 1u zonder refresh.
    if (uid === auth.currentUser?.uid) await refresh();
  };
}
```

---

## Eerste admin (bootstrap)

De eerste admin kan zichzelf niet via de UI toekennen — er is nog geen admin om de `setRole`-functie aan te roepen. Daarvoor staat `scripts/bootstrap-admin.ts` klaar:

```bash
# Eenmalig na firebase init
npm run bootstrap-admin -- --uid=YOUR_UID
```

Stappen:

1. Log één keer in via `/login` met je Google-account.
2. App toont "Geen toegang" — dat is correct.
3. Firebase Console → Authentication → Users → kopieer je UID.
4. Draai het script. Het zet `role: "admin"` als custom claim.
5. Refresh de app (of log uit/in). Je bent admin.

Het script vereist een service-account key in `.env.local` (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`). Zie [`firebase-setup.md`](firebase-setup.md#service-account).

---

## Extra users via UI

Admins zien `/(app)/users`:

- Lijst van alle users met huidige rol.
- Dropdown per user: `admin` / `editor` / `viewer` / `(geen toegang)`.
- Klik = roep `setRole` callable aan.

Nieuwe users moeten **eerst zelf één keer inloggen** via `/login` voordat hun UID in Firebase Auth bestaat. Daarna kan een admin ze een rol geven.

---

## Uitloggen

`components/auth/UserMenu.tsx` roept `signOut()` aan, daarna redirect naar `/login`.

---

## E-mail + wachtwoord (optioneel)

Niet in de template default. Activeer Email/Password provider in Firebase Console → Authentication → Sign-in method. Voeg een formulier toe aan `app/login/page.tsx` met `createUserWithEmailAndPassword` / `signInWithEmailAndPassword`. Custom-claims werken identiek.

---

## Multi-provider (Google + Apple + GitHub)

Activeer per provider in Firebase Console. UI in `app/login/page.tsx` wordt een lijst knoppen. `useAuth` krijgt `signIn(provider: AuthProvider)`. Apple sign-in vereist Apple Developer account (€99/jr).
