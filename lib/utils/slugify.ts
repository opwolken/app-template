/**
 * Slugify a string — diacritics-stripped, lowercase, hyphenated.
 *
 *   slugify("Crème Brûlée!");  // "creme-brulee"
 */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
