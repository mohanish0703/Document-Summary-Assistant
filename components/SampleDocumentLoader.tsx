"use client";

import React from "react";
import { Sparkles, FileText, Image as ImageIcon, Briefcase } from "lucide-react";

interface SampleDocumentLoaderProps {
  onLoadSample: (sampleType: "research-pdf" | "tech-image" | "executive-memo") => void;
  disabled: boolean;
}

export function SampleDocumentLoader({ onLoadSample, disabled }: SampleDocumentLoaderProps) {
  return (
    <div className="mt-8 rounded-2xl border border-slate-200/90 bg-white/60 p-5 shadow-xs">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
        <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
        Quick Test with Pre-Loaded Samples
      </div>
      <p className="mt-1 text-xs text-slate-500">
        Evaluate extraction & summarization instantly with pre-verified test documents:
      </p>

      <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => onLoadSample("research-pdf")}
          disabled={disabled}
          className="group flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:shadow-xs disabled:opacity-50 disabled:pointer-events-none"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 group-hover:bg-red-100">
            <FileText className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-800 group-hover:text-indigo-900 truncate">
              Research Paper
            </div>
            <div className="text-[11px] text-slate-500">PDF • AI in Healthcare</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onLoadSample("tech-image")}
          disabled={disabled}
          className="group flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:shadow-xs disabled:opacity-50 disabled:pointer-events-none"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-100">
            <ImageIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-800 group-hover:text-indigo-900 truncate">
              Infographic (OCR)
            </div>
            <div className="text-[11px] text-slate-500">PNG • Cloud Architecture</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onLoadSample("executive-memo")}
          disabled={disabled}
          className="group flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:shadow-xs disabled:opacity-50 disabled:pointer-events-none"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100">
            <Briefcase className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-800 group-hover:text-indigo-900 truncate">
              Executive Brief
            </div>
            <div className="text-[11px] text-slate-500">PDF • Renewable Energy</div>
          </div>
        </button>
      </div>
    </div>
  );
}
