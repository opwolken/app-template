---
name: improve-codebase-architecture
description: Vind deepening opportunities in een codebase, gevoed door de domain language in `CONTEXT.md` en besluiten in `docs/adr/`. Use when user wants to improve architecture, refactoring opportunities zoekt, tightly-coupled modules wil consolideren, of een codebase testbaarder en AI-navigeerbaarder wil maken.
---

# Improve Codebase Architecture

Maak architecturale frictie zichtbaar en stel **deepening opportunities** voor: refactors die shallow modules omvormen tot deep modules. Doel: betere testability en AI-navigability.

## Glossary

Gebruik deze termen exact in elke suggestie. Consistente taal is het hele punt. Volledige definities staan in [LANGUAGE.md](LANGUAGE.md).

- **Module** — alles met een interface en een implementatie
- **Interface** — alles wat een caller moet weten om de module correct te gebruiken
- **Implementation** — de code binnenin
- **Depth** — leverage op de interface: veel gedrag achter een kleine interface
- **Seam** — de plek waar een interface leeft; waar gedrag kan veranderen zonder ter plekke te editen
- **Adapter** — een concrete implementatie van een interface op een seam
- **Leverage** — wat callers krijgen van depth
- **Locality** — wat maintainers krijgen van depth: change, bugs en kennis op één plek geconcentreerd

Belangrijke principes, zie [LANGUAGE.md](LANGUAGE.md):

- **Deletion test**: stel je voor dat je de module verwijdert. Verdwijnt complexiteit, dan was het een pass-through. Verschijnt die complexiteit bij N callers terug, dan verdiende de module zijn plek.
- **The interface is the test surface.**
- **One adapter = hypothetical seam. Two adapters = real seam.**

Deze skill wordt gevoed door het domain model van het project. Domain language benoemt goede seams; ADR's leggen besluiten vast die je niet lichtzinnig moet heropenen.

## Process

### 1. Explore

Lees eerst de domain glossary van het project en relevante ADR's.

Gebruik daarna de Explore-agent of een vergelijkbare verkenning om de codebase door te lopen. Volg geen rigide checklist; let op plekken waar frictie optreedt:

- Waar moet je tussen veel kleine modules heen en weer springen om één concept te begrijpen?
- Waar zijn modules **shallow** - interface bijna net zo complex als implementatie?
- Waar zijn pure functions alleen voor testability losgetrokken, terwijl echte bugs in de aanroepketen zitten?
- Waar lekken tightly-coupled modules door hun seams heen?
- Welke delen zijn ongetest of alleen moeilijk via hun huidige interface te testen?

Pas de **deletion test** toe op verdachte shallow modules.

### 2. Present candidates

Presenteer een genummerde lijst van deepening opportunities. Per kandidaat:

- **Files** — welke files of modules betrokken zijn
- **Problem** — waarom de huidige architectuur frictie veroorzaakt
- **Solution** — in gewone taal wat er moet veranderen
- **Benefits** — in termen van locality, leverage en testverbetering

**Gebruik `CONTEXT.md`-vocabulary voor het domein en [LANGUAGE.md](LANGUAGE.md)-vocabulary voor architectuur.**

**ADR conflicts**: als een kandidaat botst met een ADR, noem dat alleen als de frictie groot genoeg is om het besluit echt te heropenen.

Stel nog geen nieuwe interfaces voor. Vraag eerst: "Welke van deze wil je verder verkennen?"

### 3. Grilling loop

Zodra de gebruiker een kandidaat kiest, ga je over naar een grillsessie. Loop de design tree langs: constraints, dependencies, de shape van de deepened module, wat er achter het seam verdwijnt en welke tests overeind blijven.

Neveneffecten gebeuren inline terwijl beslissingen uitkristalliseren:

- **Noem je een deepened module naar een concept dat niet in `CONTEXT.md` staat?** Voeg de term toe via [CONTEXT-FORMAT.md](../grill-with-docs/CONTEXT-FORMAT.md). Maak de file lazy aan als die nog niet bestaat.
- **Scherp je een vage term tijdens het gesprek aan?** Werk `CONTEXT.md` meteen bij.
- **Wijst de gebruiker de kandidaat af met een load-bearing reden?** Bied dan eventueel een ADR aan via [ADR-FORMAT.md](../grill-with-docs/ADR-FORMAT.md), maar alleen als een toekomstige reviewer die reden echt nodig zal hebben.
- **Wil je alternatieve interfaces verkennen?** Gebruik [INTERFACE-DESIGN.md](INTERFACE-DESIGN.md).