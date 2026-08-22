"use client";

import React from "react";
import { FileText, Sparkles, Cpu, Scan, CheckCircle2 } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        {/* Brand & Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white shadow-sm shadow-indigo-200">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                Document Summary Assistant
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                <CheckCircle2 className="h-3 w-3" />
                Production Ready
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">
              Intelligent PDF Extraction, High-Accuracy OCR & Multi-Length Summarization
            </p>
          </div>
        </div>

        {/* Feature Badges */}
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-2 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700">
              <FileText className="h-3.5 w-3.5 text-indigo-600" />
              PDF Parser
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700">
              <Scan className="h-3.5 w-3.5 text-indigo-600" />
              OCR Engine
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-indigo-700 font-medium">
              <Cpu className="h-3.5 w-3.5 text-indigo-600" />
              AI Summarizer
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
