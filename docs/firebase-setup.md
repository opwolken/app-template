# Firebase Setup — klik voor klik

Volg dit eenmalig bij een nieuw project. Duurt zo'n 15 minuten.

> **Voorwaarde:** een Google-account. Voor productie-domeinen ook een betaalprofiel (Blaze plan) omdat Cloud Functions alleen op Blaze werken.

---

## 1. Firebase project aanmaken

1. Ga naar <https://console.firebase.google.com/>.
2. Klik op **Add project** (of **Project toevoegen**).
3. Vul een projectnaam in, bijv. `mijn-app`. Firebase voegt een suffix toe voor uniekheid (`mijn-app-abc12`).
4. Google Analytics: **uitzetten** tenzij je het echt gebruikt — anders extra complexiteit zonder waarde.
5. Klik op **Create project**. Wacht 30 seconden.

## 2. Web-app registreren

1. In het projectoverzicht klik op het `</>` icoon ("Add an app — Web").
2. App nickname: `web` (kort, Firebase gebruikt het alleen intern).
3. **NIET** aanvinken: "Also set up Firebase Hosting" — we doen dat later via CLI.
4. Klik op **Register app**.
5. Je krijgt een `firebaseConfig` object te zien. Kopieer deze waarden — je plakt ze straks in `.env.local`.

```js
// Voorbeeld (jouw waarden zijn anders)
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "mijn-app-abc12.firebaseapp.com",
  projectId: "mijn-app-abc12",
  storageBucket: "mijn-app-abc12.firebasestorage.app",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

6. Klik op **Continue to console**.

## 3. Upgrade naar Blaze plan (pay-as-you-go)

> Zonder dit kan je geen Cloud Functions deployen.

1. Links in de sidebar: klik op **Upgrade** (onderaan, bij je plan).
2. Kies **Blaze — Pay as you go**.
3. Koppel een betaalaccount. Firebase heeft een gulle gratis quota, dus voor kleine persoonlijke apps betaal je vaak €0.
4. Optioneel: stel een budgetalert in op bijv. €5/maand zodat je geen verrassingen hebt.

## 4. Authentication — Google sign-in activeren

1. In de sidebar: **Build → Authentication**.
2. Klik op **Get started**.
3. Tabblad **Sign-in method** → **Google** → **Enable**.
4. Stel een "Project public-facing name" in (wordt getoond bij de Google sign-in popup).
5. Stel een "Project support email" in (jouw eigen adres).
6. **Save**.

## 5. Firestore database aanmaken

1. Sidebar: **Build → Firestore Database**.
2. Klik op **Create database**.
3. Location: kies **europe-west4** (Eemshaven, NL) of **europe-west1** (België). Belangrijk: **kan later niet veranderen**.
4. Start in **production mode** — we overschrijven de rules in stap 9.
5. Klik op **Create**.

## 6. Cloud Storage aanmaken

1. Sidebar: **Build → Storage**.
2. Klik op **Get started**.
3. Location: **zelfde** region als Firestore.
4. Production mode.
5. Klik op **Done**.

## 7. Hosting activeren (optioneel, voor deploy)

> Alleen als je op Firebase Hosting gaat deployen. Voor Vercel deploy kan je dit overslaan.

1. Sidebar: **Build → Hosting**.
2. Klik op **Get started**.
3. De CLI-instructies kan je negeren — `firebase init hosting` doet dit in stap 10.

## 8. Cloud Functions region enabling

Cloud Functions moet je eerst handmatig activeren per region.

1. Sidebar: **Build → Functions**.
2. Klik op **Get started** → **Continue** → **Finish**.
3. Bij eerste deploy kiest de CLI automatisch de region; wij gebruiken `europe-west1` (zie `functions/src/index.ts`).

## 9. Je UID achterhalen voor de allowlist

Voor de security rules heb je je eigen UID nodig.

1. Open de app lokaal (zie [`getting-started.md`](getting-started.md)).
2. Log in via Google op `/login`.
3. Ga naar de Firebase console → **Authentication → Users**. Kopieer je **User UID**.
4. Open `firestore.rules` en `storage.rules` in je project en vervang de placeholders door jouw UID.

## 10. Firebase CLI installeren en koppelen

```bash
npm install -g firebase-tools
firebase login
```

In je projectfolder:

```bash
# Kopieer .firebaserc.example → .firebaserc en vul je project ID in
cp .firebaserc.example .firebaserc
# Open .firebaserc en vervang "your-project-id" met je echte project ID
```

Test de koppeling:

```bash
firebase projects:list
firebase use --add  # selecteer je project, geef alias "default"
```

## 11. Environment variables

```bash
cp .env.example .env.local
```

Open `.env.local` en plak de waarden uit stap 2:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=mijn-app-abc12.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=mijn-app-abc12
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=mijn-app-abc12.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
```

## 12. Gemini API key (optioneel, alleen voor LLM-functies)

1. Ga naar <https://aistudio.google.com/apikey>.
2. **Create API key** → kies hetzelfde Firebase project.
3. Kopieer de key.
4. Sla hem op als een Firebase Functions secret (niet in `.env.local`, dat is voor de browser):

```bash
firebase functions:secrets:set GEMINI_API_KEY
# Plak de key als prompt verschijnt.
```

Cloud Functions lezen hem via `defineSecret("GEMINI_API_KEY")` — zie [`docs/llm.md`](llm.md).

## 13. Eerste deploy

```bash
# Rules en indexes (snel)
firebase deploy --only firestore:rules,storage:rules,firestore:indexes

# Functions (duurt 2-5 min eerste keer — inclusief cold start + npm install)
firebase deploy --only functions

# Hosting (alleen als je Firebase Hosting gebruikt)
npm run build
firebase deploy --only hosting
```

---

## Troubleshooting

### "Permission denied" bij Firestore-requests

- Check of je UID in `firestore.rules` staat en dat de rules zijn gedeployed (`firebase deploy --only firestore:rules`).
- Check of je bent ingelogd via Google (sign-in popup succesvol doorlopen).

### "CORS error" bij Cloud Function aanroep

- Je gebruikt een **HTTPS callable** function (`httpsCallable`), niet een raw `fetch`. Callable wrappers handelen CORS automatisch af.
- Check dat `region` in de function overeenkomt met `getFunctions(app, 'europe-west1')` in de client.

### "Functions deploy failed — billing account"

- Je zit nog op het Spark plan. Upgrade naar Blaze (stap 3).

### "App Check failed" (alleen als je App Check aangezet hebt)

- App Check staat standaard **uit** in deze template. Zet alleen aan als je al in productie draait en bot-traffic ziet.

---

## Wat krijg je nu gratis binnen Firebase

Op Blaze (maar onder gratis quota):

- **Firestore:** 50k reads/dag, 20k writes/dag, 1 GiB opslag.
- **Storage:** 5 GB opslag, 1 GB/dag download.
- **Cloud Functions:** 2M invocations/maand, 400k GB-seconds compute.
- **Hosting:** 10 GB opslag, 360 MB/dag download.
- **Auth:** 50k MAU.

Voor persoonlijke apps zit je hier ver onder — realistisch <€1/maand.
