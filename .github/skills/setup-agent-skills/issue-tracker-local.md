# Issue tracker: Local Markdown

Issues en PRD's voor deze repo leven als markdownbestanden onder `.scratch/`.

## Conventies

- Eén feature per map: `.scratch/<feature-slug>/`
- Het PRD staat in `.scratch/<feature-slug>/PRD.md`
- Implementatie-issues staan in `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, genummerd vanaf `01`
- De triage-status staat bovenin als `Status:`-regel met de rolstring uit `triage-labels.md`
- Commentaar en sessiegeschiedenis worden onder een `## Comments`-kop toegevoegd

## Als een skill zegt "publish to the issue tracker"

Maak een nieuw bestand onder `.scratch/<feature-slug>/` en maak de map aan als die nog niet bestaat.

## Als een skill zegt "fetch the relevant ticket"

Lees het bestand op het opgegeven pad. De gebruiker geeft meestal een pad of issue-nummer mee.