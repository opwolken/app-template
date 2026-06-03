# AGENTS.md

Deze repository is GitHub Copilot-first ingericht. Gebruik `.github/*` als de canonieke locatie voor gedeelde agent-configuratie. De `.claude/*` map blijft alleen bestaan als compatibiliteitslaag voor Claude Code.

## Leesvolgorde bij niet-triviale taken

1. Lees `project-state.md` voor actuele status, focus en risico's.
2. Lees `decision-log.md` als het werk voortbouwt op een eerdere keuze.
3. Lees dit bestand voor gedeelde agent-werkwijze.
4. Lees `.github/copilot-instructions.md` voor repo-specifieke Copilot-richtlijnen.
5. Lees vervolgens alleen de relevante docs (`docs/design-system.md`, `docs/ux.md`, `docs/dev.md`, `docs/data-model.md`, `docs/security.md`, `docs/cloud-functions.md`, `docs/i18n.md`, `docs/llm.md`).

## Canonieke customization-locaties

- `.github/copilot-instructions.md` — altijd-aan repo-instructies
- `.github/agents/*.agent.md` — custom agents
- `.github/prompts/*.prompt.md` — slash commands / herbruikbare prompts
- `.github/skills/<name>/SKILL.md` — task-specifieke skills
- `.github/hooks/*.json` — workspace hooks

## Agent skills

Deze repo bevat een Copilot-port van geselecteerde skills uit `mattpocock/skills`.

- Skillnamen blijven Engels voor discoverability en slash-command stabiliteit.
- Skillteksten en repo-configuratie zijn Nederlandstalig waar dat kan; jargon blijft Engels.
- Repo-configuratie voor issue workflow en domain docs staat in `docs/agents/`.
- `setup-agent-skills` vervangt de upstream `setup-matt-pocock-skills` en past bij deze Copilot-first repo.

Beschikbaar:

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

Repo-defaults:

- Issue tracker: lokale markdown onder `.scratch/` tot er een echte remote-tracker is. Zie `docs/agents/issue-tracker.md`.
- Triage labels: canonieke defaults. Zie `docs/agents/triage-labels.md`.
- Domain docs: lees eerst `project-state.md`, `decision-log.md`, `AGENTS.md`, `.github/copilot-instructions.md`, daarna `CONTEXT.md` en `docs/adr/` als die bestaan. Zie `docs/agents/domain.md`.

## Compatibiliteit

- Root `CLAUDE.md` blijft bestaan voor Claude Code.
- `.claude/agents`, `.claude/skills`, `.claude/settings.json` en `.claude/hooks` zijn legacy/compatibiliteit en niet de primaire bron voor nieuwe Copilot-customizations.

## Werkwijze

- Houd wijzigingen klein en gericht.
- Werk `project-state.md` bij als prioriteiten, scope of risico's veranderen.
- Werk `decision-log.md` bij als een keuze later uitleg nodig heeft.
- Werk bij agent-workflow wijzigingen eerst `.github/*` bij; werk daarna `CLAUDE.md` alleen bij als de Claude-compatibiliteit mee moet veranderen.
- Gebruik branchprefixen `idea/`, `spike/`, `fix/`, `feature/`.

## Projectregels

- UI-tekst komt uit `lib/i18n/translations.ts`.
- Code comments en variabelen zijn Engels.
- Volg bestaande entity-, hook- en service-patronen.
- Gebruik `europe-west4` als default-regio voor Functions tenzij er een expliciete reden is om af te wijken.
- Test mobile-first op 390px en 414px als je UI aanpast.