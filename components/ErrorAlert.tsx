"use client";

import React from "react";
import { AlertCircle, X, HelpCircle } from "lucide-react";
import { AppError } from "@/lib/types";

interface ErrorAlertProps {
  error: AppError;
  onDismiss: () => void;
  onRetry?: () => void;
}

export function ErrorAlert({ error, onDismiss, onRetry }: ErrorAlertProps) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-red-200 bg-red-50/90 p-4 text-red-900 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-lg bg-red-100 p-1.5 text-red-600">
          <AlertCircle className="h-5 w-5" />
        </div>

        <div className="flex-1">
          <h3 className="text-sm font-semibold text-red-800">{error.title}</h3>
          <p className="mt-1 text-sm text-red-700">{error.message}</p>

          {error.suggestion && (
            <div className="mt-2.5 flex items-start gap-1.5 rounded-lg bg-white/70 p-2 text-xs font-medium text-red-900 ring-1 ring-red-200">
              <HelpCircle className="h-4 w-4 shrink-0 text-red-500 mt-0.5" />
              <span>{error.suggestion}</span>
            </div>
          )}

          {onRetry && (
            <div className="mt-3">
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-red-700 transition"
              >
                Try Again
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="rounded-lg p-1 text-red-400 hover:bg-red-100 hover:text-red-600 transition"
          aria-label="Dismiss error"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
