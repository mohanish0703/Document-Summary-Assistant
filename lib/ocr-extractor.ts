import { createWorker } from "tesseract.js";
import { ExtractionResult } from "./types";

export async function extractTextFromImage(
  imageBuffer: Buffer
): Promise<ExtractionResult> {
  let worker: any = null;
  try {
    worker = await createWorker("eng");
    const result = await worker.recognize(imageBuffer);
    const rawText = result?.data?.text || "";

    const cleanedText = rawText
      .replace(/\r\n/g, "\n")
      .replace(/\t/g, " ")
      .replace(/[ \u00a0]+/g, " ")
      .trim();

    const words = cleanedText.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const characterCount = cleanedText.length;
    const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

    if (cleanedText.length === 0 || wordCount < 3) {
      throw new Error(
        "OCR was unable to detect readable text in the uploaded image. Please ensure the image is sharp, well-lit, and contains printed or legible text."
      );
    }

    const warnings: string[] = [];
    const confidence = result?.data?.confidence || 100;
    if (confidence < 60) {
      warnings.push(
        `OCR confidence was relatively low (${Math.round(
          confidence
        )}%). Some words or punctuation may contain minor inaccuracies.`
      );
    }

    return {
      text: cleanedText,
      pageCount: 1,
      wordCount,
      characterCount,
      readingTimeMinutes,
      warnings,
      extractionMethod: "ocr",
    };
  } catch (err: any) {
    console.error("[OCR Extraction Error]", err);
    if (err.message && err.message.includes("OCR was unable to detect")) {
      throw err;
    }
    throw new Error(
      "Optical Character Recognition (OCR) failed to process the image. Please try uploading a clearer PNG or JPG image."
    );
  } finally {
    if (worker) {
      try {
        await worker.terminate();
      } catch (termErr) {
        // Ignore worker cleanup errors
      }
    }
  }
}
