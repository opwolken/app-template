# Out-of-Scope Knowledge Base

De `.out-of-scope/`-map bewaart duurzame records van afgewezen feature requests.

Doel:

1. **Institutional memory** — vastleggen waarom een feature is afgewezen
2. **Deduplication** — nieuwe, vergelijkbare verzoeken sneller herkennen

## Directory structure

```text
.out-of-scope/
|- dark-mode.md
|- plugin-system.md
`- graphql-api.md
```

Eén bestand per **concept**, niet per issue.

## File format

Schrijf deze files in een leesbare, losse stijl. Meer als kort design document dan als database-entry.

```markdown
# Dark Mode

This project does not support dark mode or user-facing theming.

## Why this is out of scope

The rendering pipeline assumes a single color palette defined in
`ThemeConfig`. Supporting multiple themes would require:

- A theme context provider wrapping the entire component tree
- Per-component theme-aware style resolution
- A persistence layer for user theme preferences

This is a significant architectural change that doesn't align with the
project's focus on content authoring. Theming is a concern for downstream
consumers who embed or redistribute the output.

```ts
// The current ThemeConfig interface is not designed for runtime switching:
interface ThemeConfig {
  colors: ColorPalette; // single palette, resolved at build time
  fonts: FontStack;
}
```

## Prior requests

- #42 — "Add dark mode support"
- #87 — "Night theme for accessibility"
- #134 — "Dark theme option"
```

### Naming the file

Gebruik een korte, beschrijvende kebab-case naam voor het concept, zodat iemand die de map bekijkt meteen herkent wat afgewezen is.

### Writing the reason

De reden moet inhoudelijk zijn, niet alleen "we willen dit niet". Goede redenen verwijzen naar:

- Project scope of filosofie
- Technische constraints
- Strategische besluiten

Vermijd tijdelijke redenen zoals "we hebben nu geen tijd". Dat is uitstel, geen echte afwijzing.

## When to check `.out-of-scope/`

Lees tijdens triage alle files in `.out-of-scope/`. Kijk bij een nieuw issue of het conceptueel overeenkomt met een bestaande afwijzing.

De maintainer kan dan:

- **Confirm** — issue toevoegen aan bestaande file en sluiten
- **Reconsider** — file verwijderen of aanpassen en issue normaal behandelen
- **Disagree** — issue toch als los verzoek behandelen

## When to write to `.out-of-scope/`

Alleen wanneer een **enhancement** als `wontfix` wordt afgewezen. Flow:

1. Maintainer besluit dat het verzoek out of scope is
2. Check of een passend `.out-of-scope/`-bestand al bestaat
3. Bestaat het: voeg het nieuwe issue toe aan `Prior requests`
4. Bestaat het niet: maak een nieuwe file met concept, beslissing, reden en eerste verzoek
5. Plaats een comment op het issue met uitleg en verwijzing
6. Sluit het issue met `wontfix`

## Updating or removing out-of-scope files

Als de maintainer later van gedachten verandert:

- Verwijder of update de `.out-of-scope/`-file
- Oude issues hoeven niet automatisch te worden heropend
- Het nieuwe issue dat heroverweging veroorzaakte gaat gewoon door de normale triage-flow