/**
 * UI strings, NL-primair met EN-fallback.
 *
 * Voeg nieuwe strings hier toe — geen hardcoded teksten in componenten.
 * Toegang via `useT()` hook (zie `lib/i18n/useT.ts`).
 */

export type Lang = "nl" | "en";

export const DEFAULT_LANG: Lang = "nl";

type Strings = { nl: string; en: string };

export const translations = {
  // ─── Generic ──────────────────────────────────────────────────────
  app: {
    name:        { nl: "Mijn App",      en: "My App" },
    loading:     { nl: "Laden…",        en: "Loading…" },
    save:        { nl: "Opslaan",       en: "Save" },
    cancel:      { nl: "Annuleren",     en: "Cancel" },
    delete:      { nl: "Verwijderen",   en: "Delete" },
    edit:        { nl: "Bewerken",      en: "Edit" },
    create:      { nl: "Aanmaken",      en: "Create" },
    back:        { nl: "Terug",         en: "Back" },
    confirm:     { nl: "Bevestigen",    en: "Confirm" },
    close:       { nl: "Sluiten",       en: "Close" },
  },

  // ─── Errors / states ──────────────────────────────────────────────
  errors: {
    generic:        { nl: "Er ging iets mis. Probeer opnieuw.", en: "Something went wrong. Try again." },
    network:        { nl: "Geen verbinding.",                   en: "No connection." },
    permission:     { nl: "Geen toegang tot deze actie.",       en: "No permission for this action." },
    notFound:       { nl: "Niet gevonden.",                     en: "Not found." },
  },

  // ─── Auth ─────────────────────────────────────────────────────────
  auth: {
    signIn:           { nl: "Inloggen",                                en: "Sign in" },
    signInGoogle:     { nl: "Inloggen met Google",                     en: "Sign in with Google" },
    signOut:          { nl: "Uitloggen",                               en: "Sign out" },
    noAccess:         { nl: "Geen toegang",                            en: "No access" },
    noAccessDetail:   { nl: "Vraag een beheerder om je toegang te geven.", en: "Ask an admin to grant you access." },
  },

  // ─── Posts (voorbeeld-entity) ────────────────────────────────────
  posts: {
    nav:           { nl: "Posts",                  en: "Posts" },
    title:         { nl: "Posts",                  en: "Posts" },
    new:           { nl: "Nieuwe post",            en: "New post" },
    edit:          { nl: "Post bewerken",          en: "Edit post" },
    empty:         { nl: "Nog geen posts.",        en: "No posts yet." },
    field: {
      title:       { nl: "Titel",                  en: "Title" },
      slug:        { nl: "Slug",                   en: "Slug" },
      excerpt:     { nl: "Samenvatting",           en: "Excerpt" },
      body:        { nl: "Inhoud",                 en: "Body" },
      status:      { nl: "Status",                 en: "Status" },
      visibility:  { nl: "Zichtbaarheid",          en: "Visibility" },
      category:    { nl: "Categorie",              en: "Category" },
      tags:        { nl: "Tags",                   en: "Tags" },
      cover:       { nl: "Coverafbeelding",        en: "Cover image" },
      gallery:     { nl: "Galerij",                en: "Gallery" },
    },
    status: {
      draft:       { nl: "Concept",                en: "Draft" },
      published:   { nl: "Gepubliceerd",           en: "Published" },
      archived:    { nl: "Gearchiveerd",           en: "Archived" },
    },
    visibility: {
      private:     { nl: "Privé",                  en: "Private" },
      team:        { nl: "Team",                   en: "Team" },
      public:      { nl: "Publiek",                en: "Public" },
    },
  },

  // ─── Categories / tags / taxonomies ──────────────────────────────
  taxonomies: {
    nav:           { nl: "Taxonomieën",            en: "Taxonomies" },
    new:           { nl: "Nieuw label",            en: "New label" },
    field: {
      name:        { nl: "Naam",                   en: "Name" },
      slug:        { nl: "Slug",                   en: "Slug" },
      color:       { nl: "Kleur",                  en: "Color" },
      order:       { nl: "Volgorde",               en: "Order" },
    },
  },

  // ─── Icon picker (components/ui/IconPicker) ──────────────────────
  icons: {
    choose:      { nl: "Kies een icoon",           en: "Choose an icon" },
    search:      { nl: "Zoek een icoon…",          en: "Search an icon…" },
    useExact:    { nl: "Gebruik exact:",           en: "Use exact:" },
    noResults:   { nl: "Geen iconen gevonden",     en: "No icons found" },
    searchHint:  { nl: "Typ om te zoeken, of plak een Iconify-naam (bv. lucide:star).", en: "Type to search, or paste an Iconify name (e.g. lucide:star)." },
    remove:      { nl: "Icoon verwijderen",        en: "Remove icon" },
  },

  // ─── Theme toggle (components/ui/ThemeToggle) ────────────────────
  theme: {
    toDark:      { nl: "Donkere modus",            en: "Dark mode" },
    toLight:     { nl: "Lichte modus",             en: "Light mode" },
  },
} as const;

type DeepStrings<T> = {
  [K in keyof T]: T[K] extends Strings ? string : DeepStrings<T[K]>;
};

export type TranslationKeys = DeepStrings<typeof translations>;
