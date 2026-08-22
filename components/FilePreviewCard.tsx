"use client";

import React, { useState } from "react";
import {
  FileText,
  Image as ImageIcon,
  Trash2,
  RefreshCw,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  AlertTriangle,
  Clock,
  Layers,
  AlignLeft,
} from "lucide-react";
import { FileMetadata, ExtractionResult, SummaryLength } from "@/lib/types";
import { formatFileSize } from "@/lib/file-validator";

interface FilePreviewCardProps {
  file: File | null;
  metadata: FileMetadata;
  extraction: ExtractionResult;
  selectedLength: SummaryLength;
  onLengthChange: (length: SummaryLength) => void;
  onGenerateSummary: () => void;
  onRemoveFile: () => void;
  onReplaceFile: () => void;
  isProcessing: boolean;
}

export function FilePreviewCard({
  metadata,
  extraction,
  selectedLength,
  onLengthChange,
  onGenerateSummary,
  onRemoveFile,
  onReplaceFile,
  isProcessing,
}: FilePreviewCardProps) {
  const [showRawText, setShowRawText] = useState(false);
  const [copiedRawText, setCopiedRawText] = useState(false);

  const handleCopyRawText = () => {
    navigator.clipboard.writeText(extraction.text);
    setCopiedRawText(true);
    setTimeout(() => setCopiedRawText(false), 2000);
  };

  const isPdf = metadata.documentType === "pdf";

  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all">
      {/* File Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
              isPdf ? "bg-red-50 text-red-600" : "bg-blue-50 text-blue-600"
            }`}
          >
            {isPdf ? <FileText className="h-6 w-6" /> : <ImageIcon className="h-6 w-6" />}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold text-slate-900 truncate" title={metadata.name}>
              {metadata.name}
            </h3>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="font-medium uppercase text-slate-600">
                {isPdf ? "PDF Document" : "Image (OCR)"}
              </span>
              <span>•</span>
              <span>{formatFileSize(metadata.size)}</span>
              {extraction.pageCount && extraction.pageCount > 1 && (
                <>
                  <span>•</span>
                  <span>{extraction.pageCount} Pages</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Action buttons: Replace / Remove */}
        <div className="flex items-center gap-2 self-end sm:self-center">
          <button
            type="button"
            onClick={onReplaceFile}
            disabled={isProcessing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs hover:bg-slate-50 hover:text-slate-900 transition disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
            Replace
          </button>
          <button
            type="button"
            onClick={onRemoveFile}
            disabled={isProcessing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/60 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100/80 transition disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </button>
        </div>
      </div>

      {/* Warnings (if scanned PDF or low OCR confidence) */}
      {extraction.warnings && extraction.warnings.length > 0 && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/90 p-3 text-xs text-amber-900 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
          <div>{extraction.warnings[0]}</div>
        </div>
      )}

      {/* Extraction Stats Row */}
      <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <AlignLeft className="h-3.5 w-3.5 text-slate-400" />
            Extracted Words
          </div>
          <div className="mt-1 text-base font-bold text-slate-900">
            {extraction.wordCount.toLocaleString()}
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            Est. Reading Time
          </div>
          <div className="mt-1 text-base font-bold text-slate-900">
            ~{extraction.readingTimeMinutes} min
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 rounded-xl bg-slate-50 p-3 border border-slate-100">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <Layers className="h-3.5 w-3.5 text-slate-400" />
            Method
          </div>
          <div className="mt-1 text-xs font-semibold text-slate-800 uppercase tracking-wide">
            {extraction.extractionMethod === "ocr" ? "Tesseract OCR" : "PDF Text Layer"}
          </div>
        </div>
      </div>

      {/* Raw Extracted Text Accordion */}
      <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/50">
        <button
          type="button"
          onClick={() => setShowRawText(!showRawText)}
          className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-slate-700 hover:bg-slate-100/70 transition rounded-xl"
        >
          <span className="flex items-center gap-2">
            <span>View Extracted Text</span>
            <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-700">
              {extraction.characterCount.toLocaleString()} chars
            </span>
          </span>
          {showRawText ? (
            <ChevronUp className="h-4 w-4 text-slate-500" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-500" />
          )}
        </button>

        {showRawText && (
          <div className="border-t border-slate-200 p-4">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={handleCopyRawText}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                {copiedRawText ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Raw Text
                  </>
                )}
              </button>
            </div>
            <div className="max-h-48 overflow-y-auto rounded-lg bg-white p-3 font-mono text-xs text-slate-700 border border-slate-200 whitespace-pre-wrap leading-relaxed">
              {extraction.text}
            </div>
          </div>
        )}
      </div>

      {/* Summary Length Selector */}
      <div className="mt-6 border-t border-slate-100 pt-6">
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
          Select Summary Length
        </label>
        <p className="mt-0.5 text-xs text-slate-500">
          Choose how concise or detailed you want the generated insights to be.
        </p>

        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Short Option */}
          <button
            type="button"
            onClick={() => onLengthChange("short")}
            className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
              selectedLength === "short"
                ? "border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20 shadow-xs"
                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            <div className="flex w-full items-center justify-between">
              <span
                className={`text-xs font-bold ${
                  selectedLength === "short" ? "text-indigo-900" : "text-slate-900"
                }`}
              >
                Short
              </span>
              <span className="text-[10px] font-medium text-slate-500">~100 words</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-600 leading-normal">
              Concise overview containing only the most essential points.
            </p>
          </button>

          {/* Medium Option */}
          <button
            type="button"
            onClick={() => onLengthChange("medium")}
            className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
              selectedLength === "medium"
                ? "border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20 shadow-xs"
                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            <div className="flex w-full items-center justify-between">
              <span
                className={`text-xs font-bold ${
                  selectedLength === "medium" ? "text-indigo-900" : "text-slate-900"
                }`}
              >
                Medium (Recommended)
              </span>
              <span className="text-[10px] font-medium text-slate-500">~250 words</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-600 leading-normal">
              Balanced summary covering major ideas, arguments, and context.
            </p>
          </button>

          {/* Long Option */}
          <button
            type="button"
            onClick={() => onLengthChange("long")}
            className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
              selectedLength === "long"
                ? "border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20 shadow-xs"
                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            <div className="flex w-full items-center justify-between">
              <span
                className={`text-xs font-bold ${
                  selectedLength === "long" ? "text-indigo-900" : "text-slate-900"
                }`}
              >
                Long
              </span>
              <span className="text-[10px] font-medium text-slate-500">~500 words</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-600 leading-normal">
              Detailed breakdown preserving nuanced explanations & evidence.
            </p>
          </button>
        </div>
      </div>

      {/* Generate Summary CTA */}
      <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 pt-6">
        <div className="text-xs text-slate-500">
          Ready to synthesize document into structured insights.
        </div>

        <button
          type="button"
          onClick={onGenerateSummary}
          disabled={isProcessing}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-200 hover:bg-indigo-700 active:scale-[0.98] transition disabled:opacity-50 disabled:pointer-events-none"
        >
          <Sparkles className="h-4 w-4" />
          Generate Summary
        </button>
      </div>
    </div>
  );
}
