/**
 * Icon picker config. We use free, open-licensed, **monochrome outline** sets
 * (Tabler MIT, Lucide ISC, Phosphor MIT) so icons inherit the text colour
 * (black/white) and match the app's existing Lucide icons. Icons load
 * on-demand from the Iconify API — nothing is bundled.
 *
 * Swap `DEFAULT_ICONS` for a domain-specific starter set (e.g. food icons for a
 * recipe app); the search picker still reaches every icon in the sets below.
 */

/** Sets searched in the picker — all monochrome/outline. */
export const ICON_SEARCH_PREFIXES = "tabler,lucide,ph";

/** Drop filled/weighted variants so results stay clean outline. */
export const ICON_VARIANT_RE = /-(filled|fill|bold|duotone|light|thin|off|slash)$/;

/** Suggestions shown before the user searches — a generic, broadly useful set. */
export const DEFAULT_ICONS: string[] = [
  "lucide:home", "lucide:star", "lucide:heart", "lucide:bookmark",
  "lucide:tag", "lucide:folder", "lucide:file", "lucide:calendar",
  "lucide:clock", "lucide:map-pin", "lucide:user", "lucide:users",
  "lucide:settings", "lucide:bell", "lucide:mail", "lucide:phone",
  "lucide:camera", "lucide:image", "lucide:music", "lucide:video",
  "lucide:shopping-cart", "lucide:package", "lucide:gift", "lucide:credit-card",
  "lucide:briefcase", "lucide:book", "lucide:pen", "lucide:trash",
  "lucide:check", "lucide:flag", "lucide:globe", "lucide:cloud",
  "lucide:sun", "lucide:moon", "lucide:zap", "lucide:flame",
  "lucide:leaf", "lucide:car", "lucide:plane", "lucide:rocket",
  "tabler:bulb", "tabler:tools", "tabler:palette", "tabler:chart-bar",
  "tabler:building-store", "tabler:paw", "tabler:heart-handshake", "tabler:sparkles",
];
