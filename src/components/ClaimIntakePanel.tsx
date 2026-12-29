"use client";

import React, { useRef } from "react";
import { FileText, Loader2, Pencil, Trash2, Upload } from "lucide-react";
import clsx from "clsx";
import type { UploadSlotId, UploadSlotState } from "@/types/claim";
import { formatBytes } from "@/lib/format";

interface ClaimIntakePanelProps {
  slots: UploadSlotState[];
  onFilesSelected: (slotId: UploadSlotId, files: FileList | null) => void;
  onRemoveFile: (slotId: UploadSlotId, fileId: string) => void;
  onAnalyseClaim: () => void;
  isAnalyzing: boolean;
  analyzeError: string | null;
  layout?: "collapsed" | "full";
  onExpand?: () => void;
  onCancel?: () => void;
  onLoadSampleFiles?: () => void;
  correctionMode?: boolean;
  onToggleCorrectionMode?: () => void;
  correctionsCount?: number;
  onOpenCorrectionLog?: () => void;
}

export function ClaimIntakePanel({
  slots,
  onFilesSelected,
  onRemoveFile,
  onAnalyseClaim,
  isAnalyzing,
  analyzeError,
  layout = "collapsed",
  onExpand,
  onCancel,
  onLoadSampleFiles,
  correctionMode,
  onToggleCorrectionMode,
  correctionsCount = 0,
  onOpenCorrectionLog,
}: ClaimIntakePanelProps) {
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const requiredSlots = slots.filter((s) => s.required);
  const completedRequiredCount = requiredSlots.filter((s) =>
    s.files.some((f) => f.status === "valid" && f.progress === 100)
  ).length;
  const filledSlotCount = slots.filter((s) =>
    s.files.some((f) => f.status === "valid")
  ).length;
  const allRequiredReady = completedRequiredCount === requiredSlots.length;

  const triggerPicker = (slotId: UploadSlotId) => {
    inputRefs.current[slotId]?.click();
  };

  if (layout === "collapsed") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#DCE3EC] bg-[#F8FAFC] px-3.5 py-2 text-[13px] shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex items-center gap-2 text-[#334155]">
          <FileText className="h-4 w-4 text-[#475569] shrink-0" />
          <span className="font-medium text-[#1E293B] tabular-nums">
            {filledSlotCount} {filledSlotCount === 1 ? "file" : "files"} added
          </span>
          <span aria-hidden="true" className="text-[#94A3B8]">
            ·
          </span>
          <button
            type="button"
            onClick={onExpand}
            className="font-medium text-[#1D4ED8] underline underline-offset-2 hover:text-[#1E40AF]"
          >
            Change
          </button>
          {isAnalyzing && (
            <span className="ml-2 inline-flex items-center gap-1.5 text-[12px] text-[#64748B]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Checking files…
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-[12.5px]">
          {correctionsCount > 0 && onOpenCorrectionLog && (
            <button
              type="button"
              onClick={onOpenCorrectionLog}
              className="font-medium text-[#475569] hover:text-[#0F172A] underline underline-offset-2"
            >
              {correctionsCount} {correctionsCount === 1 ? "change" : "changes"} saved
            </button>
          )}
          {onToggleCorrectionMode && (
            <button
              type="button"
              aria-pressed={correctionMode}
              onClick={onToggleCorrectionMode}
              className={clsx(
                "inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-medium transition-colors",
                correctionMode
                  ? "bg-[#1D4ED8] text-white"
                  : "text-[#334155] hover:bg-[#E2E8F0]/70 hover:text-[#0F172A]"
              )}
            >
              <Pencil className="h-3.5 w-3.5" />
              {correctionMode ? "Done fixing" : "Fix a mistake"}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <section
      aria-labelledby="intake-full-heading"
      className="mx-auto max-w-[960px] px-4 md:px-6 py-6"
    >
      <div className="rounded-lg border border-[#DCE3EC] bg-white p-5 md:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2
              id="intake-full-heading"
              className="text-[18px] font-bold tracking-tight text-[#0F172A]"
            >
              Claim files
            </h2>
            <p className="mt-1 text-[13px] text-[#475569]">
              Add the damage photos, policy, police report, and garage invoice. We&apos;ll flag anything unreadable right away.
            </p>
          </div>
          <div className="flex items-center gap-4 text-[13px]">
            {onLoadSampleFiles && (
              <button
                type="button"
                onClick={onLoadSampleFiles}
                className="text-[#475569] hover:text-[#0F172A] underline underline-offset-4"
              >
                Use sample files
              </button>
            )}
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="text-[#1D4ED8] hover:underline font-medium"
              >
                Back to evidence
              </button>
            )}
          </div>
        </div>

        <div className="divide-y divide-[#E2E8F0]">
          {slots.map((slot) => {
            const validFiles = slot.files.filter((f) => f.status === "valid");
            const hasError = slot.files.some((f) => f.status === "error");
            const isComplete = validFiles.length > 0 && !hasError;

            return (
              <div
                key={slot.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onFilesSelected(slot.id, e.dataTransfer.files);
                }}
                className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <input
                  ref={(el) => {
                    inputRefs.current[slot.id] = el;
                  }}
                  type="file"
                  className="sr-only"
                  accept={slot.accept}
                  multiple={slot.multiple}
                  aria-label={`Upload ${slot.label}`}
                  onChange={(e) => {
                    onFilesSelected(slot.id, e.target.files);
                    e.target.value = "";
                  }}
                />

                <div className="sm:w-[230px] shrink-0">
                  <div className="text-[13.5px] font-semibold text-[#0F172A]">
                    {slot.label}
                    {!slot.required && (
                      <span className="ml-1.5 text-[12px] font-normal text-[#64748B]">
                        (optional)
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[12px] text-[#64748B]">
                    {slot.acceptLabel}
                  </div>
                  {slot.required && !isComplete && !hasError && (
                    <div className="mt-1 text-[12px] font-medium text-[#B45309]">
                      Still needed
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  {slot.files.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => triggerPicker(slot.id)}
                      className="inline-flex items-center gap-2 text-[13px] font-medium text-[#1D4ED8] hover:underline"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Choose {slot.multiple ? "files" : "a file"} or drop here
                    </button>
                  ) : (
                    <div className="space-y-1.5">
                      {slot.files.map((file) => (
                        <div key={file.id} className="space-y-1">
                          <div className="flex items-center justify-between gap-3 text-[13px]">
                            <div className="min-w-0 flex items-center gap-2.5">
                              {file.previewUrl || file.objectUrl ? (
                                <img
                                  src={file.objectUrl ?? file.previewUrl}
                                  alt={file.name}
                                  className="h-8 w-10 shrink-0 rounded object-cover border border-[#DCE3EC]"
                                />
                              ) : null}
                              <div className="min-w-0">
                                <span className="text-[#0F172A] break-all">
                                  {file.name}
                                </span>
                                <span className="ml-2 font-mono text-[11.5px] text-[#64748B] tabular-nums">
                                  {formatBytes(file.sizeBytes)}
                                </span>
                                {file.status === "uploading" && (
                                  <span className="ml-2 text-[12px] text-[#B45309]">
                                    Adding ({file.progress}%)
                                  </span>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              aria-label={`Remove ${file.name}`}
                              onClick={() => onRemoveFile(slot.id, file.id)}
                              className="shrink-0 p-1 text-[#64748B] hover:text-[#DC2626]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          {file.errorMessage && (
                            <p className="text-[12px] text-[#DC2626]">
                              {file.errorMessage}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {slot.files.length > 0 && (
                  <button
                    type="button"
                    onClick={() => triggerPicker(slot.id)}
                    className="shrink-0 self-start rounded border border-[#CBD5E1] bg-white px-2.5 py-1 text-[12px] font-medium text-[#1E293B] hover:bg-[#F8FAFC]"
                  >
                    {slot.multiple ? "Add or replace" : "Replace"}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] pt-4">
          <div className="text-[13px] text-[#475569] tabular-nums">
            <span>
              {completedRequiredCount} of {requiredSlots.length} required files ready
            </span>
            {analyzeError && (
              <p role="alert" className="mt-1 text-[12.5px] text-[#DC2626]">
                {analyzeError}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={!allRequiredReady || isAnalyzing}
            onClick={onAnalyseClaim}
            className={clsx(
              "inline-flex items-center justify-center gap-2 rounded-md px-5 py-2 text-[13px] font-semibold transition-colors",
              allRequiredReady && !isAnalyzing
                ? "bg-[#183868] text-white hover:bg-[#13294B]"
                : "bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed"
            )}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Checking…
              </>
            ) : (
              "Check again"
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
