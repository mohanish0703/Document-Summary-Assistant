import { GoogleGenAI } from "@google/genai";
import { generateSemanticSummary } from "./semantic-summarizer";
import { MainIdea, SummaryLength, SummaryResult } from "./types";

const LENGTH_INSTRUCTIONS: Record<SummaryLength, string> = {
  short:
    "Generate a CONCISE, HIGH-LEVEL summary (1-2 crisp paragraphs, approximately 75-150 words). Focus only on the absolute core purpose and crucial takeaways.",
  medium:
    "Generate a BALANCED, THOROUGH summary (2-4 well-structured paragraphs, approximately 200-350 words). Cover major arguments, methodology/context, and significant findings.",
  long:
    "Generate a DETAILED, IN-DEPTH summary (4-6 comprehensive paragraphs, approximately 400-700 words). Preserve important explanations, technical nuances, supporting evidence, and contextual implications.",
};

const KEY_POINTS_COUNT: Record<SummaryLength, number> = {
  short: 3,
  medium: 5,
  long: 8,
};

const MAIN_IDEAS_COUNT: Record<SummaryLength, number> = {
  short: 3,
  medium: 4,
  long: 6,
};

export async function generateAiSummary(
  text: string,
  length: SummaryLength = "medium"
): Promise<SummaryResult> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

  const originalWords = text.trim().split(/\s+/).filter(Boolean);
  const originalWordCount = originalWords.length;

  // Fallback to built-in semantic summarizer if no API key is configured
  if (!apiKey || apiKey === "your_google_gemini_api_key_here") {
    console.log(
      "[AI Summarizer] No GEMINI_API_KEY configured. Falling back to built-in semantic NLP engine."
    );
    return generateSemanticSummary(text, length);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const prompt = `You are a professional Document Summary Assistant.
Analyze the following document text and produce an intelligent, highly accurate, and structured summary.

Target Summary Length: "${length.toUpperCase()}"
Instructions:
- ${LENGTH_INSTRUCTIONS[length]}
- Extract exactly ${KEY_POINTS_COUNT[length]} bulleted Key Points. Each key point should be a complete, insightful, actionable statement.
- Identify ${MAIN_IDEAS_COUNT[length]} Main Ideas. For each idea, provide a clear Title, a 1-2 sentence Description explaining its significance, and a concise Category tag (e.g., "Methodology", "Core Finding", "Strategic Impact", "Risk Factor", "Key Recommendation").

Output your response strictly as valid, raw JSON (no markdown fences, no extra commentary) matching this schema:
{
  "summary": "Full text of the summary with clear paragraph breaks using \\n\\n",
  "keyPoints": [
    "Key point 1",
    "Key point 2"
  ],
  "mainIdeas": [
    {
      "title": "Title of concept",
      "description": "Explanation of concept",
      "category": "Category tag"
    }
  ]
}

Document Text (excerpt):
${text.slice(0, 30000)}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const responseText = response.text || "";
    const cleanedJson = responseText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const parsed = JSON.parse(cleanedJson) as {
      summary?: string;
      keyPoints?: string[];
      mainIdeas?: MainIdea[];
    };

    if (!parsed.summary || !Array.isArray(parsed.keyPoints)) {
      throw new Error("Invalid structure returned from Gemini model.");
    }

    const summaryWordCount = parsed.summary.trim().split(/\s+/).filter(Boolean).length;
    const compressionRatio =
      originalWordCount > 0
        ? Math.round(((originalWordCount - summaryWordCount) / originalWordCount) * 100)
        : 0;
    const readingTimeMinutes = Math.max(1, Math.ceil(summaryWordCount / 200));

    return {
      summary: parsed.summary,
      keyPoints: parsed.keyPoints,
      mainIdeas: parsed.mainIdeas || [],
      length,
      engine: "gemini-ai",
      originalWordCount,
      summaryWordCount,
      compressionRatio: Math.max(0, compressionRatio),
      readingTimeMinutes,
      generatedAt: new Date().toISOString(),
    };
  } catch (err: any) {
    console.warn(
      `[AI Summarizer] Gemini API call failed (${err?.message || err}). Falling back to Semantic NLP engine.`
    );
    return generateSemanticSummary(text, length);
  }
}
