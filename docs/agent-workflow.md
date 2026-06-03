# Agent Workflow — GitHub Copilot First

Deze repo gebruikt GitHub Copilot als primaire customization-laag. Claude Code blijft ondersteund via compatibiliteitsbestanden onder `.claude`.

---

## Kernidee: gedeeld projectgeheugen

Drie bestanden vormen de "waarheid" over het project:

- **`project-state.md`** — actuele status, focus, backlog, risico's.
- **`decision-log.md`** — waarom keuzes zijn gemaakt.
- **`AGENTS.md`** / **`.github/copilot-instructions.md`** — gedeelde Copilot-werkinstructies.

Elke agent begint niet-triviale taken met het **lezen** van deze bestanden. Elke niet-triviale wijziging werkt ze **bij**.

---

## Leesvolgorde bij een nieuwe taak

1. `project-state.md` — is mijn taak nog relevant? Past hij in de huidige focus?
2. `decision-log.md` — is hier al eerder over nagedacht?
3. `AGENTS.md`.
4. `.github/copilot-instructions.md`.
5. Onderwerp-specifieke docs: `docs/design-system.md`, `docs/ux.md`, `docs/dev.md`, etc.

---

## Schrijfvolgorde na een wijziging

Als de wijziging **niet-triviaal** is:

1. Code wijzigingen committen.
2. `project-state.md` bijwerken als prioriteiten, focus of backlog veranderen.
3. `decision-log.md` bijwerken als er een keuze is gemaakt die later uitleg verdient.
4. Als de agent-werkwijze zelf verandert: `AGENTS.md` en `.github/copilot-instructions.md` bijwerken.
5. PR maken met `.github/pull_request_template.md`.

---

## Branch-conventie

Gebruik geen agent-specifieke branchprefixen. Houd het bij functionele prefixes:

| Prefix | Wanneer |
|--------|---------|
| `idea/` | losse gedachte, vroege richting |
| `spike/` | experiment, tech verkenning |
| `fix/` | bugfix |
| `feature/` | functionele toevoeging |

Naming: `<prefix>/korte-kebab-beschrijving`.

---

## Conflict-preventie

- **Eén agent tegelijk per file.** Als Copilot op een file werkt, laat Claude hem met rust (en andersom).
- **Kleine PR's.** Liever 3 PR's van 10 regels dan 1 van 300.
- **Rebase op main** voor elke PR, niet merge.
- **Bij conflict:** lees `decision-log.md` voor context, los op basis daarvan op.

---

## Wanneer welke agent

| Taak | Aanbevolen |
|------|-----------|
| Nieuwe entity scaffolden | GitHub Copilot (`/new-entity` prompt + `entity-builder` agent) |
| CSS / stijl-tweaks | GitHub Copilot |
| Refactor meerdere files | GitHub Copilot agent mode |
| Boilerplate invullen | GitHub Copilot |
| Design docs schrijven | GitHub Copilot |
| Quick fix vanaf telefoon | Claude Code of GitHub Mobile flows |
| Onbekend bug-hunten | GitHub Copilot met custom agents of Explore |

Geen harde regel — volg je intuïtie. Maar documenteer in `decision-log.md` als een specifieke agent opvallend beter/slechter presteerde.

---

## Mobiele workflow

Vanaf telefoon of een andere lichte client begint elke branch met context:

1. Branch aanmaken met een normaal prefix, bijvoorbeeld `fix/...` of `feature/...`.
2. In `decision-log.md` toevoegen:
   - Aanleiding: waar kwam het verzoek vandaan?
   - Gewenste uitkomst: wat moet er werken?
   - Type: experiment / definitief?
   - Impact: welke bestanden / flows?
3. Werk uitvoeren.
4. Pre-PR: `project-state.md` bijwerken met "nu bezig met..." of vervolgstappen.
5. Draft-PR openen met PR-template ingevuld.

Als de branch nog niet merge-klaar is, maak dat expliciet in de PR-omschrijving:

- Wat al gedaan is.
- Wat nog open staat.
- Welke vragen of risico's er spelen.

---

## Copilot customizations

Primaire locaties:

- `.github/agents/*.agent.md`
- `.github/prompts/*.prompt.md`
- `.github/skills/**/SKILL.md`
- `.github/hooks/*.json`

Beschikbaar:

- `/new-entity <name>` — nieuwe entity scaffolden.
- `/new-taxonomy <name>` — nieuwe taxonomie toevoegen.
- `/new-cloud-function <name> [--python]` — function scaffolden.
- `/firebase-setup-check` — valideer config.
- `/project-status` — samenvatting van state + recente commits.
- `/setup-agent-skills` — issue tracker, triage labels en domain docs voor de geimporteerde engineering skills configureren.
- `/grill-me` — een plan of ontwerp meedogenloos laten uitvragen.
- `/grill-with-docs` — plan grillen en `CONTEXT.md` / ADRs inline aanscherpen.
- `/caveman` — ultra-korte communicatiemodus.
- `/diagnose` — gestructureerde bugdiagnose met feedback loop.
- `/tdd` — red-green-refactor workflow.
- `/zoom-out` — hoger abstractieniveau en modulekaart opvragen.
- `/improve-codebase-architecture` — deepening opportunities en architectuurfrictie zichtbaar maken.
- `/to-prd` — huidige context omzetten naar een PRD.
- `/to-issues` — plan of PRD opbreken in vertical-slice issues.
- `/triage` — issue triage via canonieke rollen.
- `/setup-pre-commit` — Husky en lint-staged workflow opzetten.
- `/write-a-skill` — nieuwe repo-skill opstellen.

Skills en prompts schrijven code, maar **updaten niet automatisch** `project-state.md` / `decision-log.md`. Dat doe jij bewust, want de context van waarom een wijziging is gemaakt weet jij beter dan de skill.

De geimporteerde engineering skills lezen hun repo-configuratie uit `docs/agents/`. Totdat er een echte issue tracker aan de repo hangt, is lokale markdown onder `.scratch/` de default issue workflow.

---

## Hooks (automatisch gedrag)

In `.github/hooks/*.json` staat:

- `SessionStart` hook die `project-state.md` print in context bij start van een session.
- `PreToolUse` hook die destructieve git-acties op `main` of `master` blokkeert.

De `.claude/settings.json` variant blijft alleen bestaan voor Claude-compatibiliteit.

---

## Escalatie

Als een agent vastloopt of onzeker is:

1. Stel een vraag aan de gebruiker.
2. Noteer onzekerheid in de PR-omschrijving.
3. Niet raden en committen zonder vraag stellen.

Tekenen dat je moet stoppen en vragen stellen:

- De taak vraagt om een architecturele keuze die niet in `decision-log.md` staat.
- Een file is > 500 regels en de wijziging raakt ~25% van de logic.
- Een security-gevoelige rule-wijziging.
- Een data-migratie (destructief potentiaal).

---

## Documentatie-hygiëne checklist

Bij elke PR, doorloop:

- [ ] `project-state.md` — focus / backlog / risico's aangepast waar nodig.
- [ ] `decision-log.md` — nieuwe entry als er een keuze is gemaakt.
- [ ] `AGENTS.md` / `.github/copilot-instructions.md` — alleen als agent-werkwijze verandert.
- [ ] `docs/<onderwerp>.md` — alleen als het patroon-niveau verandert (niet voor single-instance features).
- [ ] PR-template volledig ingevuld.
