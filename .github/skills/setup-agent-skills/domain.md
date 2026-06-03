# Domain Docs

Zo moeten de geimporteerde engineering skills de documentatie van deze repo consumeren tijdens codebase-exploratie.

## Leesvolgorde voor verkennen

Lees waar beschikbaar, in deze volgorde:

- `project-state.md`
- `decision-log.md`
- `AGENTS.md`
- `.github/copilot-instructions.md`
- `CONTEXT.md` op repo-root, of `CONTEXT-MAP.md` als die bestaat
- relevante ADR's onder `docs/adr/` of contextspecifieke `src/*/docs/adr/`
- relevante onderwerp-docs onder `docs/*.md`

Als `CONTEXT.md` of `docs/adr/` nog niet bestaan, ga stilzwijgend verder. Meld hun afwezigheid niet als probleem. Producer-skills zoals `grill-with-docs` maken deze bestanden lazy aan zodra termen of architectuurbesluiten echt uitgekristalliseerd zijn.

## Layout

Single-context repo (default):

```text
/
|- CONTEXT.md
|- docs/adr/
`- src/
```

Multi-context repo:

```text
/
|- CONTEXT-MAP.md
|- docs/adr/
`- src/
   `- <context>/
      |- CONTEXT.md
      `- docs/adr/
```

## Gebruik de glossary-vocabulary

Als `CONTEXT.md` termen definieert, gebruik die termen dan consequent in hypotheses, issuetitels, tests, refactorvoorstellen en agent briefs. Wijk niet uit naar synoniemen die de glossary juist probeert te vermijden.

Als een benodigde term nog ontbreekt, behandel dat als een signaal voor `grill-with-docs` in plaats van meteen nieuwe jargonwoorden te verzinnen.

## ADR-conflicten markeren

Als een voorstel botst met een bestaande ADR, benoem dat expliciet in plaats van het stilzwijgend te overrulen:

> _Botst met ADR-0007, maar is het heropenen waard omdat..._