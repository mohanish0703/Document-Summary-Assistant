import { NextRequest, NextResponse } from "next/server";
import { generateAiSummary } from "@/lib/ai-summarizer";
import { SummaryLength } from "@/lib/types";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, length } = body as {
      text?: string;
      length?: SummaryLength;
    };

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "No text content provided for summarization.",
          suggestion: "Please upload a document with extractable text.",
        },
        { status: 400 }
      );
    }

    const validLengths: SummaryLength[] = ["short", "medium", "long"];
    const targetLength: SummaryLength =
      length && validLengths.includes(length) ? length : "medium";

    const summaryResult = await generateAiSummary(text, targetLength);

    return NextResponse.json({
      success: true,
      summary: summaryResult,
    });
  } catch (err: any) {
    console.error("[API Summarize Error]", err);
    return NextResponse.json(
      {
        success: false,
        error:
          err?.message ||
          "An unexpected error occurred while generating the summary.",
        suggestion:
          "Please check your network connection or try a shorter document excerpt.",
      },
      { status: 500 }
    );
  }
}
