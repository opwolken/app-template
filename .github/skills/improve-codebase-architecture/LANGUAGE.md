# Language

Gedeelde vocabulary voor elke suggestie die deze skill maakt. Gebruik deze termen exact.

## Terms

**Module**
Alles met een interface en een implementatie. Geldt even goed voor een function, class, package of slice.
_Avoid_: unit, component, service.

**Interface**
Alles wat een caller moet weten om een module correct te gebruiken. Dat omvat type signature, invariants, ordering constraints, error modes, vereiste configuratie en performancekarakteristieken.
_Avoid_: API, signature.

**Implementation**
Wat er binnenin een module zit.

**Depth**
Leverage op de interface: hoeveel gedrag een caller per eenheid interface krijgt. Een module is **deep** als veel gedrag achter een kleine interface zit. **Shallow** als de interface bijna net zo complex is als de implementatie.

**Seam**
Een plek waar gedrag kan veranderen zonder daar ter plekke te editen. De locatie waar de interface van een module leeft.
_Avoid_: boundary.

**Adapter**
Een concreet ding dat een interface op een seam invult.

**Leverage**
Wat callers van depth krijgen. Meer capability per eenheid interface.

**Locality**
Wat maintainers van depth krijgen. Change, bugs en kennis concentreren op één plek.

## Principles

- **Depth is een eigenschap van de interface, niet van de implementatie.**
- **The deletion test.** Als complexiteit na verwijderen overal terugkomt, verdiende de module zijn plek.
- **The interface is the test surface.**
- **One adapter means a hypothetical seam. Two adapters means a real one.**

## Relationships

- Een **Module** heeft precies één **Interface** richting callers en tests.
- **Depth** is een eigenschap van een **Module**, gemeten tegen zijn **Interface**.
- Een **Seam** is de plek waar een **Module**-interface leeft.
- Een **Adapter** zit op een **Seam** en voldoet aan de **Interface**.
- **Depth** levert **Leverage** voor callers en **Locality** voor maintainers.

## Rejected framings

- **Depth als verhouding tussen implementatieregels en interfaceregels**: beloont padding.
- **"Interface" als alleen het TypeScript `interface` keyword of public methods**: te smal.
- **"Boundary"**: te overladen. Zeg liever **seam** of **interface**.