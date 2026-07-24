/**
 * Generates a URL-safe slug from a title. Keeps Arabic letters (URLs support
 * UTF-8; Next.js/browsers percent-encode automatically) instead of forcing a
 * meaningless transliteration.
 */
export function slugify(title: string): string {
  return title
    .trim()
    .replace(/[إأآا]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function withUniqueSuffix(slug: string): string {
  return `${slug}-${Math.random().toString(36).slice(2, 6)}`;
}
