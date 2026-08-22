export type SummaryLength = "short" | "medium" | "long";

export type DocumentType = "pdf" | "image";

export interface FileMetadata {
  name: string;
  size: number;
  type: string;
  documentType: DocumentType;
  lastModified?: number;
  previewUrl?: string;
}

export interface ExtractionResult {
  text: string;
  pageCount?: number;
  wordCount: number;
  characterCount: number;
  readingTimeMinutes: number;
  isScanned?: boolean;
  warnings?: string[];
  extractionMethod: "pdf-text" | "ocr" | "fallback";
}

export interface MainIdea {
  title: string;
  description: string;
  category?: string;
}

export interface SummaryResult {
  summary: string;
  keyPoints: string[];
  mainIdeas: MainIdea[];
  length: SummaryLength;
  engine: "gemini-ai" | "semantic-nlp";
  originalWordCount: number;
  summaryWordCount: number;
  compressionRatio: number; // e.g. 75% reduction
  readingTimeMinutes: number;
  generatedAt: string;
}

export interface ProcessingStep {
  id: "reading" | "extracting" | "analyzing" | "summarizing";
  label: string;
  description: string;
  status: "waiting" | "in-progress" | "completed" | "error";
}

export interface AppError {
  title: string;
  message: string;
  code?: string;
  recoverable?: boolean;
  suggestion?: string;
}
