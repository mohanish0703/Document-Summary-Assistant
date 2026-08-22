"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Copy,
  Check,
  Download,
  RotateCcw,
  BookOpen,
  ListOrdered,
  Lightbulb,
  FileText,
  Clock,
  Percent,
  CheckCircle2,
  Share2,
  ChevronDown,
  Layers,
} from "lucide-react";
import { FileMetadata, ExtractionResult, SummaryResult, SummaryLength } from "@/lib/types";

interface ResultsViewProps {
  metadata: FileMetadata;
  extraction: ExtractionResult;
  summary: SummaryResult;
  onStartOver: () => void;
  onChangeLength: (newLength: SummaryLength) => void;
  isRegenerating: boolean;
}

export function ResultsView({
  metadata,
  extraction,
  summary,
  onStartOver,
  onChangeLength,
  isRegenerating,
}: ResultsViewProps) {
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedKeyPointIndex, setCopiedKeyPointIndex] = useState<number | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "summary" | "key-points" | "main-ideas">(
    "all"
  );

  const handleCopySummary = () => {
    const fullText = `DOCUMENT SUMMARY REPORT
Source: ${metadata.name}
Length: ${summary.length.toUpperCase()}
Generated: ${new Date(summary.generatedAt).toLocaleString()}
Engine: ${summary.engine === "gemini-ai" ? "Gemini AI" : "Semantic NLP"}

----------------------------------------
EXECUTIVE SUMMARY
----------------------------------------
${summary.summary}

----------------------------------------
KEY POINTS
----------------------------------------
${summary.keyPoints.map((pt, i) => `${i + 1}. ${pt}`).join("\n")}

----------------------------------------
MAIN IDEAS & CONCEPTS
----------------------------------------
${summary.mainIdeas.map((idea) => `• [${idea.category || "Concept"}] ${idea.title}: ${idea.description}`).join("\n")}
`;
    navigator.clipboard.writeText(fullText);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  const handleCopySingleKeyPoint = (point: string, index: number) => {
    navigator.clipboard.writeText(point);
    setCopiedKeyPointIndex(index);
    setTimeout(() => setCopiedKeyPointIndex(null), 2000);
  };

  const handleDownload = (format: "txt" | "md" | "json") => {
    setShowExportMenu(false);
    const sanitizedTitle = metadata.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
    const filename = `${sanitizedTitle}-summary.${format}`;

    let content = "";
    let mimeType = "text/plain";

    if (format === "json") {
      content = JSON.stringify(
        {
          sourceDocument: {
            name: metadata.name,
            size: metadata.size,
            type: metadata.type,
            wordCount: extraction.wordCount,
          },
          summary: summary,
        },
        null,
        2
      );
      mimeType = "application/json";
    } else if (format === "md") {
      content = `# Document Summary: ${metadata.name}

> **Generated on:** ${new Date(summary.generatedAt).toLocaleDateString()}  
> **Summary Length:** ${summary.length.toUpperCase()} | **Engine:** ${summary.engine}  
> **Original Words:** ${summary.originalWordCount} | **Summary Words:** ${summary.summaryWordCount} (${summary.compressionRatio}% reduction)

---

## Executive Summary

${summary.summary}

---

## Key Points

${summary.keyPoints.map((pt) => `- ${pt}`).join("\n")}

---

## Main Ideas & Core Concepts

${summary.mainIdeas
  .map(
    (idea) =>
      `### ${idea.title} *(${idea.category || "Core Concept"})*\n${idea.description}\n`
  )
  .join("\n")}
`;
      mimeType = "text/markdown";
    } else {
      content = `DOCUMENT SUMMARY: ${metadata.name}
Length: ${summary.length.toUpperCase()} | Engine: ${summary.engine}
Date: ${new Date(summary.generatedAt).toLocaleString()}

========================================
EXECUTIVE SUMMARY
========================================
${summary.summary}

========================================
KEY POINTS
========================================
${summary.keyPoints.map((pt, i) => `${i + 1}. ${pt}`).join("\n")}

========================================
MAIN IDEAS
========================================
${summary.mainIdeas.map((idea) => `[${idea.category || "Concept"}] ${idea.title}\n${idea.description}\n`).join("\n")}
`;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full space-y-6">
      {/* Top Action Header Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                <Sparkles className="h-3 w-3" />
                {summary.engine === "gemini-ai" ? "Gemini AI Generated" : "Semantic Extracted"}
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                {summary.length} Summary
              </span>
            </div>
            <h2 className="mt-1 text-lg font-bold text-slate-900 truncate" title={metadata.name}>
              {metadata.name}
            </h2>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Copy Button */}
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 hover:text-slate-900 transition"
            >
              {copiedSummary ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span className="text-emerald-700">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-slate-500" />
                  <span>Copy Report</span>
                </>
              )}
            </button>

            {/* Export Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowExportMenu(!showExportMenu)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 hover:text-slate-900 transition"
              >
                <Download className="h-4 w-4 text-slate-500" />
                <span>Export</span>
                <ChevronDown className="h-3 w-3 text-slate-400" />
              </button>

              {showExportMenu && (
                <div className="absolute right-0 mt-1.5 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg z-20">
                  <button
                    type="button"
                    onClick={() => handleDownload("md")}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50"
                  >
                    <FileText className="h-3.5 w-3.5 text-indigo-600" />
                    Markdown (.md)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload("txt")}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50"
                  >
                    <FileText className="h-3.5 w-3.5 text-slate-500" />
                    Plain Text (.txt)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload("json")}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50"
                  >
                    <FileText className="h-3.5 w-3.5 text-emerald-600" />
                    JSON Data (.json)
                  </button>
                </div>
              )}
            </div>

            {/* Start Over Button */}
            <button
              type="button"
              onClick={onStartOver}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Start Over</span>
            </button>
          </div>
        </div>

        {/* Compression & Metric Chips */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <Percent className="h-3.5 w-3.5 text-indigo-500" />
              Reduction Ratio
            </div>
            <div className="mt-1 text-sm font-bold text-slate-900">
              {summary.compressionRatio}% Shorter
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <FileText className="h-3.5 w-3.5 text-slate-400" />
              Summary Length
            </div>
            <div className="mt-1 text-sm font-bold text-slate-900">
              {summary.summaryWordCount} words
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              Reading Time
            </div>
            <div className="mt-1 text-sm font-bold text-slate-900">
              ~{summary.readingTimeMinutes} min read
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <Layers className="h-3.5 w-3.5 text-slate-400" />
              Original Source
            </div>
            <div className="mt-1 text-sm font-bold text-slate-900">
              {summary.originalWordCount} words
            </div>
          </div>
        </div>

        {/* Quick Length Switcher */}
        <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <span className="text-xs font-semibold text-slate-600">
            Switch Summary Detail:
          </span>
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {(["short", "medium", "long"] as SummaryLength[]).map((len) => (
              <button
                key={len}
                type="button"
                onClick={() => onChangeLength(len)}
                disabled={isRegenerating}
                className={`rounded-lg px-3.5 py-1 text-xs font-semibold capitalize transition ${
                  summary.length === len
                    ? "bg-white text-indigo-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                } disabled:opacity-50`}
              >
                {len}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="space-y-6">
        {/* Section 1: Executive Summary */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <BookOpen className="h-4 w-4" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Executive Summary</h3>
          </div>

          <div className="mt-4 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
            {summary.summary}
          </div>
        </div>

        {/* Section 2: Key Points */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <ListOrdered className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Key Points</h3>
                <p className="text-xs text-slate-500">Essential actionable takeaways</p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
              {summary.keyPoints.length} Points
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            {summary.keyPoints.map((point, idx) => (
              <div
                key={idx}
                className="group flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-sm text-slate-800 transition hover:bg-slate-50 hover:border-slate-200"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-bold text-indigo-700 mt-0.5">
                    {idx + 1}
                  </span>
                  <p className="leading-relaxed">{point}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopySingleKeyPoint(point, idx)}
                  className="opacity-0 group-hover:opacity-100 rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition"
                  title="Copy this key point"
                >
                  {copiedKeyPointIndex === idx ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Main Ideas & Core Concepts */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <Lightbulb className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Main Ideas</h3>
                <p className="text-xs text-slate-500">High-level themes and conceptual structure</p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
              {summary.mainIdeas.length} Concepts
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {summary.mainIdeas.map((idea, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-900">{idea.title}</h4>
                    {idea.category && (
                      <span className="inline-flex rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                        {idea.category}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    {idea.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
