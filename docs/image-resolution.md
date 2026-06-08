# Image-resolution — een betrouwbare cover/afbeelding kiezen

> Patroon uit recept-app: bij import zonder eigen foto een passende afbeelding
> vinden, valideren en stabiel opslaan. Gegeneraliseerd. Lees ook
> `docs/ai-extraction.md`, `docs/storage.md`.

Doel: gegeven een bron (pagina-URL en/of titel) lever een **kant-en-klare
`MediaRef`** op — een gevalideerde afbeelding in je eigen Storage, met een
niet-verlopende download-URL. Nooit een hotlink naar een vreemde server.

## De keten (eerste bruikbare wint)

```
1. pagina-cover   (og:image / JSON-LD image)         ← gratis, vaak de beste
2. Tavily Extract (lees de bronpagina zelf)           ← redt geblokkeerde fetches
3. Tavily Search  (zoek op titel)                     ← geen bron-foto
4. Unsplash       (rechtenvrije stockfoto + attributie)
```

Geef de **bron-URL** door aan de resolver (niet alleen de titel): dan kan stap 2
de pagina zelf lezen — precies de redding wanneer jouw eigen fetch geblokkeerd is
en alleen het LLM de pagina zag.

## Kies niet zomaar `[0]`

Een pagina levert vaak tientallen `<img>`'s. Rank de kandidaten:

- **Drop** logo's, icons, sprites, SVG's, en thumbnails met een expliciete
  `-WIDTHxHEIGHT` < ~400px in de naam.
- **Voorrang** aan grotere en same-origin afbeeldingen.
- Probeer de **top-N** in volgorde (`storeFirstUsable`): de eerste die echt
  downloadt + valideert wint.

## Valideren vóór opslaan (en SSRF dichttimmeren)

`storeImageFromUrl` doet de upload via de Admin SDK en:

- valideert **content-type** (`image/*`) en **grootte** (bv. < 10 MB) vóór upload;
- accepteert alleen **toegestane hosts** (bv. `*.unsplash.com` voor de stock-flow)
  — defense-in-depth tegen SSRF;
- triggert best-effort het Unsplash download-endpoint (API-richtlijn) en bewaart
  de fotograaf in de `alt`/attributie.

> **Encoding-valkuil:** bestandsnamen met non-ASCII (bv. een **soft hyphen**,
> U+00AD) worden door sommige servers alleen in **percent-encoded** vorm
> geserveerd. Normaliseer URL-paden door non-ASCII te *encoden* i.p.v. te strippen,
> anders faalt de download stil.

## Twee flows, bewust gescheiden

- **Automatisch (bij import):** de hele keten hierboven, beste-gok cover.
- **Handmatig (editor kiest):** een aparte picker (bv. Unsplash Search) die 3
  kandidaten toont mét bron/attributie; sla **alleen de gekozen** foto op (geen
  opslag-verspilling). Google Images bewust vermeden (fragiel / ToS-grijs).

## Secrets

Bind de gebruikte keys (`TAVILY_API_KEY`, `UNSPLASH_ACCESS_KEY`) op **elke**
functie die de gedeelde resolver aanroept; stappen worden overgeslagen als hun key
ontbreekt, dus de keten degradeert netjes.
