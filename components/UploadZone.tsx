"use client";

import React, { useState, useRef, DragEvent, ChangeEvent } from "react";
import { Upload } from "lucide-react";
import { validateFile, formatFileSize, MAX_FILE_SIZE_BYTES } from "@/lib/file-validator";
import { AppError } from "@/lib/types";

interface UploadZoneProps {
  onFileSelected: (file: File) => void;
  onError: (error: AppError) => void;
  isProcessing: boolean;
}

export function UploadZone({ onFileSelected, onError, isProcessing }: UploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    const validation = validateFile({
      name: file.name,
      size: file.size,
      type: file.type,
    });

    if (!validation.valid) {
      onError({
        title: "File Validation Failed",
        message: validation.error || "The selected file is not supported.",
        suggestion: validation.suggestion,
      });
      return;
    }

    onFileSelected(file);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isProcessing) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (isProcessing) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
      // Reset input value so same file can be re-selected if removed
      e.target.value = "";
    }
  };

  const triggerPicker = () => {
    if (!isProcessing && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp"
        onChange={handleInputChange}
        disabled={isProcessing}
        className="hidden"
      />

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative rounded-2xl border border-dashed py-9 transition-colors focus-within:ring-2 focus-within:ring-indigo-600 ${isDragOver ? "border-indigo-600 bg-indigo-100" : "border-slate-400 bg-white hover:border-indigo-500"}`}
      >
        <svg className="mx-auto mb-3" width="132" height="98" viewBox="0 0 132 98" fill="none" aria-hidden="true">
          <ellipse cx="66" cy="88" rx="51" ry="5" fill="#eeedf6"/>
          <g stroke="#292a50" strokeWidth="1.6" strokeLinejoin="round">
            <g transform="rotate(-15 50 52)">
              <rect x="23" y="16" width="54" height="67" rx="5" fill="#ffda89"/>
              <circle cx="38" cy="32" r="6" fill="#fff"/>
              <path d="M23 62l16-15 13 13 8-8 17 16"/>
            </g>
            <g transform="rotate(10 78 50)">
              <path d="M51 13q0-5 5-5h39l14 14v56q0 5-5 5H56q-5 0-5-5Z" fill="#edecff"/>
              <path d="M95 8v14h14M62 26h20m-20 12h36m-36 9h36m-36 9h27m-27 9h33"/>
              <path d="M61 45h30" stroke="#7367ee" strokeWidth="7" opacity=".45"/>
            </g>
          </g>
        </svg>
        <p className="text-lg font-semibold tracking-tight">{isDragOver ? "Release to upload" : "Drop your file here"}</p>
        <p className="mt-1 text-sm text-slate-500">PDF, PNG, JPG or WebP · Up to {formatFileSize(MAX_FILE_SIZE_BYTES)}</p>
        <button type="button" disabled={isProcessing} onClick={triggerPicker}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-5 py-3 text-sm font-semibold text-white shadow-sm after:absolute after:inset-0 hover:bg-indigo-800">
          <Upload size={16} /> Choose file
        </button>
      </div>
    </div>
  );
}
