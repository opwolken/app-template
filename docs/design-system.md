# Design System

> **Lees dit altijd** bij UI-werk. Elk component moet aan dit kwaliteitsniveau voldoen. Zie ook [`ux.md`](ux.md) voor interactiepatronen.

Dit is een neutrale, herbruikbare design-basis. Pas kleuren en fonts aan per project in `tailwind.config.ts` en `app/globals.css` — de patronen blijven hetzelfde.

---

## Filosofie

- **Rust.** Witruimte. Laat elementen ademen.
- **Tactiel.** Alles reageert op interactie (hover, focus, active).
- **Intentioneel.** Elk pixel heeft een reden.
- **Vloeiend.** Geen abrupte transities.
- **Gevuld.** Content vult zijn container — `flex-1`, `w-full`, `justify-between`. `inline-flex` alleen voor badges.

**NOOIT:**

- Bootstrap/Material default styling.
- Emoji als icons — gebruik **Lucide React**.
- Browser-default focus rings (blauw vierkant).
- Knoppen zonder hover/active state.
- Pagina's zonder loading states.

---

## Kleuren — template defaults

De template gebruikt een neutrale palette. Tune per project in `tailwind.config.ts`.

```ts
// tailwind.config.ts
colors: {
  surface: {
    50:  '#FDFBF9',  // bijna wit
    100: '#FAF7F4',  // subtiel warm
    200: '#F5F0EB',  // hoofd-achtergrond
    300: '#EDE5DC',  // hover
    400: '#DDD2C6',  // borders
  },
  brand: {
    50:  '#EEF3F6',
    100: '#D2E0E8',
    200: '#A3BFCC',
    300: '#749EB2',
    400: '#517F94',  // knop standaard
    500: '#3D6275',  // tekst accent
    600: '#3A5E70',  // paginatitels
    700: '#2A4655',
    800: '#1A2E3A',
  },
  accent: {
    300: '#A07C65',
    400: '#7D5E48',
    500: '#5C4033',
    600: '#4A3329',
  },
  status: {
    success: '#7A9E7E',
    warning: '#C4A265',
    error:   '#B07070',
  },
}
```

### Gebruik

- **Achtergrond:** `bg-surface-200` (hoofd), `bg-surface-50` (kaarten), `bg-white` (modals).
- **Tekst:** `text-slate-700` (body), `text-brand-600` (titels), `text-slate-400` (meta).
- **Borders:** `border-surface-400` (standaard), `border-brand-400` (focus).
- **Knop primair:** `bg-brand-400 text-white` → hover `bg-brand-300` → active `bg-brand-500`.
- **Knop secundair:** `bg-transparent border border-brand-400/30 text-brand-600` → hover `bg-brand-50`.

---

## Typografie

### Font stack

Default: **DM Sans** (body) + **Outfit** (headings). Geladen via Google Fonts in `app/layout.tsx`.

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Outfit:wght@400;500;600;700&display=swap" rel="stylesheet" />
```

```ts
// tailwind.config.ts
fontFamily: {
  sans: ['"DM Sans"', '-apple-system', 'sans-serif'],
  heading: ['"Outfit"', '-apple-system', 'sans-serif'],
}
```

### Hiërarchie

| Element | Font | Grootte | Gewicht | Kleur |
|---------|------|---------|---------|-------|
| Paginatitel | Outfit | text-3xl | font-bold | brand-600 |
| Sectietitel | Outfit | text-lg | font-semibold | slate-800 |
| Kaart titel | Outfit | text-base | font-semibold | slate-700 |
| Body | DM Sans | text-sm | font-normal | slate-600 |
| Label | DM Sans | text-xs | font-medium | slate-400 (uppercase, tracking-widest) |
| Meta | DM Sans | text-xs | font-light | slate-400 |
| Bedrag groot | DM Sans | text-2xl | font-light | brand-600 |

---

## Iconografie — Lucide React

Altijd named imports:

```tsx
import { Home, Plus, X, Trash2 } from "lucide-react";
```

Standaard props:

```tsx
// Navigatie
<ChevronLeft className="w-5 h-5" strokeWidth={1.5} />

// In knoppen
<Plus className="w-4 h-4" strokeWidth={2} />

// Decoratief/groot
<Home className="w-7 h-7" strokeWidth={1} />
```

**Verboden:** emoji, Font Awesome, Material Icons, inline SVG tenzij project-specifiek.

---

## Schaduwen — gestapeld en subtiel

In `tailwind.config.ts`:

```ts
boxShadow: {
  card: '0 1px 2px rgba(0,0,0,0.04), 0 2px 8px rgba(0,0,0,0.02)',
  'card-hover': '0 2px 4px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.03)',
  modal: '0 2px 8px rgba(0,0,0,0.04), 0 16px 48px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.03)',
  fab: '0 2px 6px rgba(65,105,130,0.12), 0 8px 24px rgba(65,105,130,0.18)',
  bar: '0 -1px 3px rgba(0,0,0,0.02), 0 -4px 16px rgba(0,0,0,0.03)',
  inset: 'inset 0 1px 2px rgba(0,0,0,0.06), 0 1px 0 rgba(255,255,255,0.8)',
}
```

Altijd met `transition-shadow duration-300`.

---

## Spacing

4px-grid (Tailwind default):

- Micro: `gap-1` (4px) — icon + label
- Klein: `gap-2` (8px) — gerelateerde elementen
- Medium: `gap-4` (16px) — padding in kaarten
- Groot: `gap-6` (24px) — tussen secties
- XL: `gap-10` (40px) — grote blokken
- XXL: `gap-16` (64px) — page headers

---

## Layout

```tsx
<div className="min-h-screen bg-surface-200">
  {/* Header */}
  <div className="pt-16 pb-8 px-6 lg:px-12">
    <h1 className="font-heading text-3xl text-brand-600 tracking-tight">
      Paginatitel
    </h1>
    <p className="mt-2 text-sm text-slate-400 font-light">
      Subtitel of meta-info
    </p>
  </div>

  {/* Content */}
  <div className="max-w-6xl mx-auto px-6 lg:px-12 pb-32 space-y-10">
    {/* secties */}
  </div>
</div>
```

Max-widths:

- Modals: `sm:max-w-lg lg:max-w-2xl`
- Desktop content: `max-w-6xl`
- Knoppen-row: `max-w-md`

---

## Componenten

### Knoppen

```tsx
// PRIMAIR
<button className="
  w-full py-4 px-6
  bg-brand-400 text-white text-sm font-medium tracking-wide
  rounded-2xl
  transition-all duration-300 ease-out
  hover:bg-brand-300 hover:shadow-lg hover:shadow-brand-400/20 hover:-translate-y-0.5
  active:bg-brand-500 active:translate-y-0
  focus:outline-none focus:ring-2 focus:ring-brand-200 focus:ring-offset-2 focus:ring-offset-surface-200
  disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0
">
  Opslaan
</button>

// SECUNDAIR
<button className="
  py-3 px-6
  bg-transparent text-brand-600 text-sm font-medium
  border border-brand-400/30 rounded-2xl
  transition-all duration-300
  hover:bg-brand-50 hover:border-brand-400/50
">
  Annuleren
</button>

// GHOST
<button className="
  py-2 px-4 text-slate-400 text-sm font-light rounded-xl
  transition-all duration-200
  hover:text-slate-600 hover:bg-surface-300/50
">
  Verwijderen
</button>

// FAB
<button className="
  fixed bottom-24 right-6 z-40
  w-14 h-14 flex items-center justify-center
  rounded-full bg-brand-400 text-white
  shadow-fab
  transition-all duration-300 ease-out
  hover:bg-brand-300 hover:shadow-xl hover:-translate-y-1
">
  <Plus className="w-6 h-6" />
</button>
```

### Inputs

```tsx
<label className="text-xs font-medium text-slate-400 uppercase tracking-widest">
  Titel
</label>
<input
  type="text"
  placeholder="bijv. Mijn post"
  className="
    w-full py-3.5 px-4
    bg-surface-50 text-slate-700 text-sm placeholder:text-slate-300
    border border-surface-400/50 rounded-xl
    transition-all duration-200
    hover:border-surface-400
    focus:outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-400/10 focus:bg-white
  "
/>
```

### Kaart

```tsx
<div className="
  bg-surface-50 rounded-2xl p-5
  shadow-card hover:shadow-card-hover
  transition-shadow duration-300
">
  <h3 className="font-heading text-base font-semibold text-slate-700">Titel</h3>
  <p className="mt-2 text-sm text-slate-600">Body</p>
</div>
```

### Modal (bottom sheet op mobiel, centered op desktop)

```tsx
<div className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm">
  <div className="
    absolute bottom-0 left-0 right-0
    sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:bottom-auto sm:right-auto
    sm:max-w-lg lg:max-w-2xl w-full
    bg-white rounded-t-3xl sm:rounded-3xl
    max-h-[90vh] overflow-y-auto
    shadow-modal
    animate-slide-up sm:animate-fade-in
  ">
    {/* drag handle */}
    <div className="sm:hidden flex justify-center pt-3 pb-2">
      <div className="w-10 h-1 bg-surface-400 rounded-full" />
    </div>
    {children}
  </div>
</div>
```

---

## Animaties

In `tailwind.config.ts`:

```ts
keyframes: {
  'slide-up': {
    '0%': { transform: 'translateY(100%)' },
    '100%': { transform: 'translateY(0)' },
  },
  'fade-in': {
    '0%': { opacity: '0' },
    '100%': { opacity: '1' },
  },
  shimmer: {
    '0%': { backgroundPosition: '-200% 0' },
    '100%': { backgroundPosition: '200% 0' },
  },
},
animation: {
  'slide-up': 'slide-up 300ms ease-out',
  'fade-in': 'fade-in 200ms ease-out',
  shimmer: 'shimmer 1.5s ease-in-out infinite',
}
```

---

## Responsive

Mobile-first: begin mobiel, voeg `lg:` toe voor desktop.

```tsx
<div className="px-4 lg:px-12">          // 16px mobiel, 48px desktop
<div className="grid-cols-1 lg:grid-cols-3">
```

Test op: 390px (iPhone 12 Pro), 414px (iPhone 11), 1440px (MacBook Air 15").

---

## Primitives & interactie-polish

Bovenop de basis-primitives (`Button`, `Input`, `Modal`, `Toast`, `EmptyState`,
`Skeleton`) levert de template een paar neutrale, herbruikbare bouwstenen —
geskind op de semantische tokens, dus ze volgen light/dark vanzelf:

| Component | Waarvoor |
| --- | --- |
| `Drawer` | Rechts-gedockt paneel (focus-trap, ESC, scroll-lock; iOS-curve slide + fade). |
| `Chip` | Pill voor tags/meta. `tone="surface" \| "accent" \| "muted"`. |
| `Stepper` | Compacte numerieke +/- stepper, clamp op `[min,max]`. |
| `Icon` / `IconPicker` | On-demand Iconify-iconen + live-search picker (zie `lib/icons/suggestions.ts`). |
| `ThemeToggle` | Light/dark schakelaar; plaats 'm waar je wilt via `className`. |

### Dark mode

Class-based (`darkMode: "class"`). Een no-flash script in `app/layout.tsx` zet
`.dark` op `<html>` vóór paint, op basis van de opgeslagen keuze óf de
OS-voorkeur. `ThemeToggle` flipt en bewaart de keuze in `localStorage`.

### Motion & toegankelijkheid

- **`prefers-reduced-motion`**-guard in `globals.css`: beweging (transform/layout)
  wordt onderdrukt, maar **opacity/kleur-fades blijven** — zo verschijnt een
  drawer/modal nog steeds netjes i.p.v. "baf" in beeld.
- **`hoverOnlyWhenSupported`** (tailwind `future`): geen "stuck hover" op touch.
- **Press-feedback:** interactieve elementen krijgen `active:scale-[0.97]` met
  expliciete `duration`/`ease` (zie `Button`). Houd transities kort (150–300ms)
  en richtinggevoelig (enter iets trager dan exit).

### Opinionated thema als referentie

recept-app draait een uitgesproken **"Memphis × Etruscan" (V14)**-skin bovenop
exact deze tokens (massieve ink-randen, harde offset-shadows, `font-black`).
Dat is bewust **niet** de default hier — de template blijft neutraal. Wil je een
sterk eigen karakter, gebruik het als referentie en de `emil-design-eng`-skill
voor de polish-details; de token-structuur en primitives veranderen niet.
