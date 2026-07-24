export type CardSection = { heading: string; items: string[] };

/**
 * Textarea syntax (kept intentionally simple instead of a dynamic repeating
 * form, to keep the admin UI light):
 *
 *   العنوان الأول
 *   - عنصر واحد
 *   - عنصر آخر
 *
 *   العنوان الثاني
 *   - عنصر
 */
export function parseSections(text: string): CardSection[] {
  const blocks = text
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks
    .map((block) => {
      const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
      const heading = lines[0]?.replace(/^-\s*/, "") ?? "";
      const items = lines
        .slice(1)
        .map((l) => l.replace(/^-\s*/, "").trim())
        .filter(Boolean);
      return { heading, items };
    })
    .filter((s) => s.heading);
}

export function formatSections(sections: CardSection[]): string {
  return sections
    .map((s) => [s.heading, ...s.items.map((i) => `- ${i}`)].join("\n"))
    .join("\n\n");
}
