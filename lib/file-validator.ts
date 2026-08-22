import { DocumentType, FileMetadata } from "./types";

export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20MB
export const SUPPORTED_PDF_TYPES = ["application/pdf"];
export const SUPPORTED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
];
export const SUPPORTED_MIME_TYPES = [
  ...SUPPORTED_PDF_TYPES,
  ...SUPPORTED_IMAGE_TYPES,
];

export const SUPPORTED_EXTENSIONS = [".pdf", ".png", ".jpg", ".jpeg", ".webp"];

export interface ValidationResult {
  valid: boolean;
  error?: string;
  suggestion?: string;
  metadata?: FileMetadata;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function getDocumentType(filename: string, mimeType?: string): DocumentType | null {
  const ext = filename.toLowerCase().slice(filename.lastIndexOf("."));
  if (ext === ".pdf" || mimeType === "application/pdf") {
    return "pdf";
  }
  if (
    [".png", ".jpg", ".jpeg", ".webp"].includes(ext) ||
    (mimeType && SUPPORTED_IMAGE_TYPES.includes(mimeType))
  ) {
    return "image";
  }
  return null;
}

export function validateFile(file: {
  name: string;
  size: number;
  type?: string;
}): ValidationResult {
  // Check empty file
  if (file.size === 0) {
    return {
      valid: false,
      error: "The uploaded file is empty (0 bytes).",
      suggestion: "Please choose a valid document or image with readable content.",
    };
  }

  // Check size limit
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size (${formatFileSize(file.size)}) exceeds the 20MB limit.`,
      suggestion: "Please upload a smaller or compressed document.",
    };
  }

  // Check document type
  const docType = getDocumentType(file.name, file.type);
  if (!docType) {
    return {
      valid: false,
      error: `Unsupported file format for "${file.name}".`,
      suggestion:
        "Please upload a PDF document (.pdf) or image file (.png, .jpg, .jpeg, .webp).",
    };
  }

  return {
    valid: true,
    metadata: {
      name: file.name,
      size: file.size,
      type: file.type || (docType === "pdf" ? "application/pdf" : "image/jpeg"),
      documentType: docType,
    },
  };
}
