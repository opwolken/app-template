---
name: tdd
description: Test-driven development met red-green-refactor loop. Use when user wants to build features or fix bugs using TDD, "red-green-refactor" noemt, integration tests wil, of test-first development vraagt.
---

# Test-Driven Development

## Philosophy

**Core principle**: tests moeten gedrag verifiëren via public interfaces, niet implementatiedetails. Code mag volledig veranderen; tests idealiter niet.

**Good tests** zijn integration-style: ze oefenen echte codepaden uit via publieke interfaces. Ze beschrijven _wat_ het systeem doet, niet _hoe_. Een goede test leest als een specificatie, bijvoorbeeld "user can checkout with valid cart". Zulke tests overleven refactors omdat ze niet om interne structuur geven.

**Bad tests** zijn gekoppeld aan implementatie. Ze mocken interne collaborators, testen private methods of verifiëren via externe achterdeuren in plaats van via de interface. Het alarmsignaal: je refactort intern, gedrag blijft gelijk, maar de test breekt alsnog.

Zie [tests.md](tests.md) voor voorbeelden en [mocking.md](mocking.md) voor mocking-richtlijnen.

## Anti-Pattern: Horizontal Slices

**Schrijf NIET eerst alle tests en daarna alle implementatie.** Dat is horizontal slicing: RED betekent dan "schrijf alle tests" en GREEN "schrijf alle code".

Dat produceert slechte tests:

- Tests die in bulk zijn geschreven beschrijven verbeeld gedrag, niet echt gedrag
- Je test de _shape_ van dingen in plaats van user-facing behavior
- Tests worden ongevoelig voor echte regressies
- Je commit te vroeg aan teststructuur voordat je implementatie begrijpt

**Correcte aanpak**: vertical slices via tracer bullets. Eén test -> één stuk implementatie -> herhalen. Elke test reageert op wat je in de vorige cyclus leerde.

```text
WRONG (horizontal):
  RED:   test1, test2, test3, test4, test5
  GREEN: impl1, impl2, impl3, impl4, impl5

RIGHT (vertical):
  RED->GREEN: test1->impl1
  RED->GREEN: test2->impl2
  RED->GREEN: test3->impl3
  ...
```

## Workflow

### 1. Planning

Gebruik tijdens codebase-exploratie de domain glossary van het project zodat testnamen en interface-vocabulary bij de taal van het project passen. Respecteer ADR's in het gebied dat je aanraakt.

Voor je code schrijft:

- [ ] Bevestig met de gebruiker welke interfacewijzigingen nodig zijn
- [ ] Bevestig welke behaviors prioriteit hebben om te testen
- [ ] Zoek kansen voor [deep modules](deep-modules.md)
- [ ] Ontwerp interfaces voor [testability](interface-design.md)
- [ ] Noteer de behaviors die getest moeten worden, niet de implementatiestappen
- [ ] Vraag goedkeuring op het plan

Vraag expliciet: "Hoe moet de public interface eruitzien? Welke behaviors zijn het belangrijkst om te testen?"

**Je kunt niet alles testen.** Richt testinspanning op kritieke paden en complexe logica.

### 2. Tracer Bullet

Schrijf ÉÉN test die ÉÉN ding over het systeem bevestigt:

```text
RED:   Schrijf test voor het eerste gedrag -> test faalt
GREEN: Schrijf minimale code om te laten slagen -> test slaagt
```

Dit is je tracer bullet: hij bewijst dat het pad end-to-end werkt.

### 3. Incremental Loop

Voor elk overgebleven behavior:

```text
RED:   Schrijf volgende test -> faalt
GREEN: Minimale code om te laten slagen -> slaagt
```

Regels:

- Eén test tegelijk
- Alleen genoeg code voor de huidige test
- Niet vooruitlopen op toekomstige tests
- Tests focussen op observeerbaar gedrag

### 4. Refactor

Als alle tests groen zijn, kijk dan naar [refactor candidates](refactoring.md):

- [ ] Duplicatie extraheren
- [ ] Modules verdiepen door complexiteit achter simpele interfaces te stoppen
- [ ] SOLID toepassen waar dat natuurlijk past
- [ ] Kijken wat nieuwe code onthult over bestaande code
- [ ] Tests na elke refactorstap draaien

**Nooit refactoren terwijl je RED bent.** Eerst terug naar GREEN.

## Checklist Per Cycle

```text
[ ] Test beschrijft gedrag, niet implementatie
[ ] Test gebruikt alleen public interface
[ ] Test zou een interne refactor overleven
[ ] Code is minimaal voor deze test
[ ] Geen speculatieve features toegevoegd
```