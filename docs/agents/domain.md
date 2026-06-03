# Domain Docs

Zo consumeren de geimporteerde engineering skills de documentatie in deze repo.

## Eerst lezen

Lees bij niet-triviale taken deze bronnen in volgorde, waar beschikbaar:

1. `project-state.md`
2. `decision-log.md`
3. `AGENTS.md`
4. `.github/copilot-instructions.md`
5. `CONTEXT.md` of `CONTEXT-MAP.md`
6. relevante ADR's onder `docs/adr/`
7. relevante onderwerp-docs onder `docs/*.md`

## Layout

Deze repo moet voorlopig als **single-context** worden behandeld.

- Gebruik een rootniveau `CONTEXT.md` zodra een gedeelde domain glossary nodig is.
- Gebruik `docs/adr/` voor losse architectuurbesluiten zodra een besluit later uitleg nodig heeft.
- Als deze bestanden nog niet bestaan, ga stilzwijgend verder. `grill-with-docs` kan ze lazy aanmaken zodra er echt iets vast te leggen is.

## Vocabulary-discipline

Als een glossary bestaat, gebruik dan exact die termen in issues, tests, hypotheses, PRD's en architectuurvoorstellen. Vermijd spontane synoniemen.

Als een term ontbreekt, benoem dat expliciet of gebruik `grill-with-docs` om de term aan te scherpen.

## ADR-discipline

Als een voorstel botst met een bestaand besluit in `decision-log.md` of `docs/adr/`, benoem dat expliciet in plaats van het stilzwijgend te negeren.