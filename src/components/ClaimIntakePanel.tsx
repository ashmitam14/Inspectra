"use client";

import React, { useRef } from "react";
import {
  CheckCircle2,
  FileText,
  ImagePlus,
  AlertCircle,
  ArrowRight,
  Upload,
  RefreshCw,
  Trash2,
  Loader2,
  FolderOpen,
} from "lucide-react";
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
  layout?: "rail" | "full";
  onLoadSampleFiles?: () => void;
}

export function ClaimIntakePanel({
  slots,
  onFilesSelected,
  onRemoveFile,
  onAnalyseClaim,
  isAnalyzing,
  analyzeError,
  layout = "rail",
  onLoadSampleFiles,
}: ClaimIntakePanelProps) {
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const requiredSlots = slots.filter((s) => s.required);
  const completedRequiredCount = requiredSlots.filter((s) =>
    s.files.some((f) => f.status === "valid" && f.progress === 100)
  ).length;
  const allRequiredReady = completedRequiredCount === requiredSlots.length;
  const progressPct = (completedRequiredCount / requiredSlots.length) * 100;

  const triggerPicker = (slotId: UploadSlotId) => {
    inputRefs.current[slotId]?.click();
  };

  if (layout === "full") {
    return (
      <section
        aria-labelledby="intake-full-heading"
        className="mx-auto max-w-[1160px] p-4 md:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-4">
          <div>
            <div className="inline-flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-wider text-ink-subtle mb-1">
              <FolderOpen className="h-3.5 w-3.5 text-ink" />
              Physical Case File · Screen 1
            </div>
            <h2
              id="intake-full-heading"
              className="text-[20px] font-bold text-ink tracking-tight"
            >
              Claim Intake & Document Verification
            </h2>
            <p className="text-[13px] text-ink-muted mt-0.5">
              Attach all 4 required case-file documents to enable automated evidence cross-checking. Unsupported or unreadable files are flagged immediately.
            </p>
          </div>
          {onLoadSampleFiles && (
            <button
              type="button"
              onClick={onLoadSampleFiles}
              className="rounded-md border border-rule bg-paper px-3 py-1.5 text-[12.5px] font-medium text-ink hover:bg-canvas transition-colors"
            >
              Restore Sample Case Files
            </button>
          )}
        </div>

        {/* Folder-tabbed physical case file container */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {slots.map((slot, idx) => {
            const validFiles = slot.files.filter((f) => f.status === "valid");
            const hasError = slot.files.some((f) => f.status === "error");
            const isComplete = validFiles.length > 0;
            const firstFile = slot.files[0];

            return (
              <div
                key={slot.id}
                className="flex flex-col"
              >
                {/* Physical folder tab lip */}
                <div className="flex items-center justify-between">
                  <div
                    className={clsx(
                      "inline-flex items-center gap-1.5 rounded-t-md border border-b-0 px-3 py-1 text-[11px] font-semibold tracking-wide uppercase",
                      hasError
                        ? "border-accent-red-border bg-accent-red-soft text-accent-red"
                        : isComplete
                          ? "border-accent-green-border bg-accent-green-soft text-accent-green"
                          : "border-rule bg-[#ECEFF3] text-ink-muted"
                    )}
                  >
                    <span className="font-mono tabular-nums">
                      TAB 0{idx + 1}
                    </span>
                    <span>·</span>
                    <span>{slot.required ? "Required" : "Optional"}</span>
                  </div>
                </div>

                {/* Folder body */}
                <div
                  className={clsx(
                    "flex-1 rounded-b-md rounded-tr-md border bg-paper p-4 flex flex-col justify-between gap-3 transition-colors",
                    hasError
                      ? "border-accent-red-border"
                      : isComplete
                        ? "border-rule"
                        : "border-dashed border-[#B8C4D0]"
                  )}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onFilesSelected(slot.id, e.dataTransfer.files);
                  }}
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

                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-[14px] font-semibold text-ink">
                          {slot.label}
                          {slot.required && (
                            <span className="text-accent-red ml-0.5">*</span>
                          )}
                        </h3>
                        <p className="text-[11.5px] text-ink-subtle">
                          {slot.acceptLabel}
                        </p>
                      </div>
                      {hasError ? (
                        <AlertCircle className="h-4.5 w-4.5 shrink-0 text-accent-red" />
                      ) : isComplete ? (
                        <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-accent-green" />
                      ) : null}
                    </div>

                    {slot.files.length === 0 ? (
                      <button
                        type="button"
                        onClick={() => triggerPicker(slot.id)}
                        className="w-full rounded-md border border-dashed border-[#C5CFD9] bg-canvas px-3 py-6 flex flex-col items-center justify-center gap-1.5 text-ink-muted hover:border-ink hover:text-ink transition-colors"
                      >
                        <Upload className="h-5 w-5" />
                        <span className="text-[12.5px] font-medium">
                          Click or drop file here
                        </span>
                      </button>
                    ) : (
                      <div className="space-y-2">
                        {slot.files.map((file) => (
                          <div
                            key={file.id}
                            className={clsx(
                              "rounded border p-2.5 text-[12px]",
                              file.status === "error"
                                ? "border-accent-red-border bg-accent-red-soft"
                                : "border-rule bg-canvas"
                            )}
                          >
                            <div className="flex items-center gap-2.5">
                              {file.previewUrl || file.objectUrl ? (
                                <img
                                  src={file.objectUrl ?? file.previewUrl}
                                  alt={file.name}
                                  className="h-10 w-12 shrink-0 rounded object-cover border border-rule bg-white"
                                />
                              ) : (
                                <div
                                  className={clsx(
                                    "flex h-10 w-9 shrink-0 items-center justify-center rounded border",
                                    file.status === "error"
                                      ? "border-accent-red-border bg-white text-accent-red"
                                      : "border-accent-red-border bg-white text-accent-red"
                                  )}
                                >
                                  <FileText className="h-4 w-4" />
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="truncate font-medium text-ink">
                                  {file.name}
                                </div>
                                <div className="flex items-center gap-2 text-[11px] text-ink-subtle tabular-nums">
                                  <span>{formatBytes(file.sizeBytes)}</span>
                                  <span>·</span>
                                  <span
                                    className={clsx(
                                      "font-semibold",
                                      file.status === "error"
                                        ? "text-accent-red"
                                        : file.progress < 100
                                          ? "text-accent-amber"
                                          : "text-accent-green"
                                    )}
                                  >
                                    {file.status === "error"
                                      ? "Validation failed"
                                      : file.progress < 100
                                        ? `Uploading ${file.progress}%`
                                        : "Verified"}
                                  </span>
                                </div>
                              </div>
                              <button
                                type="button"
                                aria-label={`Remove ${file.name}`}
                                onClick={() => onRemoveFile(slot.id, file.id)}
                                className="rounded p-1 text-ink-subtle hover:bg-white hover:text-accent-red"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            {/* Per-file progress bar */}
                            <div className="mt-2 h-1.5 w-full rounded-full bg-rule overflow-hidden">
                              <div
                                className={clsx(
                                  "h-full transition-all duration-300",
                                  file.status === "error"
                                    ? "bg-accent-red"
                                    : file.progress === 100
                                      ? "bg-accent-green"
                                      : "bg-accent-amber"
                                )}
                                style={{ width: `${file.status === "error" ? 100 : file.progress}%` }}
                              />
                            </div>
                            {file.errorMessage && (
                              <p className="mt-1.5 text-[11px] font-medium text-accent-red">
                                {file.errorMessage}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {firstFile && (
                    <div className="flex items-center justify-end gap-2 pt-1 border-t border-rule">
                      <button
                        type="button"
                        onClick={() => triggerPicker(slot.id)}
                        className="inline-flex items-center gap-1 rounded border border-rule bg-paper px-2.5 py-1 text-[11.5px] font-medium text-ink hover:bg-canvas"
                      >
                        <RefreshCw className="h-3 w-3" />
                        {slot.multiple ? "Add / Replace" : "Replace"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer progress & CTA */}
        <div className="rounded-md border border-rule bg-paper p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 space-y-1.5">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="font-semibold text-ink tabular-nums">
                {completedRequiredCount} / {requiredSlots.length} required files uploaded
              </span>
              <span
                className={clsx(
                  "text-[12px] font-semibold",
                  allRequiredReady ? "text-accent-green" : "text-accent-amber"
                )}
              >
                {allRequiredReady ? "Ready to analyse" : "Missing required files"}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-rule overflow-hidden">
              <div
                className={clsx(
                  "h-full transition-all duration-300",
                  allRequiredReady ? "bg-accent-green" : "bg-accent-amber"
                )}
                style={{ width: `${progressPct}%` }}
              />
            </div>
            {analyzeError && (
              <p role="alert" className="text-[12px] font-medium text-accent-red">
                {analyzeError}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={!allRequiredReady || isAnalyzing}
            onClick={onAnalyseClaim}
            className={clsx(
              "inline-flex items-center justify-center gap-2 rounded-md px-5 py-2.5 text-[13.5px] font-semibold transition-colors shrink-0",
              allRequiredReady && !isAnalyzing
                ? "bg-accent-green text-white hover:bg-[#16684A]"
                : "bg-[#CBD5E1] text-[#64748B] cursor-not-allowed"
            )}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analysing Evidence…
              </>
            ) : (
              <>
                Analyse Claim
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </section>
    );
  }

  // Compact vertical rail matching the Evidence Desk reference layout
  return (
    <section
      aria-labelledby="intake-rail-heading"
      className="flex flex-col rounded-md border border-rule bg-paper overflow-hidden"
    >
      {/* Folder header */}
      <div className="flex items-center gap-2 px-3 py-2.5 bg-accent-green-soft border-b border-accent-green-border">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-green" />
        <span className="flex h-5 w-5 items-center justify-center rounded-full border border-accent-green text-[11px] font-bold text-accent-green tabular-nums bg-white">
          1
        </span>
        <h2
          id="intake-rail-heading"
          className="text-[13.5px] font-bold text-ink tracking-tight"
        >
          Claim Intake
        </h2>
      </div>

      {/* Upload slots */}
      <div className="flex-1 divide-y divide-rule px-2.5 py-1">
        {slots.map((slot) => {
          const validFiles = slot.files.filter((f) => f.status === "valid");
          const errorFile = slot.files.find((f) => f.status === "error");
          const primaryFile = validFiles[0] ?? errorFile;
          const isComplete = validFiles.length > 0 && !errorFile;
          const totalSize = validFiles.reduce((acc, f) => acc + f.sizeBytes, 0);

          return (
            <div
              key={slot.id}
              className="py-2.5"
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onFilesSelected(slot.id, e.dataTransfer.files);
              }}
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

              {slot.required ? (
                <div className="flex items-start gap-2">
                  {/* Status dot icon */}
                  <div className="mt-1 shrink-0">
                    {errorFile ? (
                      <AlertCircle className="h-4 w-4 text-accent-red" />
                    ) : isComplete ? (
                      <CheckCircle2 className="h-4 w-4 text-accent-green" />
                    ) : (
                      <div className="h-4 w-4 rounded-full border-2 border-[#B8C4D0]" />
                    )}
                  </div>

                  {/* Thumbnail / PDF icon */}
                  <div className="shrink-0">
                    {slot.id === "damage_photos" && primaryFile?.previewUrl ? (
                      <img
                        src={primaryFile.objectUrl ?? primaryFile.previewUrl}
                        alt="Damage photo preview"
                        className="h-11 w-12 rounded border border-rule object-cover bg-canvas"
                      />
                    ) : (
                      <div className="flex h-11 w-10 flex-col items-center justify-center rounded border border-rule bg-canvas">
                        <span className="rounded-sm bg-accent-red px-1 py-0.5 text-[8.5px] font-bold tracking-wide text-white leading-none">
                          PDF
                        </span>
                        <FileText className="mt-0.5 h-3.5 w-3.5 text-ink-subtle" />
                      </div>
                    )}
                  </div>

                  {/* Metadata */}
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] font-semibold text-ink leading-tight">
                      {slot.label}
                      <span className="text-accent-red ml-0.5">*</span>
                    </div>
                    <div className="truncate text-[11px] text-ink-subtle tabular-nums mt-0.5">
                      {primaryFile
                        ? slot.multiple
                          ? `${validFiles.length} ${validFiles.length === 1 ? "file" : "files"} · ${formatBytes(totalSize)}`
                          : `${primaryFile.name} · ${formatBytes(primaryFile.sizeBytes)}`
                        : "No file attached"}
                    </div>

                    {/* Progress bar */}
                    {primaryFile && primaryFile.progress < 100 && (
                      <div className="mt-1 h-1 w-full rounded-full bg-rule overflow-hidden">
                        <div
                          className="h-full bg-accent-amber transition-all"
                          style={{ width: `${primaryFile.progress}%` }}
                        />
                      </div>
                    )}

                    {/* Error message */}
                    {errorFile?.errorMessage && (
                      <div className="mt-1 text-[10.5px] font-medium text-accent-red leading-snug">
                        {errorFile.errorMessage}
                      </div>
                    )}

                    <div className="mt-1.5 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => triggerPicker(slot.id)}
                        className="rounded border border-rule bg-paper px-2 py-0.5 text-[11px] font-medium text-ink hover:bg-canvas transition-colors"
                      >
                        {primaryFile ? "Replace" : "Upload"}
                      </button>
                      {primaryFile && (
                        <button
                          type="button"
                          onClick={() => onRemoveFile(slot.id, primaryFile.id)}
                          aria-label={`Remove ${primaryFile.name}`}
                          className="rounded p-0.5 text-ink-subtle hover:text-accent-red hover:bg-accent-red-soft transition-colors"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                // Optional Pre-Policy Inspection slot
                <div className="rounded-md border border-dashed border-[#B8C4D0] bg-canvas p-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <ImagePlus className="h-4.5 w-4.5 shrink-0 text-ink-muted" />
                    <div className="min-w-0 leading-tight">
                      <div className="text-[11.5px] font-semibold text-ink truncate">
                        {slot.label}
                      </div>
                      <div className="text-[10.5px] text-ink-subtle">
                        {validFiles.length > 0
                          ? `${validFiles.length} added`
                          : "(Optional)"}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerPicker(slot.id)}
                    className="shrink-0 text-[11px] font-semibold text-ink hover:text-accent-green transition-colors whitespace-nowrap"
                  >
                    Add File +
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer progress & Analyse button */}
      <div className="border-t border-rule bg-canvas/60 px-3 py-2.5 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-semibold text-ink tabular-nums">
          <span>
            {completedRequiredCount} / {requiredSlots.length} required files uploaded
          </span>
          {allRequiredReady && (
            <CheckCircle2 className="h-3.5 w-3.5 text-accent-green" />
          )}
        </div>
        <div className="h-1.5 w-full rounded-full bg-rule overflow-hidden">
          <div
            className={clsx(
              "h-full transition-all duration-300",
              allRequiredReady ? "bg-accent-green" : "bg-accent-amber"
            )}
            style={{ width: `${progressPct}%` }}
          />
        </div>
        {analyzeError && (
          <p role="alert" className="text-[11px] font-medium text-accent-red">
            {analyzeError}
          </p>
        )}
        <button
          type="button"
          disabled={!allRequiredReady || isAnalyzing}
          onClick={onAnalyseClaim}
          className={clsx(
            "w-full inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-[12.5px] font-semibold transition-colors",
            allRequiredReady && !isAnalyzing
              ? "bg-accent-green text-white hover:bg-[#16684A]"
              : "bg-[#CBD5E1] text-[#64748B] cursor-not-allowed"
          )}
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Analysing…
            </>
          ) : (
            <>
              Analyse Claim
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>
    </section>
  );
}
