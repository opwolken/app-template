# AI-extractie — gestructureerde data uit een pagina of foto

> Patroon uit recept-app (URL/foto → ingevuld recept), gegeneraliseerd naar elk
> "haal gestructureerde data uit een bron"-probleem. Lees ook `docs/llm.md`,
> `docs/cloud-functions.md` en `docs/image-resolution.md`.

Doel: een gebruiker plakt een URL (of upload een foto) en krijgt een ingevuld
formulier terug — velden + relaties, klaar om te bewaren.

## De pijplijn (één callable)

```
bron (URL | foto | tekst)
  → 1. deterministisch parsen   (schema.org JSON-LD, og:meta)
  → 2. LLM structureren         (Gemini JSON-mode + responseSchema)
  → 3. relaties mappen          (bestaande taxonomie-id's meegeven)
  → 4. cover/afbeelding         (zie docs/image-resolution.md)
  → ingevulde preview
```

### 1. Deterministisch eerst (goedkoop + betrouwbaar)

Pak structured data zónder LLM waar het kan:

- **`schema.org/Recipe` (of `Product`, `Article`…) JSON-LD** uit `<script
  type="application/ld+json">`. Dit is exacte, gelabelde data.
- Anders **`og:description`/`og:title`** (werkt ook voor social/Instagram-captions)
  of gestripte body-tekst.

> **Valkuil — JSON-LD met losse control-chars:** heel veel sites zetten letterlijke
> `\n`/`\t` *binnen* string-literals in hun JSON-LD. Dat is ongeldig JSON →
> `JSON.parse` gooit *"Bad control character in string literal"* en je dropt stil
> het hele Recipe-blok. Fix: doe een 2e poging waarin je control-chars binnen
> string-literals escapet vóór je opgeeft. Eén regex-pass redt een grote klasse
> receptensites.

### 2. LLM structureren (één call)

Eén Gemini-call met **JSON-mode + `responseSchema`** zet alles consistent om naar
jouw schema. Geef het model expliciete instructies voor de lastige dingen
(groepering, sorteervolgorde). Voor bronnen waar je géén schema kunt combineren
met tools (zie hieronder), gebruik een JSON-instructie + tolerante parse
(`parseJsonLoose`: strip code-fences, pak het eerste `{…}`).

### 3. Relaties server-side mappen

Geef de bestaande **taxonomie-/categorie-id's** mee in de prompt, zodat het model
direct geldige id's kiest i.p.v. vrije tekst. Filter de output client-side op
geldigheid (alleen bestaande id's koppelen; onbekende droppen of aanmaken — een
bewuste keuze, want auto-aanmaken vervuilt je gecureerde set).

## Geblokkeerde bronnen (bot-bescherming)

Sommige sites geven je server-side `fetch()` (en WebFetch) een **403** omdat het
van een datacenter-IP komt. Gooi dan niet, maar val terug op **Gemini
`url_context`** — Google haalt de pagina zelf op (meestal wél toegestaan). In die
modus kun je geen `responseSchema` combineren met de tool → gebruik een
JSON-instructie + tolerante parse. Houd de snelle route (eigen fetch +
JSON-LD/JSON-mode) als default voor sites die wél laten ophalen.

## Foto's als bron

Een foto (kookboek-pagina, koelkast-inhoud) gaat als `inlineData` mee in dezelfde
Gemini-call; de rest van de pijplijn is identiek. Hergebruik je bestaande
upload-component voor de input.

## Testbaarheid

Houd de **pure helpers** (JSON-LD-extractie, ranking, parse) los van Firebase, in
een module die je root-vitest kan importeren. Schrijf een lokaal diagnostiek-script
dat per stap print wat productie zou kiezen (fetch → JSON-LD-gezondheid →
kandidaten → LLM), zodat je "wat kiest productie" altijd kunt reproduceren zonder
te deployen.

## Alternatieven verworpen

- **Dual-path (JSON-LD direct mappen zonder LLM):** verworpen — groepering,
  sortering en taxonomie-mapping vragen toch een LLM-stap.
- **Alles via een aparte scraper-service:** verworpen — Node `fetch` + de
  `url_context`-fallback volstaan; minder bewegende delen.
