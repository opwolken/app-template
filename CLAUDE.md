# CLAUDE.md

Deze repository gebruikt een Firebase + Next.js template. Dit bestand is de **Claude Code compatibiliteitshandleiding**. De gedeelde, Copilot-first werkwijze staat in `AGENTS.md` en `.github/*`.

---

## Leesvolgorde bij elke niet-triviale taak

1. Lees `project-state.md` — actuele status en prioriteiten.
2. Lees `decision-log.md` als het verzoek voortbouwt op een eerdere keuze.
3. Lees `AGENTS.md` voor de gedeelde agent-werkwijze.
4. Lees `.github/copilot-instructions.md` voor de projectcontext en vaste regels.
5. Lees, afhankelijk van het werk, gericht één of meer van:
   - `docs/design-system.md` — bij UI werk
   - `docs/ux.md` — bij interactie, formulieren, states, modals, flows
   - `docs/dev.md` — bij hooks, Firebase, Cloud Functions, performance
   - `docs/data-model.md` — bij Firestore-schema's, nieuwe entities, taxonomieën
   - `docs/security.md` — bij rules of auth-gevoelige wijzigingen
   - `docs/llm.md` — bij Gemini-aanroepen of prompt-wijzigingen
   - `docs/cloud-functions.md` — bij Node.js of Python functions
   - `docs/i18n.md` — bij UI-teksten

---

## Belangrijkste projectregels

- **UI-tekst komt uit `lib/i18n/translations.ts`** (NL primair, EN fallback). Geen hardcoded strings in componenten.
- **Code comments en variabelen zijn Engels.**
- **Gebruik bestaande patronen** (hooks, services, entity-structure). Als je iets nieuws maakt, volg de conventies in `docs/dev.md`.
- **Houd wijzigingen klein en gericht** tenzij een grotere refactor expliciet nodig is.
- **Werk geen willekeurige richtingen uit** zonder eerst de impact op het grotere geheel te benoemen.
- **Bij deploy/caching issues:** productie-URL met `?nocache=1` (service worker uit), `?nocache=0` (weer aan).

---

## Leidende documenten

In deze volgorde bij tegenspraak:

1. `project-state.md` — actuele status, prioriteiten, backlog, risico's
2. `decision-log.md` — waarom keuzes zijn gemaakt
3. `AGENTS.md` — gedeelde agent-werkwijze
4. `.github/copilot-instructions.md` — vaste projectinstructies
5. `docs/*.md` — patronen per onderwerp

---

## Mobiele / telefoon workflow

Als een wijziging vanaf telefoon wordt gestart:

- Gebruik een duidelijke branchnaam:
  - `idea/...` — losse gedachte of vroege richting
  - `spike/...` — experiment of technische verkenning
  - `fix/...` — bugfix of herstelwerk
  - `feature/...` — echte functionele toevoeging
- Leg in `decision-log.md` vast:
  - waarom dit verzoek nu ontstond;
  - of het een experiment is of een definitieve wijziging;
  - welke impact verwacht wordt.
- Werk `project-state.md` bij als de wijziging iets verandert aan prioriteiten, scope of vervolgstappen.
- Gebruik bij mergebare wijzigingen de PR-template uit `.github/pull_request_template.md`.

Als een branch nog niet merge-klaar is, noteer dan expliciet:

- wat al gedaan is;
- wat nog openstaat;
- welke risico's of vragen er nog zijn.

---

## Claude-compatibiliteit

De canonieke Copilot-customizations staan in `.github/agents`, `.github/prompts`, `.github/skills` en `.github/hooks`.

De `.claude/*` bestanden blijven alleen bestaan zodat dezelfde repo ook in Claude Code bruikbaar blijft.

## Bruikbare slash commands

| Command | Doel |
|---------|------|
| `/new-entity` | Scaffold een nieuwe entity (schema, service, hooks, list/detail/form pages). |
| `/new-taxonomy` | Voeg een nieuwe taxonomie toe (tags, categorieën, custom). |
| `/new-cloud-function` | Scaffold een Node.js of Python Cloud Function met callable pattern. |
| `/firebase-setup-check` | Valideer `firebase.json`, rules, indexes, env vars. |
| `/project-status` | Samenvatting van `project-state.md` + recente commits. |

Zie primair `.github/skills/**/SKILL.md`. De `.claude/skills/**/SKILL.md` varianten zijn compatibiliteitskopieen.

---

## Wanneer documentatie bijwerken

**Werk `project-state.md` bij** als:

- een feature wordt toegevoegd;
- prioriteiten veranderen;
- backlog of focus verschuift;
- een belangrijk risico zichtbaar wordt.

**Werk `decision-log.md` bij** als:

- een keuze uitleg nodig heeft;
- een trade-off is gemaakt;
- een experiment belangrijk genoeg is om later te begrijpen;
- een branch vanaf telefoon een inhoudelijke reden of context heeft.

**Werk `AGENTS.md` en `.github/copilot-instructions.md` bij** als:

- de structurele agent-werkwijze verandert;
- nieuwe leidende projectdocumenten worden toegevoegd;
- er nieuwe vaste regels komen voor documenteren of branch-discipline.

Werk `CLAUDE.md` alleen mee bij als Claude Code-compatibiliteit ook aangepast moet worden.

---

## Commit-discipline

- Eén werkende stap = één commit. Niet wachten tot een hele feature klaar is.
- Commit-prefixen: `feat:`, `fix:`, `refactor:`, `docs:`, `style:`, `chore:`.
- Beschrijf "waarom" in de body als het niet uit de titel duidelijk is.
- **Niet** committen: `.env.local`, secrets, build output, `node_modules/`, `.firebase/`.
