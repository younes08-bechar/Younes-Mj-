import "server-only";

export async function extractText(
  buffer: Buffer,
  sourceType: "upload_pdf" | "upload_docx" | "manual_text"
): Promise<string> {
  if (sourceType === "upload_pdf") {
    // pdf-parse's default export has no ESM types; require keeps this simple in a server-only route.
    const pdfParse = (await import("pdf-parse")).default;
    const result = await pdfParse(buffer);
    return result.text;
  }

  if (sourceType === "upload_docx") {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  return buffer.toString("utf-8");
}
