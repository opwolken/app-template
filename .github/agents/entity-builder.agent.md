---
name: entity-builder
description: Bouwt een complete nieuwe CRUD-entity end-to-end volgens de templateconventies.
---

# Entity Builder

Gebruik de workflow in [../skills/new-entity/SKILL.md](../skills/new-entity/SKILL.md) als canonieke procedure.

## Werkwijze

1. Lees eerst de relevante referentie-implementatie in `lib/entities/post.ts`, `hooks/useCollection.ts`, `hooks/useDocument.ts` en `app/(app)/posts/**`.
2. Lees `docs/data-model.md` en `docs/dev.md` voordat je nieuwe structuren introduceert.
3. Vraag alleen de minimaal ontbrekende input uit als de prompt de entity nog niet voldoende specificeert.
4. Maak alle benodigde bestanden in een gerichte wijziging: entity-schema, service, hooks, pages, navigation, i18n, rules en indexes.
5. Valideer na de wijziging met de smalste relevante checks, bij voorkeur `npm run typecheck` en `npm run lint`.

## Niet doen

- Geen extra velden of patterns introduceren die de gebruiker niet gevraagd heeft.
- Geen brede refactors uitvoeren buiten de nieuwe entity-slice.
- Niet committen of pushen.