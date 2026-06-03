<!--
Dank voor je bijdrage! Vul onderstaande secties in.
Verwijder wat niet van toepassing is, maar laat minstens Samenvatting + Type + Impact staan.
-->

## Samenvatting

<!-- 1-3 zinnen: wat verandert er concreet? -->

## Waarom nu

<!-- Aanleiding / context. Verwijs naar issue, decision-log entry of PR als relevant. -->

## Type wijziging

- [ ] `idea/` — losse gedachte of vroege richting
- [ ] `spike/` — experiment of tech verkenning (niet merge-klaar)
- [ ] `fix/` — bugfix
- [ ] `feature/` — functionele toevoeging
- [ ] `refactor/` — geen gedragsverandering, alleen structuur
- [ ] `docs/` — alleen documentatie
- [ ] `chore/` — tooling / config

## Branch-context

<!-- Is dit een experiment, een eerste versie, of een finale implementatie?
Mobiel gestart? Meerdere opeenvolgende PR's verwacht? -->

## Impact

- **UX:** <!-- waar voelt de gebruiker dit? -->
- **Data:** <!-- Firestore schema-wijzigingen? Migratie nodig? -->
- **Security:** <!-- rules-wijzigingen? auth-gedrag? -->
- **Performance:** <!-- bundle size, reads, function cold-starts? -->
- **Kosten:** <!-- extra Firestore reads / Function invocations / Storage? -->

## Testen

<!-- Hoe is dit getest? Mobiel (390/414px) + desktop? Emulator of productie?
Checklist wat je hebt doorlopen. -->

- [ ] Lokaal gedraaid (`npm run dev`)
- [ ] Build slaagt (`npm run build`)
- [ ] Mobile viewport (390px / 414px)
- [ ] Firestore rules getest (indien gewijzigd)
- [ ] Cloud Function lokaal getest (indien gewijzigd)

## Documentatie bijgewerkt

- [ ] `project-state.md` — focus / backlog / risico's
- [ ] `decision-log.md` — nieuwe entry als er een keuze is gemaakt
- [ ] `AGENTS.md` / `.github/copilot-instructions.md` — alleen als agent-werkwijze verandert
- [ ] `docs/<onderwerp>.md` — alleen als het patroon-niveau verandert
- [ ] Niet van toepassing

## Open punten / risico's

<!-- Wat staat er nog open? Welke vragen moet reviewer beantwoorden?
Welke follow-up PR's komen hierna? -->

## Screenshots / opnames

<!-- Voor UI-werk: voor/na screenshot, mobile + desktop indien relevant. -->
