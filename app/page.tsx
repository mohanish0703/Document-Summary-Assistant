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
    <div className="min-h-screen bg-[#f8f7f2] font-sans text-[#202838]">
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
            <section className="mx-auto max-w-[720px] text-center">
              <h1 className="font-serif text-[clamp(38px,6vw,64px)] leading-tight tracking-[-0.045em]">
                Summarize a <em className="text-indigo-700">document</em>
              </h1>
              <p className="mx-auto mb-8 mt-3 max-w-md text-[16px] leading-6 text-slate-600">
                Upload a PDF or image, review the extracted text, then choose how detailed your summary should be.
              </p>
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
            </section>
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
    </div>
  );
}
