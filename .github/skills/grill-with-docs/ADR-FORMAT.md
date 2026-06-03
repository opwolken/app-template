# ADR Format

ADRs leven in `docs/adr/` en gebruiken oplopende nummering: `0001-slug.md`, `0002-slug.md`, enzovoort.

Maak `docs/adr/` lazy aan — pas wanneer de eerste ADR nodig is.

## Template

```md
# {Korte titel van het besluit}

{1-3 zinnen: wat was de context, wat is besloten, en waarom.}
```

Dat is alles. Een ADR mag uit een alinea bestaan. De waarde zit in vastleggen DAT er een besluit is genomen en WAAROM, niet in het vullen van standaardsecties.

## Optionele secties

Gebruik deze alleen als ze echt waarde toevoegen:

- **Status** frontmatter (`proposed | accepted | deprecated | superseded by ADR-NNNN`)
- **Considered Options** als afgewezen alternatieven later nuttig blijven
- **Consequences** als niet-obvious gevolgen benoemd moeten worden

## Nummering

Scan `docs/adr/` op het hoogste bestaande nummer en verhoog met één.

## Wanneer een ADR aanbieden

Alle drie moeten waar zijn:

1. **Hard to reverse** — later terugdraaien kost echt iets
2. **Surprising without context** — een toekomstige lezer vraagt "waarom in vredesnaam zo?"
3. **The result of a real trade-off** — er waren echte alternatieven en die zijn afgewogen

Is een besluit makkelijk omkeerbaar, niet verrassend of zonder echt alternatief, sla de ADR dan over.

### Wat wel kwalificeert

- **Architectural shape.** Bijvoorbeeld: monorepo-keuze of event-sourced write model
- **Integratiepatronen tussen contexten.** Bijvoorbeeld domain events in plaats van sync HTTP
- **Technologiekeuzes met lock-in.** Database, message bus, auth provider, deployment target
- **Boundary- en scopebesluiten.** Bijvoorbeeld welk context data bezit en wat alleen per ID wordt gerefereerd
- **Bewuste afwijkingen van het voor de hand liggende pad.** Bijvoorbeeld handmatige SQL in plaats van ORM
- **Constraints die niet in de code zichtbaar zijn.** Bijvoorbeeld compliance- of performance-eisen
- **Afgewezen alternatieven die niet-obvious zijn.** Bijvoorbeeld GraphQL bewust afgewezen ten gunste van REST