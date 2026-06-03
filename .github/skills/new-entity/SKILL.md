---
name: new-entity
description: Scaffold een nieuwe CRUD entity met schema, service, hooks, pages, navigation, rules en indexes.
---

# Skill — New Entity

Gebruik deze skill wanneer de gebruiker een nieuw beheersbaar content-type wil toevoegen.

## Stappen

1. Verzamel minimaal: entity-naam, velden, taxonomieen en eventuele owner-permissies.
2. Gebruik `posts` als referentie voor structuur en naming.
3. Maak de volledige slice aan:
   - `lib/entities/<name>.ts`
   - `hooks/use<Name>s.ts`
   - `hooks/use<Name>.ts`
   - `app/(app)/<name>s/page.tsx`
   - `app/(app)/<name>s/new/page.tsx`
   - `app/(app)/<name>s/[id]/page.tsx`
4. Werk navigation, i18n, rules en indexes bij wanneer de nieuwe entity dat vereist.
5. Valideer met `npm run typecheck` en `npm run lint`.

## Referenties

- `lib/entities/post.ts`
- `docs/data-model.md`
- `docs/dev.md`