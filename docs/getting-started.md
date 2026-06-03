# Getting Started

Je hebt de template in een nieuwe repo gedropt en Firebase is opgezet ([`firebase-setup.md`](firebase-setup.md)). Nu draaiend krijgen.

---

## Vereisten

- Node.js ≥ 20 (LTS)
- npm ≥ 10 (komt mee met Node.js)
- Python ≥ 3.12 (alleen als je Python Cloud Functions gebruikt)
- Firebase CLI (`npm install -g firebase-tools`)

---

## Install

```bash
# In de repo root
npm install

# Cloud Functions dependencies (Node.js)
cd functions && npm install && cd ..

# Cloud Functions dependencies (Python) — alleen als je Python gebruikt
cd functions/python
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
deactivate
cd ../..
```

---

## Configuratie

1. Kopieer `.env.example` naar `.env.local` en vul je Firebase-config (zie [`firebase-setup.md`](firebase-setup.md) stap 11).
2. Kopieer `.firebaserc.example` naar `.firebaserc` en vul je project ID.
3. Open `firestore.rules` en `storage.rules`, vervang `YOUR_UID_HERE` door jouw UID (zie [`firebase-setup.md`](firebase-setup.md) stap 9).

---

## Dev server

```bash
npm run dev
```

Open <http://localhost:3000>. Je landt op de loginpagina.

Log in met Google. Als je UID in de rules staat, kom je in de protected `/(app)` layout.

---

## Firestore Emulator (optioneel)

Voor lokale development zonder Firestore-writes naar productie:

```bash
firebase emulators:start
```

- Firestore UI: <http://localhost:4000/firestore>
- Functions logs: <http://localhost:4000/logs>

Om Next.js naar de emulator te laten connecten, zet in `.env.local`:

```bash
NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true
```

`lib/firebase/client.ts` detecteert dit flag en configureert automatisch de emulator-poorten.

---

## Eerste entity aanmaken

Twee opties:

### Optie A — gebruik `/new-entity` in GitHub Copilot

```text
/new-entity invoices
```

Copilot scaffoldt:

- `lib/entities/invoice.ts` — schema, converters, service
- `hooks/useInvoices.ts` — realtime hook
- `app/(app)/invoices/page.tsx` — list
- `app/(app)/invoices/new/page.tsx` — create
- `app/(app)/invoices/[id]/page.tsx` — detail/edit

### Optie B — handmatig

Volg de patronen in `lib/entities/post.ts` en `app/(app)/posts/`. Zie [`docs/data-model.md`](data-model.md) voor het entity-pattern.

---

## Deploy

Zie [`docs/deployment.md`](deployment.md).

---

## Veelvoorkomende problemen

### `Firebase: Error (auth/unauthorized-domain)`

Voeg je lokale domein toe aan **Authentication → Settings → Authorized domains** in Firebase console. `localhost` staat er standaard, maar als je via IP test moet je die ook toevoegen.

### `Module not found: Can't resolve 'firebase/...'`

```bash
rm -rf node_modules .next && npm install
```

### Port 3000 bezet

```bash
PORT=3001 npm run dev
```

### Hot reload werkt niet

Check of je niet in `.env.local` per ongeluk `NODE_ENV=production` hebt gezet.
