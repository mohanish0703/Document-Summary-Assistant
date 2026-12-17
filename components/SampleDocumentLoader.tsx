"use client";

import React from "react";
import { ArrowUpRight, FileText, Image as ImageIcon } from "lucide-react";

interface SampleDocumentLoaderProps {
  onLoadSample: (sampleType: "research-pdf" | "tech-image" | "executive-memo") => void;
  disabled: boolean;
}

export function SampleDocumentLoader({ onLoadSample, disabled }: SampleDocumentLoaderProps) {
  const samples = [
    ["research-pdf", "AI in healthcare", "PDF"],
    ["tech-image", "Cloud architecture", "PNG"],
    ["executive-memo", "Renewable energy", "PDF"],
  ] as const;

  return (
    <section className="mt-8 text-left">
      <h2 className="mb-2 text-sm font-semibold">Try a sample</h2>
      <div className="grid divide-y divide-black/10 border-y border-black/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {samples.map(([id, title, format]) => {
          const Icon = format === "PNG" ? ImageIcon : FileText;
          return (
            <button key={id} type="button" disabled={disabled} onClick={() => onLoadSample(id)}
              className="flex items-center gap-3 p-3 text-left text-sm hover:bg-white hover:text-indigo-700">
              <Icon size={18} className="shrink-0 text-indigo-700" />
              <span>{title}<small className="block text-slate-500">{format}</small></span>
              <ArrowUpRight size={15} className="ml-auto shrink-0" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
