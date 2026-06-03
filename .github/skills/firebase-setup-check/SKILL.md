---
name: firebase-setup-check
description: Valideer of Firebase correct is opgezet door config, env vars, rules, indexes en functions systematisch te controleren.
---

# Skill — Firebase Setup Check

Gebruik deze skill bij setup-problemen, permission errors of de eerste run van een nieuw project.

## Checklist

1. Controleer aanwezigheid van `firebase.json`, `firestore.rules`, `firestore.indexes.json`, `storage.rules` en `.firebaserc`.
2. Controleer of `.env.local` alle vereiste Firebase client- en servervariabelen bevat zonder secrets volledig uit te printen.
3. Controleer actieve Firebase login en het geselecteerde project.
4. Vergelijk gedeployde rules en indexes met de repo-versies.
5. Vergelijk gedeployde functions met exports in `functions/nodejs/src/index.ts` en `functions/python/main.py`.
6. Rapporteer de uitkomst in een tabel met status en concrete actie.

## Referenties

- `docs/firebase-setup.md`
- `docs/security.md`
- `firebase.json`
- `firestore.rules`
- `firestore.indexes.json`