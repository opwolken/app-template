import type { Timestamp } from "firebase/firestore";

/**
 * Format a Firestore Timestamp / Date / ISO string in NL locale.
 *
 *   formatDate(post.createdAt)              // "22 apr 2026"
 *   formatDate(post.createdAt, "long")      // "22 april 2026"
 *   formatDateTime(post.createdAt)          // "22 apr 2026 09:14"
 */
export function formatDate(
  d: Date | Timestamp | string | undefined | null,
  variant: "short" | "long" = "short",
  lang: "nl" | "en" = "nl",
): string {
  if (!d) return "";
  const date = toDate(d);
  return new Intl.DateTimeFormat(lang === "nl" ? "nl-NL" : "en-GB", {
    day:   "numeric",
    month: variant === "long" ? "long" : "short",
    year:  "numeric",
  }).format(date);
}

export function formatDateTime(
  d: Date | Timestamp | string | undefined | null,
  lang: "nl" | "en" = "nl",
): string {
  if (!d) return "";
  const date = toDate(d);
  return new Intl.DateTimeFormat(lang === "nl" ? "nl-NL" : "en-GB", {
    day:    "numeric",
    month:  "short",
    year:   "numeric",
    hour:   "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function toDate(d: Date | Timestamp | string): Date {
  if (d instanceof Date) return d;
  if (typeof d === "string") return new Date(d);
  return d.toDate();
}
