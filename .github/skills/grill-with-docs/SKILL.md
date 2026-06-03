---
name: grill-with-docs
description: Grillsessie die een plan toetst tegen het bestaande domain model, terminologie aanscherpt en documentatie (`CONTEXT.md`, ADRs) inline bijwerkt terwijl keuzes uitkristalliseren. Use when user wants to stress-test a plan against project language and documented decisions.
---

<what-to-do>

Interview meedogenloos over elk aspect van dit plan tot er gedeeld begrip is. Loop elke tak van de design tree langs en los afhankelijkheden een voor een op. Geef bij elke vraag ook je aanbevolen antwoord.

Stel de vragen een voor een en wacht per vraag op feedback voordat je doorgaat.

Als een vraag door codebase-exploratie kan worden beantwoord, verken dan de codebase in plaats van de vraag te stellen.

</what-to-do>

<supporting-info>

## Domain awareness

Zoek tijdens codebase-exploratie ook naar bestaande documentatie.

### File structure

De meeste repo's hebben een enkele context:

```text
/
|- CONTEXT.md
|- docs/
|  `- adr/
|     |- 0001-event-sourced-orders.md
|     `- 0002-postgres-for-write-model.md
`- src/
```

Als er een `CONTEXT-MAP.md` op rootniveau staat, heeft de repo meerdere contexten. Die map wijst naar waar elke context leeft:

```text
/
|- CONTEXT-MAP.md
|- docs/
|  `- adr/                          <- systeem-brede besluiten
`- src/
   |- ordering/
   |  |- CONTEXT.md
   |  `- docs/adr/                 <- context-specifieke besluiten
   `- billing/
      |- CONTEXT.md
      `- docs/adr/
```

Maak files lazy aan: alleen als je echt iets hebt om op te schrijven. Bestaat er nog geen `CONTEXT.md`, maak die dan aan zodra de eerste term is opgelost. Bestaat `docs/adr/` nog niet, maak die dan pas aan bij de eerste ADR.

## During the session

### Challenge against the glossary

Als de gebruiker een term gebruikt die botst met bestaande taal in `CONTEXT.md`, benoem dat meteen. Bijvoorbeeld: "De glossary definieert 'cancellation' als X, maar jij lijkt Y te bedoelen. Welke is het?"

### Sharpen fuzzy language

Als de gebruiker vage of overladen termen gebruikt, stel dan een precieze canonieke term voor. Bijvoorbeeld: "Je zegt 'account' - bedoel je de Customer of de User? Dat zijn verschillende concepten."

### Discuss concrete scenarios

Als domeinrelaties besproken worden, stress-test die dan met concrete scenario's. Verzin scenario's die edge cases blootleggen en de gebruiker dwingen precies te zijn over grenzen tussen concepten.

### Cross-reference with code

Als de gebruiker beschrijft hoe iets werkt, check dan of de code dat bevestigt. Vind je een tegenspraak, maak die zichtbaar. Bijvoorbeeld: "De code annuleert complete Orders, maar jij zegt dat partial cancellation mogelijk is. Wat klopt?"

### Update CONTEXT.md inline

Als een term is opgelost, werk `CONTEXT.md` dan meteen bij. Batch dit niet achteraf. Gebruik het format in [CONTEXT-FORMAT.md](./CONTEXT-FORMAT.md).

Koppel `CONTEXT.md` niet aan implementatiedetails. Neem alleen termen op die betekenisvol zijn voor domain experts.

### Offer ADRs sparingly

Bied alleen een ADR aan als alle drie waar zijn:

1. **Hard to reverse** — later van gedachten veranderen kost echt iets
2. **Surprising without context** — een toekomstige lezer vraagt zich af waarom dit zo is gedaan
3. **The result of a real trade-off** — er waren echte alternatieven en er is bewust gekozen

Ontbreekt een van de drie, sla de ADR dan over. Gebruik het format in [ADR-FORMAT.md](./ADR-FORMAT.md).

</supporting-info>