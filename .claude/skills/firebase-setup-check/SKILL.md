---
name: firebase-setup-check
description: Valideer of Firebase correct is opgezet — config files, env vars, regio's, rules-deploy status, indexes. Gebruik wanneer setup-issues vermoed worden ("waarom werkt het niet", "ik krijg permission-denied", "deployment faalt") of bij eerste run van een nieuw project.
---

# Skill — Firebase Setup Check

Loop een checklist af om te valideren dat de Firebase-setup werkt. Geeft per item ✅ / ⚠️ / ❌ + actie.

## Wanneer gebruiken

- User vraagt expliciet `/firebase-setup-check`.
- User meldt setup-gerelateerd probleem ("permission denied", "function not found", "auth fails").
- Eerste keer dat een nieuwe developer dit project draait.

## Checklist

### 1. Config-bestanden bestaan

```bash
ls -la firebase.json firestore.rules firestore.indexes.json storage.rules .firebaserc 2>/dev/null
```

Ontbreekt iets:
- `firebase.json` → kopieer template uit `docs/firebase-setup.md#firebasejson`.
- `.firebaserc` → run `firebase use --add` en kies project.
- `firestore.rules` / `storage.rules` → kopieer uit `docs/security.md`.

### 2. Env vars

```bash
cat .env.example
ls -la .env.local 2>/dev/null
```

Vereiste vars:
- Client (browser): `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`.
- Server (admin SDK): `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`.

Checken zonder waarden te tonen:

```bash
grep -c "^NEXT_PUBLIC_FIREBASE_" .env.local
# Verwacht: 6
```

### 3. Firebase CLI ingelogd

```bash
firebase projects:list
```

Faalt → `firebase login`.

### 4. Active project komt overeen met `.firebaserc`

```bash
firebase use
```

Vergelijk met `cat .firebaserc`.

### 5. Rules zijn gedeployed

```bash
firebase firestore:rules get | head -20
```

Vergelijk top met `firestore.rules`. Verschil → `firebase deploy --only firestore:rules`.

### 6. Indexes klaar

```bash
firebase firestore:indexes
```

Status moet `READY` zijn voor alle indexes in `firestore.indexes.json`. Status `BUILDING` = wachten. Ontbrekende indexes → `firebase deploy --only firestore:indexes`.

### 7. Functions deployed

```bash
firebase functions:list 2>/dev/null
```

Vergelijk met functions geregistreerd in `functions/nodejs/src/index.ts`. Mismatch → `firebase deploy --only functions`.

### 8. Region klopt

`firebase.json` → `firestore.location` moet `europe-west4` zijn (template default). Functions in code moeten `region: "europe-west4"` hebben.

### 9. Auth providers

Firebase Console → Authentication → Sign-in method. Google moet `Enabled` zijn. Authorized domains moet `localhost` + je deploy-domein bevatten.

### 10. Service-account key voor scripts

Voor `bootstrap-admin.ts` en lokale Admin SDK calls:

```bash
echo "$FIREBASE_PRIVATE_KEY" | head -c 30
# Verwacht: "-----BEGIN PRIVATE KEY-----\n"
```

Mist → Firebase Console → Project settings → Service accounts → Generate new private key. Plaats in `.env.local` (let op: newlines escapen als `\n`).

## Output-format

Geef de user een tabel:

```
| Check                          | Status | Actie                                              |
|--------------------------------|--------|----------------------------------------------------|
| firebase.json bestaat          | ✅      | -                                                  |
| .env.local heeft alle vars     | ⚠️      | Mist NEXT_PUBLIC_FIREBASE_APP_ID                   |
| Firestore rules deployed       | ❌      | Run: firebase deploy --only firestore:rules        |
| Indexes READY                  | ✅      | -                                                  |
```

## Veelvoorkomende problemen

**`Missing or insufficient permissions`** → Rules niet gedeployed, of user heeft geen role-claim. Check rules met `firebase firestore:rules get`. Check claim met `console.log((await user.getIdTokenResult()).claims)`.

**`Could not load the default credentials`** → Admin SDK init mist service-account. Check `.env.local` of run `gcloud auth application-default login` voor lokaal werken.

**`Quota exceeded`** → Spark plan limiet bereikt. Upgrade naar Blaze (pay-as-you-go) en zet budgetalert.

**`The query requires an index`** → Firestore vraagt composite index. URL in error → klik om automatisch toe te voegen, of voeg handmatig toe aan `firestore.indexes.json` en deploy.
