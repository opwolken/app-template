---
name: to-issues
description: Breek een plan, spec of PRD op in onafhankelijk oppakbare issues op de geconfigureerde issue tracker via tracer-bullet vertical slices. Use when user wants to convert a plan into issues, implementatietickets wil maken, of werk wil opbreken in issues.
---

# To Issues

Breek een plan op in onafhankelijk oppakbare issues via vertical slices (tracer bullets).

De issue tracker en triage label vocabulary moeten al geconfigureerd zijn. Gebruik `/setup-agent-skills` als die context ontbreekt.

## Process

### 1. Gather context

Werk vanuit wat al in de conversatiecontext zit. Als de gebruiker een issue reference doorgeeft, haal die dan op uit de geconfigureerde issue tracker en lees body en comments volledig.

### 2. Explore the codebase (optional)

Als je de codebase nog niet hebt verkend, doe dat dan om de huidige staat van de code te begrijpen. Issue titles en descriptions moeten de domain glossary-vocabulary van het project gebruiken en relevante ADR's respecteren.

### 3. Draft vertical slices

Breek het plan op in **tracer bullet**-issues. Elke issue is een dunne vertical slice die door ALLE integratielagen heen gaat, niet een horizontale slice van één laag.

Slices kunnen `HITL` of `AFK` zijn. HITL vraagt menselijke interactie, bijvoorbeeld een design review of een architectuurbesluit. AFK kan een agent zelfstandig oppakken. Geef waar mogelijk de voorkeur aan AFK.

<vertical-slice-rules>
- Elke slice levert een smal maar COMPLEET pad door elke laag (schema, API, UI, tests)
- Een afgeronde slice is op zichzelf demoable of verifieerbaar
- Veel dunne slices zijn beter dan een paar dikke
</vertical-slice-rules>

### 4. Quiz the user

Presenteer de breakdown als genummerde lijst. Laat per slice zien:

- **Title** — korte beschrijvende naam
- **Type** — HITL / AFK
- **Blocked by** — welke slices eerst klaar moeten zijn
- **User stories covered** — welke user stories deze slice afdekt, als die bestaan

Vraag vervolgens:

- Voelt de granulariteit goed? (te grof / te fijn)
- Kloppen de afhankelijkheden?
- Moeten slices samengevoegd of verder gesplitst worden?
- Zijn de juiste slices als HITL of AFK gemarkeerd?

Herhaal tot de gebruiker de breakdown goedkeurt.

### 5. Publish the issues to the issue tracker

Publiceer voor elke goedgekeurde slice een nieuw issue naar de geconfigureerde issue tracker. Gebruik hiervoor de template hieronder. Label elk issue met `needs-triage` zodat het de normale triage-flow in gaat.

Publiceer in dependency-volgorde zodat blockers eerst bestaan en later door andere issues gerefereerd kunnen worden.

<issue-template>
## Parent

Een referentie naar het parent issue op de issue tracker, als de bron al een bestaand issue was.

## What to build

Een korte beschrijving van deze vertical slice. Beschrijf end-to-end behavior, niet laag voor laag de implementatie.

## Acceptance criteria

- [ ] Criterion 1
- [ ] Criterion 2
- [ ] Criterion 3

## Blocked by

- Een referentie naar het blocker-issue, als dat bestaat

Of: "None - can start immediately" als er geen blockers zijn.

</issue-template>

Sluit of wijzig een parent issue niet automatisch.