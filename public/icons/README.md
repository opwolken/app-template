# PWA Icons

Plaats hier:

- `icon-192.png` — 192×192, normale app-icon
- `icon-512.png` — 512×512, hoge resolutie
- `icon-maskable-512.png` — 512×512 met safe-zone voor Android maskable icons

**Genereren (snel):** pas `GROUND`/`GLYPH` + de glyph-paths aan in `scripts/generate-pwa-icons.mjs` en draai `npm run icons` — dat schrijft alle vier de PNG's (192/512/maskable/apple-touch) hierheen via `sharp`.

**Genereren (eigen logo):** ga naar <https://realfavicongenerator.net/> of <https://maskable.app/editor>, upload je logo, download de set, plak hier.

Tot je echte icons hebt, blijft `manifest.json` verwijzen naar paths die nog niet bestaan. Browsers tonen dan een fallback letter-icon. Geen functioneel probleem voor dev.
