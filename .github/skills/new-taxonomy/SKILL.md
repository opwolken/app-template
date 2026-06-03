---
name: new-taxonomy
description: Voeg een nieuwe taxonomie toe waar entities naar kunnen verwijzen voor labels, categorieen of filters.
---

# Skill — New Taxonomy

Gebruik deze skill voor user-managed labels of categorieen, niet voor vaste enums.

## Stappen

1. Verzamel: taxonomy-naam, doel-entities, single- of multi-select en eventuele extra velden.
2. Gebruik standaard de bestaande `taxonomies` collection met `type` als discriminator.
3. Werk `lib/entities/taxonomy.ts` bij en voeg zo nodig een gerichte hook of picker-usage toe.
4. Koppel de taxonomy op entities via `<type>Id` of `<type>Ids`.
5. Voeg alleen indexes of docs toe als de query- of modellering dat vereist.

## Referenties

- `lib/entities/taxonomy.ts`
- `hooks/useTaxonomy.ts`
- `components/taxonomy/TaxonomyPicker.tsx`
- `docs/data-model.md`