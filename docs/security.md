# Security — Firestore & Storage Rules

Deze template gebruikt **custom claims** met rol-gebaseerde toegang. Schaalbaarder dan een hardcoded UID-allowlist en geschikt voor persoonlijke apps én klant-projecten.

---

## Rollen

| Rol      | Mag                                                              |
| -------- | ---------------------------------------------------------------- |
| `admin`  | Alles. Inclusief rollen toekennen aan andere users.              |
| `editor` | CRUD op alle entities + uploads. Geen role-management.           |
| `viewer` | Alleen reads. Geen writes.                                       |
| _(geen)_ | Geen toegang. App toont "Geen toegang" UI na succesvol inloggen. |

Rollen worden opgeslagen als **custom claim** op het Firebase Auth user-object: `request.auth.token.role`. Toekennen gebeurt server-side via een callable Cloud Function (zie [`auth.md`](auth.md#rollen-toekennen)).

---

## Firestore rules

`firestore.rules`:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isSignedIn()  { return request.auth != null; }
    function role()        { return request.auth.token.role; }
    function isAdmin()     { return isSignedIn() && role() == 'admin'; }
    function isEditor()    { return isSignedIn() && (role() == 'admin' || role() == 'editor'); }
    function isViewer()    { return isSignedIn() && role() in ['admin', 'editor', 'viewer']; }

    // Generieke entity-collections — overschrijf per collection als je
    // strenger wilt zijn (bijv. ownerId-based).
    match /posts/{id}     { allow read: if isViewer(); allow write: if isEditor(); }
    match /categories/{id}{ allow read: if isViewer(); allow write: if isEditor(); }
    match /tags/{id}      { allow read: if isViewer(); allow write: if isEditor(); }
    match /media/{id}     { allow read: if isViewer(); allow write: if isEditor(); }

    // Users — eigen profile lezen, admins kunnen rollen aanpassen
    match /users/{uid} {
      allow read:   if isSignedIn() && (request.auth.uid == uid || isAdmin());
      allow write:  if isAdmin();
    }

    // Default deny voor onbekende collections
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

---

## Storage rules

`storage.rules`:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {

    function isSignedIn() { return request.auth != null; }
    function role()       { return request.auth.token.role; }
    function isEditor()   { return isSignedIn() && (role() == 'admin' || role() == 'editor'); }
    function isViewer()   { return isSignedIn() && role() in ['admin', 'editor', 'viewer']; }

    // Publieke media (bijv. publieke thumbnails)
    match /public/{allPaths=**} {
      allow read: if true;
      allow write: if isEditor();
    }

    // Per-user uploads (privé)
    match /users/{uid}/{allPaths=**} {
      allow read:  if isSignedIn() && (request.auth.uid == uid || isViewer());
      allow write: if isSignedIn() && request.auth.uid == uid;
    }

    // Globale entity-uploads (onder editor-controle)
    match /entities/{allPaths=**} {
      allow read:  if isViewer();
      allow write: if isEditor();
    }

    // Default deny
    match /{allPaths=**} {
      allow read, write: if false;
    }
  }
}
```

---

## Per-document eigenaarschap (multi-tenant pattern)

Wanneer je content per-user wil isoleren (bijv. SaaS), combineer rol-checks met `ownerId`:

```
match /posts/{postId} {
  allow read:   if isViewer() &&
                  (resource.data.visibility == 'public' ||
                   resource.data.ownerId == request.auth.uid ||
                   isAdmin());

  allow create: if isEditor() &&
                  request.resource.data.ownerId == request.auth.uid;

  allow update,
        delete: if isEditor() &&
                  (resource.data.ownerId == request.auth.uid || isAdmin());
}
```

---

## Validatie in rules (optioneel)

Rules kunnen schema-checks afdwingen:

```
allow create: if isEditor() &&
  request.resource.data.keys().hasAll(['title', 'createdBy', 'createdAt']) &&
  request.resource.data.title is string &&
  request.resource.data.title.size() > 0 &&
  request.resource.data.createdBy == request.auth.uid;
```

**Wees zuinig.** Complexe rules zijn lastig te testen. Doe Zod-validatie aan de client / in API routes; gebruik rules vooral voor auth + eigenaarschap.

---

## Eerste admin aanmaken (bootstrap)

Custom claims kunnen alleen via Admin SDK gezet worden. Voor de allereerste admin draai je het bootstrap-script lokaal:

```bash
# 1. Log één keer in via /login zodat je UID bestaat in Firebase Auth
# 2. Kopieer je UID uit Firebase Console → Authentication → Users
# 3. Draai bootstrap-script:
npm run bootstrap-admin -- --uid=YOUR_UID_HERE
```

Het script gebruikt de service-account key in `.env.local` (alleen lokaal nodig). Zie `scripts/bootstrap-admin.ts`.

Daarna kan deze admin via de UI (`/(app)/users`) andere users een rol geven.

---

## Secrets — wat waar bewaren

| Secret                                              | Waar opslaan                                          | Toegang door                       |
| --------------------------------------------------- | ----------------------------------------------------- | ---------------------------------- |
| Firebase client config (`apiKey`, `authDomain`, …)  | `.env.local` (`NEXT_PUBLIC_FIREBASE_*`)               | Browser (geen echte secrets)       |
| Gemini API key                                      | `firebase functions:secrets:set GEMINI_API_KEY`       | Cloud Functions only               |
| Admin service-account JSON                          | Nooit in repo. Lokaal in `.env.local`, in CI als secret | Server-side / bootstrap script   |
| OAuth client secrets                                | Google Cloud Console (Firebase Auth gebruikt ze auto) | —                                  |

`.gitignore` weert `.env.local`, `serviceAccountKey.json` en `.firebase/`.

---

## App Check (optioneel, sterk aanbevolen voor publieke apps)

App Check verifieert dat requests van jouw app komen (niet van een random curl call).

- **Persoonlijke / family-app:** niet nodig — zonder geldige role-claim krijg je `permission-denied`.
- **Klant-app of publiek bereik:** activeer App Check + reCAPTCHA v3. Zie <https://firebase.google.com/docs/app-check>.

---

## Testen van rules

```bash
# Installeer emulators (eenmalig)
firebase init emulators   # kies firestore + storage + auth

# Start emulators
firebase emulators:start --only firestore,auth

# In ander venster: draai rules-tests
npm run test:rules
```

Test-stub staat klaar in `scripts/test-rules.ts` (zie [`dev.md`](dev.md#testen)).

---

## Audit-tips

- **Firestore → Usage** in Firebase Console — let op spikes in reads/writes.
- **Blaze plan:** zet een budgetalert op bijv. €5/maand.
- **UID-compromise:** zet rol op `null` via callable function (`setRole({ uid, role: null })`) → effect binnen 1 uur (claim cache) of forceer met `auth.currentUser.getIdToken(true)` aan client-zijde.
- **Audit-log van rol-wijzigingen** wordt door de `setRole` Cloud Function geschreven naar `audit/role-changes/`. Alleen admins kunnen lezen.
