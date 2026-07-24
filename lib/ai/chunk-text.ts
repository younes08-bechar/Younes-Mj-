/**
 * Splits long text into overlapping chunks suitable for embedding.
 * Splits on paragraph boundaries first, then hard-wraps anything still too long,
 * so we don't cut Arabic sentences mid-word when possible.
 */
export function chunkText(
  text: string,
  { maxChars = 1200, overlapChars = 150 }: { maxChars?: number; overlapChars?: number } = {}
): string[] {
  const normalized = text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (!normalized) return [];

  const paragraphs = normalized.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  const chunks: string[] = [];
  let current = "";

  for (const paragraph of paragraphs) {
    const candidate = current ? `${current}\n\n${paragraph}` : paragraph;

    if (candidate.length <= maxChars) {
      current = candidate;
      continue;
    }

    if (current) {
      chunks.push(current);
    }

    if (paragraph.length <= maxChars) {
      current = paragraph;
    } else {
      // Hard-wrap an oversized paragraph.
      let start = 0;
      while (start < paragraph.length) {
        const end = Math.min(start + maxChars, paragraph.length);
        chunks.push(paragraph.slice(start, end));
        start = end - overlapChars;
        if (start < 0 || end === paragraph.length) break;
      }
      current = "";
    }
  }

  if (current) chunks.push(current);

  return chunks.filter((c) => c.trim().length > 0);
}
