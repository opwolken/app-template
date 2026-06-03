# UX Best Practices

> Lees bij werk aan interactiepatronen, navigatie, formulieren, modals, loading/error states, touch-gedrag. Zie ook [`design-system.md`](design-system.md) voor visuele implementatie.

---

## Filosofie: rust, intentie, vloeiendheid

Drie kernprincipes:

1. **Rust** — minder is meer. Geen onnodige confirmaties, geen extra klikken.
2. **Feedback** — elke actie krijgt een reactie. Nooit in het niets klikken.
3. **Vertrouwen** — data gaat nooit verloren, fouten zijn helpend.

---

## Mobile-first

Primair: iPhone 11 (414px) en iPhone 12 Pro (390px) in Safari.
Secundair: desktop (1440px).

### Touch targets

- **Minimum:** 44×44px voor elk klikbaar element.
- **Knoppen:** `py-3` minimum (48px incl padding).
- **Lijstitems:** `py-4` (64px).
- **Icon buttons:** `w-11 h-11` (44px).

### iOS PWA

- Geen `100vh` — gebruik `100dvh` of `min-h-screen`.
- Input `font-size: 16px` minimum om iOS zoom te voorkomen.
- Safe-area insets: `pb-[env(safe-area-inset-bottom)]` op bottom bars.
- Detect standalone: `window.matchMedia('(display-mode: standalone)')`.

---

## Navigatie

- Altijd Next.js Router — geen `window.history.back()`.
- Back-knop altijd zichtbaar in sticky header.
- ESC sluit modals + backdrop-klik sluit.
- Behoud scrollpositie bij terugnavigatie.

Standaard pagina-structuur:

```
Sticky header (nav + titel)
↕ Scrollable content (pb-32 minimum)
Sticky footer (totaal of primaire actie)
```

---

## Modals / Bottom sheets

### Wanneer modal

✅ Formulieren voor add/edit.
✅ Bevestiging destructieve acties.
✅ Detailweergave (grote foto, volledige generatie).

❌ Geen modal voor navigatie naar andere pagina.
❌ Geen geneste modals.

### Pattern

- **Mobiel:** bottom sheet (`rounded-t-3xl`, schuift omhoog).
- **Desktop:** gecentreerd (`rounded-3xl`, `sm:max-w-lg`).
- **Max-height:** `max-h-[90vh] overflow-y-auto`.
- **Backdrop:** `bg-black/20 backdrop-blur-sm`.
- **Close:** backdrop-klik, ESC, expliciete X-icon.
- **Body scroll lock** via `lib/utils/scrollLock.ts` zolang modal open.

---

## Formulieren

### Validatie

- **Niet** bij elke keystroke.
- **Wel** bij `onBlur` voor format (email, URL).
- **Altijd** bij submit — highlight alle ongeldige velden tegelijk.
- Feedback direct naast veld, niet bovenaan.

### Veldvolgorde

1. Meest voor de hand liggende info eerst (naam, type).
2. Details later (afmetingen, notities).
3. Gevaarlijke acties (verwijderen) onderaan.

### Save-gedrag

- **Auto-save** waar mogelijk (notities, textarea) — debounce 800ms.
- **Expliciete save** voor structurele wijzigingen (nieuwe entity aanmaken).
- Save-status subtiel: "Opgeslagen" met fade-in/out.
- Bij failure: behoud data, toon retry.

### Lege velden

- Altijd placeholder als hint: `placeholder="bijv. Mijn eerste post"`.
- Verplichte velden: geen rode asterisk, vermeld in label.
- Pre-fill met zinvolle defaults.

---

## Loading states

### Principe: nooit een blanco scherm

### Skeleton screens (geen spinners voor full-page)

```tsx
<div className="animate-shimmer bg-gradient-to-r from-surface-100 via-surface-200 to-surface-100 bg-[length:400%_100%] rounded-xl h-40 w-full" />
```

### Inline spinners

Alleen in knoppen tijdens actie:

```tsx
<button disabled={loading}>
  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
  {loading ? "Opslaan..." : "Opslaan"}
</button>
```

### Progress voor lange taken

- > 5s duration → progress bar met statustext.
- Dun (h-1), brand-400 kleur.
- Cancel-optie als > 5s.

### Optimistic updates

- Voor snelle acties (favoriet toggle, notitie save): update UI direct.
- Rollback bij failure met toast.

---

## Fout- en lege states

### Foutmeldingen — helpend, niet schuldig

❌ "Er is een fout opgetreden"
❌ "Ongeldig invoer"
✅ "Controleer het URL-formaat — gebruik een volledig webshop-adres"
✅ "Verbinding mislukt. Probeer het opnieuw."

### Lege states — uitnodigend

Elke lege staat heeft:

1. Illustratief Lucide icon (groot, gedempt).
2. Vriendelijke koptekst.
3. Korte uitleg.
4. Primaire actie-knop.

Nooit een lege pagina zonder context.

### Error boundaries

Wikkel zware componenten (LLM generatie, editor) in `<ErrorBoundary>`:

```tsx
<ErrorBoundary fallback={<GenerationError />}>
  <LLMChat />
</ErrorBoundary>
```

---

## Feedback

### Toasts

- Voor: succes-bevestiging, niet-kritieke fouten.
- Positie: rechtsonder, niet overlappend met tab bar of FAB.
- Duur: 3s succes, 6s fouten (met X).
- Max 1 tegelijk.

### Bevestigingsdialogen (destructief)

- Alleen voor **onomkeerbare** acties (delete).
- **Niet** voor omkeerbare (toggle, navigate).
- Twee knoppen: "Annuleren" (prominent), "Verwijder" (rood ghost).
- Nooit browser `confirm()`.

### Succesbevestiging

- Na save: sluit modal + toast.
- Na generate: scroll naar resultaat.
- Na scrape: toon data direct in formulier.

---

## Afbeeldingen

### Upload

- Drag-drop als primaire interactie.
- Klik-om-te-selecteren als alternatief.
- Upload progress als percentage of indeterminate bar.
- Preview direct na selectie.
- Max bestandsgrootte vóór upload communiceren.

### Galerij

- Swipeable op mobiel.
- Pijltjes op desktop.
- Thumbnail strip onderaan.
- Full-screen via tap.
- Pinch-to-zoom op mobiel.

### Lazy loading

- `loading="lazy"` buiten viewport.
- Skeleton placeholder tot geladen.
- `object-cover` voor consistente aspect ratio.

---

## Toegankelijkheid

- Alle interactieve elementen hebben focus-state (`focus:ring-2 focus:ring-brand-400/30`).
- Afbeeldingen: `alt` tekst beschrijvend, leeg (`alt=""`) voor decoratief.
- Knoppen zonder tekst: `aria-label`.
- Labels gekoppeld via `htmlFor` / `id`.
- Contrast minimum 4.5:1 voor body, 3:1 voor large text.
- Modals: focus-trap + ESC sluit.

---

## Perceived performance

- Toon content zo snel mogelijk, ook als niet compleet.
- Optimistic updates.
- Prioriteer above-the-fold — lazy load de rest.

---

## Grote lijsten

- Paginering of infinite scroll vanaf ~50 items.
- "Laad meer" knop onderaan.
- Virtuele scroll pas bij > 200 items (gebruik `react-window` als je het echt nodig hebt).
