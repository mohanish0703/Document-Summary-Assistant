"use client";

import React, { useEffect, useState } from "react";
import {
  FileSearch,
  ScanText,
  BrainCircuit,
  Sparkles,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { ProcessingStep } from "@/lib/types";

interface ProcessingStateProps {
  currentStage: "extracting" | "summarizing";
  documentType: "pdf" | "image";
}

export function ProcessingState({
  currentStage,
  documentType,
}: ProcessingStateProps) {
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const steps: ProcessingStep[] = [
    {
      id: "reading",
      label: "Reading document buffer",
      description: `Loading ${
        documentType === "pdf" ? "PDF structure" : "raw image pixels"
      } into memory`,
      status: activeStepIndex > 0 ? "completed" : "in-progress",
    },
    {
      id: "extracting",
      label:
        documentType === "pdf"
          ? "Extracting PDF text layer"
          : "Running Optical Character Recognition (OCR)",
      description:
        documentType === "pdf"
          ? "Parsing characters, font glyphs & page layouts"
          : "Tesseract OCR recognizing characters and words",
      status:
        activeStepIndex > 1
          ? "completed"
          : activeStepIndex === 1
          ? "in-progress"
          : "waiting",
    },
    {
      id: "analyzing",
      label: "Analyzing content & key concepts",
      description: "Evaluating semantic density, structure & key themes",
      status:
        activeStepIndex > 2
          ? "completed"
          : activeStepIndex === 2
          ? "in-progress"
          : "waiting",
    },
    {
      id: "summarizing",
      label: "Generating structured summary",
      description: "Synthesizing executive summary, key points & main ideas",
      status: activeStepIndex === 3 ? "in-progress" : "waiting",
    },
  ];

  useEffect(() => {
    if (currentStage === "extracting") {
      setActiveStepIndex(0);
      const t1 = setTimeout(() => setActiveStepIndex(1), 600);
      return () => clearTimeout(t1);
    } else if (currentStage === "summarizing") {
      setActiveStepIndex(2);
      const t2 = setTimeout(() => setActiveStepIndex(3), 700);
      return () => clearTimeout(t2);
    }
  }, [currentStage]);

  return (
    <div className="w-full rounded-2xl border border-indigo-100 bg-white p-6 sm:p-8 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Processing Document
          </h3>
          <p className="text-xs text-slate-500">
            Please wait while our intelligent pipeline analyzes your document...
          </p>
        </div>
      </div>

      {/* Steps List */}
      <div className="mt-8 space-y-4">
        {steps.map((step, idx) => {
          const isCompleted = step.status === "completed";
          const isInProgress = step.status === "in-progress";

          return (
            <div
              key={step.id}
              className={`flex items-start gap-3.5 rounded-xl p-3.5 transition-all ${
                isInProgress
                  ? "bg-indigo-50/70 border border-indigo-200/80 shadow-xs"
                  : isCompleted
                  ? "bg-slate-50/60 border border-slate-100"
                  : "opacity-40 border border-transparent"
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {isCompleted ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                ) : isInProgress ? (
                  <Loader2 className="h-5 w-5 text-indigo-600 animate-spin" />
                ) : (
                  <div className="h-5 w-5 rounded-full border-2 border-slate-300" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-semibold ${
                      isInProgress
                        ? "text-indigo-950"
                        : isCompleted
                        ? "text-slate-800"
                        : "text-slate-500"
                    }`}
                  >
                    {step.label}
                  </span>
                  {isInProgress && (
                    <span className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider animate-pulse">
                      Active
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
