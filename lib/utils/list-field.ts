export function linesToArray(text: string): string[] {
  return text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function arrayToLines(arr: string[] | null | undefined): string {
  return (arr ?? []).join("\n");
}
