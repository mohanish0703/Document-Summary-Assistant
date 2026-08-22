"use client";

import React, { useState } from "react";
import { Header } from "@/components/Header";
import { UploadZone } from "@/components/UploadZone";
import { SampleDocumentLoader } from "@/components/SampleDocumentLoader";
import { FilePreviewCard } from "@/components/FilePreviewCard";
import { ProcessingState } from "@/components/ProcessingState";
import { ResultsView } from "@/components/ResultsView";
import { ErrorAlert } from "@/components/ErrorAlert";
import {
  FileMetadata,
  ExtractionResult,
  SummaryResult,
  SummaryLength,
  AppError,
} from "@/lib/types";
import { SAMPLE_DOCUMENTS } from "@/lib/sample-data";
import { Sparkles, ShieldCheck, Zap, Layers } from "lucide-react";

export default function Home() {
  const [appState, setAppState] = useState<
    "idle" | "extracting" | "file-ready" | "summarizing" | "results"
  >("idle");

  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [metadata, setMetadata] = useState<FileMetadata | null>(null);
  const [extraction, setExtraction] = useState<ExtractionResult | null>(null);
  const [summary, setSummary] = useState<SummaryResult | null>(null);
  const [selectedLength, setSelectedLength] = useState<SummaryLength>("medium");
  const [error, setError] = useState<AppError | null>(null);

  // File Upload and Text Extraction Handler
  const handleFileSelected = async (file: File) => {
    setError(null);
    setCurrentFile(file);
    setAppState("extracting");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/extract", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to extract text from the uploaded document."
        );
      }

      setMetadata(data.metadata);
      setExtraction(data.extraction);
      setAppState("file-ready");
    } catch (err: any) {
      console.error("[Upload Handler Error]", err);
      setError({
        title: "Document Extraction Error",
        message:
          err?.message ||
          "Could not read content from this file. Please ensure it is a valid, uncorrupted PDF or clear image.",
        suggestion:
          "If uploading a scanned PDF, try saving it as a high-resolution PNG or JPG image for OCR processing.",
      });
      setAppState("idle");
    }
  };

  // Pre-loaded Sample Loader Handler
  const handleLoadSample = (
    sampleType: "research-pdf" | "tech-image" | "executive-memo"
  ) => {
    setError(null);
    const sample = SAMPLE_DOCUMENTS[sampleType];
    if (sample) {
      setCurrentFile(null);
      setMetadata(sample.metadata);
      setExtraction(sample.extraction);
      setAppState("file-ready");
    }
  };

  // Summary Generation Handler
  const handleGenerateSummary = async (targetLength: SummaryLength = selectedLength) => {
    if (!extraction?.text) {
      setError({
        title: "No Text Available",
        message: "No extractable text was found to summarize.",
        suggestion: "Please upload a document with readable content.",
      });
      return;
    }

    setError(null);
    setAppState("summarizing");

    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: extraction.text,
          length: targetLength,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to generate intelligent summary."
        );
      }

      setSummary(data.summary);
      setAppState("results");
    } catch (err: any) {
      console.error("[Summarize Handler Error]", err);
      setError({
        title: "Summarization Failed",
        message:
          err?.message ||
          "An error occurred while synthesizing the document insights.",
        suggestion: "Please try again or select a different summary length.",
      });
      setAppState("file-ready");
    }
  };

  // Switch length from Results view
  const handleChangeLengthInResults = async (newLength: SummaryLength) => {
    setSelectedLength(newLength);
    await handleGenerateSummary(newLength);
  };

  // Start Over / Reset State
  const handleStartOver = () => {
    setAppState("idle");
    setCurrentFile(null);
    setMetadata(null);
    setExtraction(null);
    setSummary(null);
    setSelectedLength("medium");
    setError(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900">
      <Header />

      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-4xl">
          {/* Global Error Alert */}
          {error && (
            <div className="mb-6">
              <ErrorAlert
                error={error}
                onDismiss={() => setError(null)}
                onRetry={
                  appState === "file-ready"
                    ? () => handleGenerateSummary()
                    : undefined
                }
              />
            </div>
          )}

          {/* STATE 1: Landing / Upload Zone */}
          {appState === "idle" && (
            <div className="space-y-6">
              {/* Hero Banner */}
              <div className="text-center sm:text-left">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-700/10 mb-3">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                  AI & OCR Powered Document Synthesis
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                  Document Summary Assistant
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                  Upload any PDF or image document and turn dense pages into
                  structured executive summaries, actionable key takeaways, and
                  core conceptual insights.
                </p>
              </div>

              {/* Upload Zone */}
              <UploadZone
                onFileSelected={handleFileSelected}
                onError={(err) => setError(err)}
                isProcessing={false}
              />

              {/* Quick Sample Loader */}
              <SampleDocumentLoader
                onLoadSample={handleLoadSample}
                disabled={false}
              />

              {/* Value Proposition Highlights */}
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-200/80">
                <div className="flex items-start gap-3 rounded-xl bg-white p-4 border border-slate-200/60 shadow-xs">
                  <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                    <Zap className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      Dual Extraction Pipeline
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Native PDF text extraction and robust OCR for PNG/JPG images.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl bg-white p-4 border border-slate-200/60 shadow-xs">
                  <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                    <Layers className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      Multi-Tier Synthesis
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Short, Medium, and Long summaries with bullet points & themes.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl bg-white p-4 border border-slate-200/60 shadow-xs">
                  <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      Zero-Setup Reliability
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Built-in semantic engine ensures 100% testability with zero API keys required.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STATE 2: Processing (Extraction or Summarization) */}
          {(appState === "extracting" || appState === "summarizing") && (
            <div className="space-y-4">
              <ProcessingState
                currentStage={
                  appState === "extracting" ? "extracting" : "summarizing"
                }
                documentType={metadata?.documentType || "pdf"}
              />
            </div>
          )}

          {/* STATE 3: File Ready / Preview & Length Selector */}
          {appState === "file-ready" && metadata && extraction && (
            <div className="space-y-4">
              <FilePreviewCard
                file={currentFile}
                metadata={metadata}
                extraction={extraction}
                selectedLength={selectedLength}
                onLengthChange={(len) => setSelectedLength(len)}
                onGenerateSummary={() => handleGenerateSummary(selectedLength)}
                onRemoveFile={handleStartOver}
                onReplaceFile={handleStartOver}
                isProcessing={false}
              />
            </div>
          )}

          {/* STATE 4: Results Display */}
          {appState === "results" && metadata && extraction && summary && (
            <ResultsView
              metadata={metadata}
              extraction={extraction}
              summary={summary}
              onStartOver={handleStartOver}
              onChangeLength={handleChangeLengthInResults}
              isRegenerating={false}
            />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-4xl px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            <strong>Document Summary Assistant</strong> — Software Engineering Technical Assessment
          </span>
          <span className="text-slate-400">
            Powered by Next.js, PDF.js, Tesseract.js & Google GenAI
          </span>
        </div>
      </footer>
    </div>
  );
}
