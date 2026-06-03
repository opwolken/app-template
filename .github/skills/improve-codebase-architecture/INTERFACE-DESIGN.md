# Interface Design

Als de gebruiker alternatieve interfaces voor een gekozen deepening candidate wil verkennen, gebruik dan een parallelle subagent-aanpak. Gebaseerd op "Design It Twice": het eerste ontwerp is zelden het beste.

Gebruik de vocabulary uit [LANGUAGE.md](LANGUAGE.md): **module**, **interface**, **seam**, **adapter**, **leverage**.

## Process

### 1. Frame de problem space

Schrijf eerst een user-facing uitleg van de problem space voor de gekozen kandidaat:

- Welke constraints een nieuwe interface moet respecteren
- Welke dependencies nodig zijn en in welke categorie ze vallen, zie [DEEPENING.md](DEEPENING.md)
- Een ruwe illustratieve code sketch om de constraints concreet te maken, niet als voorstel

Laat dit aan de gebruiker zien en ga dan direct door naar Step 2 terwijl de subagents werken.

### 2. Spawn subagents

Start 3 of meer subagents parallel. Elk moet een **radicaal andere** interface voorstellen voor de deepened module.

Geef elke subagent een aparte technische briefing met filepaden, couplingdetails, dependencycategorie uit [DEEPENING.md](DEEPENING.md) en wat achter het seam komt te zitten. Geef elke agent een andere ontwerpconstraint:

- Agent 1: minimaliseer de interface; mik op 1-3 entry points en maximale leverage
- Agent 2: maximaliseer flexibiliteit voor meerdere use cases en extensie
- Agent 3: optimaliseer voor de meest voorkomende caller
- Agent 4: ontwerp rond ports & adapters voor cross-seam dependencies

Neem zowel de vocabulary uit [LANGUAGE.md](LANGUAGE.md) als die uit `CONTEXT.md` op in de briefing.

Elke subagent levert:

1. Interface (types, methods, params, invariants, ordering, error modes)
2. Usage example
3. Wat de implementatie achter het seam verbergt
4. Dependency-strategie en adapters
5. Trade-offs: waar leverage hoog is en waar niet

### 3. Present and compare

Presenteer de ontwerpen sequentieel zodat de gebruiker ze kan opnemen, en vergelijk ze daarna in proza op **depth**, **locality** en **seam placement**.

Geef daarna je eigen aanbeveling. Als een hybride ontwerp beter is, stel dat expliciet voor.