export type Role = "admin" | "editor" | "viewer" | null;

export const ROLES = ["admin", "editor", "viewer"] as const;

export const isAdmin  = (r: Role): boolean => r === "admin";
export const isEditor = (r: Role): boolean => r === "admin" || r === "editor";
export const isViewer = (r: Role): boolean => r !== null;

export function roleLabel(r: Role, lang: "nl" | "en" = "nl"): string {
  const labels: Record<NonNullable<Role>, { nl: string; en: string }> = {
    admin:  { nl: "Beheerder", en: "Admin" },
    editor: { nl: "Bewerker",  en: "Editor" },
    viewer: { nl: "Lezer",     en: "Viewer" },
  };
  return r === null ? (lang === "nl" ? "Geen toegang" : "No access") : labels[r][lang];
}
