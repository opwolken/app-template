# Issue tracker: Lokale markdown

De geimporteerde engineering skills gebruiken in deze repo standaard lokale markdownbestanden onder `.scratch/` als issue tracker.

Reden: in de huidige workspace is geen bruikbare GitHub- of GitLab-remote beschikbaar, dus een lokale workflow is het veiligste defaultpad.

## Conventies

- Eén feature of initiatief per map: `.scratch/<feature-slug>/`
- Het PRD staat in `.scratch/<feature-slug>/PRD.md`
- Implementatie-issues staan in `.scratch/<feature-slug>/issues/<NN>-<slug>.md`
- De triage-status wordt bovenin vastgelegd als `Status:`-regel
- Commentaar en triage-notities worden onder `## Comments` toegevoegd

## Als een skill zegt "publish to the issue tracker"

Maak een nieuw markdownbestand aan binnen de juiste `.scratch/<feature-slug>/`-map.

## Als een skill zegt "fetch the relevant ticket"

Lees het relevante markdownbestand op basis van het pad of issue-nummer dat de gebruiker geeft.

## Later overschakelen naar GitHub of GitLab

Zodra deze repo aan een echte remote met issue tracker hangt, werk je dit bestand bij of draai je `/setup-agent-skills` opnieuw.