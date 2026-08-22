import { NextRequest, NextResponse } from "next/server";
import { validateFile, getDocumentType } from "@/lib/file-validator";
import { extractTextFromPdf } from "@/lib/pdf-extractor";
import { extractTextFromImage } from "@/lib/ocr-extractor";
import { ExtractionResult, FileMetadata } from "@/lib/types";

export const maxDuration = 60; // 60 seconds timeout for OCR processing
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: "No file was uploaded.",
          suggestion: "Please select or drop a valid PDF or image file to begin.",
        },
        { status: 400 }
      );
    }

    // Validate file properties
    const validation = validateFile({
      name: file.name,
      size: file.size,
      type: file.type,
    });

    if (!validation.valid || !validation.metadata) {
      return NextResponse.json(
        {
          success: false,
          error: validation.error || "Invalid file uploaded.",
          suggestion: validation.suggestion,
        },
        { status: 400 }
      );
    }

    const docType = getDocumentType(file.name, file.type);
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let extraction: ExtractionResult;

    if (docType === "pdf") {
      extraction = await extractTextFromPdf(buffer);
    } else if (docType === "image") {
      extraction = await extractTextFromImage(buffer);
    } else {
      return NextResponse.json(
        {
          success: false,
          error: "Unsupported file type.",
          suggestion: "Please upload a .pdf, .png, .jpg, or .jpeg document.",
        },
        { status: 400 }
      );
    }

    const metadata: FileMetadata = {
      ...validation.metadata,
      lastModified: file.lastModified,
    };

    return NextResponse.json({
      success: true,
      extraction,
      metadata,
    });
  } catch (err: any) {
    console.error("[API Extract Error]", err);
    return NextResponse.json(
      {
        success: false,
        error:
          err?.message ||
          "An unexpected error occurred while processing the document.",
        suggestion:
          "Please verify that the file is not corrupted or password-protected and try again.",
      },
      { status: 500 }
    );
  }
}
