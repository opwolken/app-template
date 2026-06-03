# Deployment

Twee deploy-opties: Firebase Hosting of Vercel. Firebase Hosting is beter geïntegreerd (rules + functions + hosting in één `firebase deploy`), Vercel is sneller en heeft betere edge runtime.

---

## Optie A — Firebase Hosting (aanbevolen voor simpele setups)

### Build

```bash
npm run build
```

Next.js draait in `output: 'export'` mode (zie `next.config.mjs`) voor statische export die Firebase Hosting kan serveren.

> Als je SSR/ISR nodig hebt, schakel naar Vercel (Optie B) of gebruik Firebase App Hosting (preview, nog instabiel).

### Deploy

```bash
# Alles tegelijk
firebase deploy

# Of selectief
firebase deploy --only hosting
firebase deploy --only functions
firebase deploy --only firestore:rules,firestore:indexes,storage:rules
```

### Custom domein

1. Firebase console → **Hosting** → **Add custom domain**.
2. Voer je domein in (bijv. `app.mijndomein.nl`).
3. Firebase geeft DNS-records (A/CNAME). Zet die bij je domain-registrar.
4. Wacht 1-24 uur voor SSL-provisionering.

---

## Optie B — Vercel

### Eenmalig

1. Push je repo naar GitHub.
2. Ga naar <https://vercel.com/new> en importeer de repo.
3. Framework preset: **Next.js** (wordt automatisch gedetecteerd).
4. Voeg environment variables toe (uit `.env.local`):
   - `NEXT_PUBLIC_FIREBASE_*` (allemaal)
5. Deploy.

### Verschillen met Firebase Hosting

- **Geen** `output: 'export'` — verwijder die regel uit `next.config.mjs`.
- SSR, ISR, server actions, route handlers werken allemaal.
- Firebase Functions deploy je apart via `firebase deploy --only functions`.
- Firestore rules en indexes deploy je apart: `firebase deploy --only firestore`.

---

## CI/CD — GitHub Actions (optioneel)

Voor automatische deploy op `main` push:

```yaml
# .github/workflows/deploy.yml
name: Deploy to Firebase
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build
        env:
          NEXT_PUBLIC_FIREBASE_API_KEY: ${{ secrets.FIREBASE_API_KEY }}
          NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: ${{ secrets.FIREBASE_AUTH_DOMAIN }}
          NEXT_PUBLIC_FIREBASE_PROJECT_ID: ${{ secrets.FIREBASE_PROJECT_ID }}
          NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: ${{ secrets.FIREBASE_STORAGE_BUCKET }}
          NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: ${{ secrets.FIREBASE_MESSAGING_SENDER_ID }}
          NEXT_PUBLIC_FIREBASE_APP_ID: ${{ secrets.FIREBASE_APP_ID }}
      - uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: ${{ secrets.GITHUB_TOKEN }}
          firebaseServiceAccount: ${{ secrets.FIREBASE_SERVICE_ACCOUNT }}
          projectId: your-project-id
          channelId: live
```

Voor `FIREBASE_SERVICE_ACCOUNT`: Firebase console → Project Settings → Service accounts → Generate new private key. Paste de hele JSON als GitHub secret.

---

## Cache en PWA tijdens snelle iteraties

Met PWA (service worker) kan een deploy soms "hangen" op oude cached versies bij gebruikers.

**Bypass tijdens debug:**

- `https://jouw-app.nl/?nocache=1` — zet service worker uit, wist caches.
- `https://jouw-app.nl/?nocache=0` — zet service worker weer aan.

**Wat zit er al in de template:**

- `public/service-worker.js` gebruikt network-first voor HTML/JS/CSS.
- `firebase.json` stuurt `no-store, no-cache, must-revalidate` headers voor `index.html`, `service-worker.js`, `manifest.json`.
- JS/CSS hash-bundles krijgen `max-age=31536000, immutable` (lange cache is veilig door hash).

---

## Deploy-checklist

Voor je deployt, check:

- [ ] Alle env vars zijn gezet in je deploy-target (Vercel/Firebase/GitHub Actions).
- [ ] `firestore.rules` en `storage.rules` bevatten de juiste UIDs voor de allowlist.
- [ ] `firestore.indexes.json` heeft alle indexes die je lokaal tegenkwam in console-warnings.
- [ ] `functions/src/index.ts` exports zijn actueel.
- [ ] Geen secrets in code (`.env.local`, API keys alleen in Firebase secrets of Vercel env).
- [ ] `npm run build` draait lokaal zonder warnings.
- [ ] `npm run lint` is schoon.
- [ ] `project-state.md` is up-to-date met de laatste wijzigingen.
