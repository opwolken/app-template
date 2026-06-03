# Deepening

Hoe je een cluster van shallow modules veilig verdiept gegeven zijn dependencies. Veronderstelt de vocabulary uit [LANGUAGE.md](LANGUAGE.md): **module**, **interface**, **seam**, **adapter**.

## Dependency categories

Classificeer dependencies van een candidate voor deepening. De categorie bepaalt hoe de deepened module over zijn seam getest wordt.

### 1. In-process

Pure computation, in-memory state, geen I/O. Altijd deepen-able: merge modules en test direct via de nieuwe interface. Geen adapter nodig.

### 2. Local-substitutable

Dependencies met lokale test doubles, zoals PGLite of een in-memory filesystem. Te verdiepen als zo'n stand-in bestaat. Test de deepened module met de stand-in in de testsuite. Het seam blijft intern.

### 3. Remote but owned (Ports & Adapters)

Eigen services over een network boundary. Definieer een **port** op het seam. De deep module bezit de logica; transport komt binnen als **adapter**. Tests gebruiken een in-memory adapter. Production gebruikt bijvoorbeeld HTTP, gRPC of queue adapters.

Aanbevolen vorm: "Definieer een port op het seam, implementeer een HTTP-adapter voor production en een in-memory adapter voor tests, zodat de logica in één deep module blijft ondanks de network boundary."

### 4. True external (Mock)

Derdepartijservices zoals Stripe of Twilio. De deepened module accepteert de externe dependency als injected port; tests leveren een mock adapter.

## Seam discipline

- **One adapter means a hypothetical seam. Two adapters means a real one.** Voeg geen port toe als maar één adapter gerechtvaardigd is.
- **Internal seams vs external seams.** Een deep module kan interne seams hebben voor zijn eigen tests naast het externe seam van zijn interface.

## Testing strategy: replace, don't layer

- Oude unit tests op shallow modules worden overbodig zodra tests op de deepened interface bestaan — verwijder ze.
- Schrijf nieuwe tests op de interface van de deepened module.
- Tests moeten observable outcomes via de interface checken, niet interne state.
- Tests horen interne refactors te overleven.