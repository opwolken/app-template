# Imported Skills

Deze map bevat een Copilot-first port van geselecteerde skills uit `mattpocock/skills`.

Uitgangspunten voor deze repo:

- Skillnamen blijven in het Engels voor slash-command discoverability en om zo dicht mogelijk bij upstream te blijven.
- De instructieteksten zijn waar zinvol naar het Nederlands omgezet.
- Technisch jargon blijft Engels wanneer dat preciezer is dan een Nederlandse vertaling.
- Claude-specifieke delen zijn niet overgenomen; Copilot-canonical customizations blijven onder `.github/`.
- De upstream setupskill is aangepast naar `setup-agent-skills` zodat hij past bij deze repo en niet aan een specifieke auteur of toolnaam hangt.

Gebruik `docs/agents/` als repo-configuratie voor issue tracking, triage labels en domain docs.

Geimporteerde skills in deze repo:

- `/setup-agent-skills`
- `/grill-me`
- `/grill-with-docs`
- `/caveman`
- `/diagnose`
- `/tdd`
- `/zoom-out`
- `/improve-codebase-architecture`
- `/to-prd`
- `/to-issues`
- `/triage`
- `/setup-pre-commit`
- `/write-a-skill`

Niet meegenomen:

- Claude-only skills zoals `git-guardrails-claude-code`
- repo-specifieke of persoonlijke skills zoals `scaffold-exercises`, `migrate-to-shoehorn`, `edit-article` en `obsidian-vault`
- deprecated skills uit de upstream repo

Upstream bron: `mattpocock/skills` (MIT).