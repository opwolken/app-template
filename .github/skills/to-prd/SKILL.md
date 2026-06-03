---
name: to-prd
description: Zet de huidige conversatiecontext om naar een PRD en publiceer die naar de geconfigureerde issue tracker. Use when user wants to create a PRD from the current context.
---

Deze skill gebruikt de huidige conversatiecontext en codebase-kennis om een PRD te produceren. **Interview de gebruiker niet opnieuw**; synthetiseer wat al bekend is.

De issue tracker en triage label vocabulary moeten al geconfigureerd zijn. Gebruik `/setup-agent-skills` als die context ontbreekt.

## Process

1. Verken de repo als dat nog niet is gebeurd om de huidige staat van de codebase te begrijpen. Gebruik de domain glossary-vocabulary van het project in het hele PRD en respecteer ADR's in het gebied dat je aanraakt.

2. Schets de belangrijkste modules die gebouwd of aangepast moeten worden om de implementatie rond te krijgen. Zoek actief naar kansen om deep modules te ontwerpen die in isolatie testbaar zijn.

Een deep module encapsuleert veel functionaliteit achter een simpele, testbare interface die zelden verandert.

Check met de gebruiker of deze modules overeenkomen met hun verwachting. Vraag ook welke modules zij getest willen zien.

3. Schrijf het PRD met de template hieronder en publiceer het daarna naar de geconfigureerde issue tracker. Label het met `needs-triage` zodat het de normale triage-flow in gaat.

<prd-template>

## Problem Statement

Het probleem dat de gebruiker ervaart, vanuit het perspectief van de gebruiker.

## Solution

De oplossing voor het probleem, vanuit het perspectief van de gebruiker.

## User Stories

Een LANGE, genummerde lijst met user stories. Gebruik steeds dit format:

1. As an <actor>, I want a <feature>, so that <benefit>

<user-story-example>
1. As a mobile bank customer, I want to see balance on my accounts, so that I can make better informed decisions about my spending
</user-story-example>

Deze lijst hoort extreem volledig te zijn en alle relevante aspecten van de feature af te dekken.

## Implementation Decisions

Een lijst met implementatiebesluiten, bijvoorbeeld:

- Modules die gebouwd of aangepast worden
- Interfaces die veranderen
- Technische verduidelijkingen van de developer
- Architectuurbesluiten
- Schemawijzigingen
- API-contracts
- Specifieke interacties

Neem geen specifieke file paths of code snippets op. Die verouderen snel.

## Testing Decisions

Een lijst met testbesluiten. Neem hierin op:

- Wat een goede test is: extern gedrag testen, niet implementatiedetails
- Welke modules getest worden
- Prior art voor de tests in de codebase

## Out of Scope

Welke zaken nadrukkelijk buiten scope van dit PRD vallen.

## Further Notes

Eventuele aanvullende notities.

</prd-template>