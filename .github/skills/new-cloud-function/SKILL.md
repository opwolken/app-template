---
name: new-cloud-function
description: Scaffold een nieuwe Cloud Function in Node.js of Python met het juiste trigger-type en deploy-pad.
---

# Skill — New Cloud Function

Gebruik deze skill voor server-side logic, webhooks, triggers, scheduled jobs of Python-heavy verwerking.

## Stappen

1. Bepaal trigger-type: callable, request, Firestore trigger, Storage trigger, schedule of Python HTTP.
2. Kies de juiste codebase: standaard `functions/nodejs`, Python alleen als libraries of workload dat rechtvaardigen.
3. Gebruik altijd `europe-west4` tenzij er een expliciete reden is om af te wijken.
4. Valideer input met Zod of Pydantic en gebruik secrets via Firebase secrets in plaats van hardcoded waarden.
5. Re-exporteer Node.js functions vanuit `functions/nodejs/src/index.ts`.
6. Geef daarna het juiste `firebase deploy --only ...` commando.

## Referenties

- `functions/nodejs/src/index.ts`
- `functions/nodejs/src/setRole.ts`
- `functions/nodejs/src/onPostWritten.ts`
- `functions/python/main.py`
- `docs/cloud-functions.md`