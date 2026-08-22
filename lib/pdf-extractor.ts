import { extractText } from "unpdf";
import { ExtractionResult } from "./types";

export async function extractTextFromPdf(buffer: Buffer): Promise<ExtractionResult> {
  try {
    const uint8Array = new Uint8Array(buffer);
    const pdfData = await extractText(uint8Array, { mergePages: true });

    const rawText: string = Array.isArray(pdfData.text)
      ? (pdfData.text as string[]).join("\n\n")
      : (pdfData.text || "");

    const pageCount = pdfData.totalPages || 1;

    // Clean text: normalize line breaks, remove duplicate spaces
    const cleanedText = rawText
      .replace(/\r\n/g, "\n")
      .replace(/\t/g, " ")
      .replace(/[ \u00a0]+/g, " ")
      .trim();

    const words = cleanedText.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const characterCount = cleanedText.length;
    const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

    // Check if PDF contains little or no extractable text (e.g. scanned image PDF)
    const isScanned = wordCount < 20 || wordCount / pageCount < 10;
    const warnings: string[] = [];

    if (cleanedText.length === 0) {
      throw new Error(
        "The uploaded PDF document contains no readable text. It may be an empty document or a scanned image PDF."
      );
    }

    if (isScanned) {
      warnings.push(
        "This PDF appears to be a scanned document or image-only file with very little extractable text. For best results with scanned documents, consider uploading as a high-resolution PNG or JPG image."
      );
    }

    return {
      text: cleanedText,
      pageCount,
      wordCount,
      characterCount,
      readingTimeMinutes,
      isScanned,
      warnings,
      extractionMethod: "pdf-text",
    };
  } catch (err: any) {
    console.error("[PDF Extraction Error]", err);
    if (
      err.message &&
      (err.message.includes("contains no readable text") ||
        err.message.includes("scanned document"))
    ) {
      throw err;
    }
    throw new Error(
      "The PDF file appears to be corrupted, encrypted, or password-protected and could not be parsed."
    );
  }
}
