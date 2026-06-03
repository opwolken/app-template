# CONTEXT.md Format

## Structuur

```md
# {Context Name}

{Een of twee zinnen over wat deze context is en waarom hij bestaat.}

## Language

**Order**:
{Een beknopte beschrijving van de term}
_Avoid_: Purchase, transaction

**Invoice**:
Een verzoek om betaling dat na levering naar een klant wordt gestuurd.
_Avoid_: Bill, payment request

**Customer**:
Een persoon of organisatie die orders plaatst.
_Avoid_: Client, buyer, account

## Relationships

- Een **Order** produceert een of meer **Invoices**
- Een **Invoice** hoort bij precies een **Customer**

## Example dialogue

> **Dev:** "Als een **Customer** een **Order** plaatst, maken we de **Invoice** dan meteen aan?"
> **Domain expert:** "Nee - een **Invoice** ontstaat pas zodra een **Fulfillment** is bevestigd."

## Flagged ambiguities

- "account" werd gebruikt voor zowel **Customer** als **User** — opgelost: dit zijn verschillende concepten.
```

## Rules

- **Wees opinionated.** Als er meerdere woorden voor hetzelfde concept zijn, kies dan het beste woord en zet de andere bij `_Avoid_`.
- **Markeer conflicten expliciet.** Als een term dubbelzinnig wordt gebruikt, zet dat in `Flagged ambiguities` met een duidelijke oplossing.
- **Houd definities strak.** Maximaal een zin. Definieer wat iets IS, niet wat het doet.
- **Laat relaties zien.** Gebruik vette termnamen en noem cardinaliteit als die duidelijk is.
- **Neem alleen contextspecifieke termen op.** Algemene programmeerconcepten horen hier niet in, ook niet als ze veel voorkomen.
- **Groeperen mag onder subkoppen** als er natuurlijke clusters ontstaan.
- **Schrijf een example dialogue.** Een kort gesprek tussen developer en domain expert dat laat zien hoe de termen natuurlijk samenhangen.

## Single vs multi-context repos

**Single context:** Een `CONTEXT.md` op repo-root.

**Multiple contexts:** Een `CONTEXT-MAP.md` op repo-root dat de contexten opsomt, waar ze leven en hoe ze samenhangen:

```md
# Context Map

## Contexts

- [Ordering](./src/ordering/CONTEXT.md) — ontvangt en volgt klantorders
- [Billing](./src/billing/CONTEXT.md) — maakt invoices en verwerkt betalingen
- [Fulfillment](./src/fulfillment/CONTEXT.md) — beheert picking en verzending

## Relationships

- **Ordering -> Fulfillment**: Ordering emit `OrderPlaced` events; Fulfillment consumeert die om picking te starten
- **Fulfillment -> Billing**: Fulfillment emit `ShipmentDispatched` events; Billing consumeert die om invoices te maken
- **Ordering <-> Billing**: Gedeelde types voor `CustomerId` en `Money`
```

De skill leidt de structuur zo af:

- Bestaat `CONTEXT-MAP.md`, lees die om contexten te vinden
- Bestaat alleen een root `CONTEXT.md`, dan is het single-context
- Bestaat geen van beide, maak lazy een root `CONTEXT.md` zodra de eerste term is opgelost

Bij meerdere contexten moet de skill afleiden welke context voor het huidige onderwerp relevant is. Is dat onduidelijk, vraag het.