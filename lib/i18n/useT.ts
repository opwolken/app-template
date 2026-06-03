"use client";
import { translations, DEFAULT_LANG, type Lang } from "./translations";

/**
 * Vertaal-helper. Gebruikt dot-path notatie.
 *
 *   const t = useT();
 *   t("posts.new");                 // "Nieuwe post"
 *   t("posts.field.title");          // "Titel"
 *   t("posts.empty", { lang: "en" }); // "No posts yet."
 *
 * Voor dynamische strings (interpolatie) zie `interpolate()`.
 */
export function useT() {
  // Voor nu: vaste taal. Later kan dit uit cookie/localStorage komen.
  return (path: string, opts: { lang?: Lang } = {}): string =>
    resolve(path, opts.lang ?? DEFAULT_LANG);
}

function resolve(path: string, lang: Lang): string {
  const parts = path.split(".");
  let cur: unknown = translations;
  for (const p of parts) {
    if (cur && typeof cur === "object" && p in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[p];
    } else {
      return path; // missing key = show the key (helps detect missing translations)
    }
  }
  if (cur && typeof cur === "object" && "nl" in (cur as Record<string, unknown>)) {
    return (cur as Record<Lang, string>)[lang] ?? (cur as Record<Lang, string>).nl ?? path;
  }
  return path;
}

export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
}
