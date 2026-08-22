"use client";

import React, { useState, useRef, DragEvent, ChangeEvent } from "react";
import { UploadCloud, FileText, Image as ImageIcon, Sparkles, AlertTriangle } from "lucide-react";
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
        onClick={triggerPicker}
        className={`group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center cursor-pointer transition-all duration-200 ${
          isDragOver
            ? "border-indigo-600 bg-indigo-50/70 scale-[0.99] shadow-inner"
            : "border-slate-300 bg-white hover:border-indigo-400 hover:bg-slate-50/80 shadow-sm"
        } ${isProcessing ? "opacity-60 cursor-not-allowed pointer-events-none" : ""}`}
      >
        {/* Upload Icon Circle */}
        <div
          className={`flex h-16 w-16 items-center justify-center rounded-2xl transition-transform duration-200 ${
            isDragOver
              ? "bg-indigo-600 text-white scale-110 shadow-md shadow-indigo-300"
              : "bg-indigo-50 text-indigo-600 group-hover:scale-105 group-hover:bg-indigo-100"
          }`}
        >
          <UploadCloud className="h-8 w-8" />
        </div>

        {/* Action Title */}
        <h3 className="mt-5 text-base sm:text-lg font-semibold text-slate-900">
          {isDragOver ? "Drop your document here" : "Upload your PDF or Image"}
        </h3>

        <p className="mt-1.5 text-sm text-slate-500 max-w-md">
          Drag and drop your file here, or{" "}
          <span className="font-semibold text-indigo-600 underline decoration-indigo-300 underline-offset-2">
            browse from your device
          </span>
        </p>

        {/* Supported Types Badges */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-1 text-xs font-medium text-slate-700">
            <FileText className="h-3.5 w-3.5 text-red-500" />
            PDF (.pdf)
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-1 text-xs font-medium text-slate-700">
            <ImageIcon className="h-3.5 w-3.5 text-blue-500" />
            PNG (.png)
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-1 text-xs font-medium text-slate-700">
            <ImageIcon className="h-3.5 w-3.5 text-emerald-500" />
            JPG / JPEG (.jpg)
          </div>
          <span className="text-xs text-slate-400">| Max {formatFileSize(MAX_FILE_SIZE_BYTES)}</span>
        </div>
      </div>
    </div>
  );
}
