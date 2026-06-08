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

## 2026-06-08 — Backport van learnings uit recept-app

- Status: uitgevoerd
- Aangevraagd via: Claude Code (user, na grill-sessie)
- Branch: `feat/backport-recept-learnings`
- Context: `recept-app` (parallelle clone van deze template) is sinds 2026-06-03
  flink doorontwikkeld; deze template stond nog op de initiële commit. Doel: de
  herbruikbare learnings terugbrengen zonder de template recept-specifiek te maken.
- Waarom nu: de template profiteert van wat in recept-app bewezen is — vooral
  latente template-bugs die élke afgeleide app zou erven.
- Besluit (na grill, leidende keuze = **schone neutrale basis + patronen**):
  - **Als code (generiek):** drie data-layer-bugfixes (`base.ts` `create()` schreef
    geen `createdAt`; Firestore-init zonder `ignoreUndefinedProperties`; intolerante
    timestamp-parse), `useStickyState`, vitest + Firestore-emulator test-harness,
    dev auth bypass, Iconify icon-system (`Icon`/`IconPicker`), PWA
    service-worker-registratie + icon-generator, en design-polish: class-based dark
    mode + `ThemeToggle` + no-flash script, `prefers-reduced-motion`-guard,
    `hoverOnlyWhenSupported`, `active:scale` press-feedback, en neutrale primitives
    (`Drawer`, `Chip`, `Stepper`).
  - **Als skills (gebundelde files) + docs:** `new-mcp-server` (volledige OAuth 2.1
    + JSON-RPC MCP-scaffold in CJS, auth/transport verbatim gebundeld) en
    `new-streaming-function` (onRequest + SSE-patroon).
  - **Als docs (patronen):** RAG-productielessen, AI-extractie, image-resolution,
    en Cloud-Function-gotchas.
  - **Bewust NIET overgenomen:** de V14 "Memphis × Etruscan"-look (blijft een
    referentie-thema, niet de default — token-systeem bleef neutraal), en alle
    recept-specifieke code (entities, taxonomieën, varianten, capture, migratie).
- Alternatieven: batteries-included starter mét V14 als default (verworpen — te veel
  opinie in de basis); alles puur als docs zonder code (verworpen — de data-fixes
  zijn echte bugs, geen patroon); MCP als levende referentie-code in de template
  (verworpen — botst met "neutrale basis", vandaar een skill met gebundelde files).
- Meegenomen template-fixes (nodig voor een schone `next build`, nooit eerder
  gedraaid): `base.ts` unused-destructure (eslint-disable), `dates.ts` import-type,
  en `.github` toegevoegd aan `tsconfig.exclude` zodat de gebundelde function-runtime
  skill-files niet in de app-typecheck belanden.
- Impact: `lib/entities/base.ts`, `lib/firebase/client.ts`, `hooks/{useAuth,useStickyState}.ts`,
  `lib/auth/devBypass.ts`, `lib/icons/suggestions.ts`, `components/ui/{Icon,IconPicker,Chip,Stepper,Drawer,ThemeToggle,Button}.tsx`,
  `components/pwa/ServiceWorkerRegistrar.tsx`, `app/{layout,globals.css}`, `tailwind.config.ts`,
  `lib/i18n/translations.ts`, `vitest*.config.ts`, `test/`, `scripts/generate-pwa-icons.mjs`,
  `.github/skills/new-mcp-server/**`, `.github/skills/new-streaming-function/**`, `docs/**`,
  `package.json`, `.env.example`, `tsconfig.json`.
- Vervolg: typecheck/lint/unit-tests groen; `next build` rendert pas met echte
  Firebase-env-vars (ongewijzigd template-gedrag). De `test:rules`-emulatortest is
  een faithful port, nog niet lokaal tegen de emulator gedraaid. Losstaand: het
  pre-existing verwijderen van `.github/skills/**` + `.claude/skills/**` in de
  working tree is bewust ongemoeid gelaten (aparte beslissing).
