# Decision Log — [Projectnaam]

Leg in dit bestand **belangrijke keuzes en de reden erachter** vast.

Doel:

- minder contextverlies tussen Claude Code, GitHub Copilot en toekomstige sessies;
- zichtbaar maken waarom iets is gebouwd of aangepast;
- vastleggen of iets een experiment, tijdelijke workaround of definitieve richting is.

---

## Wanneer bijwerken

Werk dit bestand bij als:

- een feature bewust anders wordt ingericht dan eerst bedacht;
- een architectuurkeuze wordt gemaakt;
- scope verandert;
- een mobiel/Claude Code verzoek een echte codewijziging of branch oplevert;
- een experiment later belangrijk kan zijn om te begrijpen.

**Niet nodig voor:**

- mini refactors zonder productimpact;
- simpele typo fixes;
- puur mechanische updates.

---

## Beslis-template

Kopieer dit blok voor nieuwe entries:

```md
## YYYY-MM-DD — Korte titel

- Status: voorgesteld | besloten | uitgevoerd | teruggedraaid
- Aangevraagd via: VS Code Copilot | Claude Code mobiel | handmatig | anders
- Branch: branch-naam
- Context: wat speelde er?
- Waarom nu: waarom kwam dit verzoek op dit moment?
- Besluit: wat is gekozen?
- Alternatieven: welke opties zijn overwogen?
- Impact: welke bestanden, flows of domeinen raken dit?
- Vervolg: wat moet nog gebeuren?
```

---

## YYYY-MM-DD — Template opgezet

- Status: uitgevoerd
- Aangevraagd via: handmatig
- Branch: main
- Context: nieuwe repo gestart vanuit Firebase + Next.js template.
- Waarom nu: start van project.
- Besluit: template inhoud overgenomen, `project-state.md` en dit bestand leeggemaakt voor projectcontext, Firebase project aangemaakt volgens `docs/firebase-setup.md`.
- Alternatieven: from-scratch zonder template; andere stack (Vite + React).
- Impact: hele repo.
- Vervolg: eerste entity definiëren in `lib/entities/` + bijbehorende pages in `app/(app)/`.

## 2026-05-03 — Copilot-port van geselecteerde engineering skills

- Status: uitgevoerd
- Aangevraagd via: VS Code Copilot
- Branch: onbekend
- Context: wens om `mattpocock/skills` in deze repo te gebruiken, maar deze repo is Copilot-first en niet Claude Code-first.
- Waarom nu: gedeelde skill-workflow direct in de repo beschikbaar maken zonder Claude-specifieke aannames over te nemen.
- Besluit: een geselecteerde, Copilot-geschikte subset is onder `.github/skills/` geimporteerd. Skillnamen blijven Engels voor discoverability; instructieteksten en repo-configuratie zijn vertaald naar het Nederlands waar dat de precisie niet schaadt. De setupskill is hernoemd naar `setup-agent-skills`. Claude-only, persoonlijke en deprecated upstream skills zijn niet overgenomen.
- Alternatieven: upstream 1-op-1 kopieren inclusief Claude-aannames; alleen naar de externe repo verwijzen zonder lokale port.
- Impact: `.github/skills/`, `docs/agents/`, `.scratch/`, `AGENTS.md`, `.github/copilot-instructions.md`, `docs/agent-workflow.md`.
- Vervolg: zodra de repo een echte remote met issue tracker heeft, `docs/agents/issue-tracker.md` omschakelen van lokale markdown naar GitHub of GitLab. `CONTEXT.md` en `docs/adr/` lazy aanmaken wanneer een skill ze echt nodig heeft.
