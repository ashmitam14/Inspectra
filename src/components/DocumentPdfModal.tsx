"use client";

import React, { useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { X, ZoomIn, ZoomOut, FileText, Loader2, AlertCircle } from "lucide-react";
import type { ClaimDocumentMeta } from "@/types/claim";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Locally bundled worker path (copied into /public during setup so PDFs work offline)
pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

interface DocumentPdfModalProps {
  doc: ClaimDocumentMeta;
  highlight?: {
    top: number;
    left: number;
    width: number;
    height: number;
    label?: string;
    tone?: "green" | "amber" | "red";
  } | null;
  onClose: () => void;
}

export default function DocumentPdfModal({
  doc,
  highlight,
  onClose,
}: DocumentPdfModalProps) {
  const [numPages, setNumPages] = useState<number>(1);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.08);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const highlightStyle =
    highlight?.tone === "red"
      ? "border-accent-red bg-accent-red/15"
      : highlight?.tone === "amber"
        ? "border-accent-amber bg-accent-amber/18"
        : "border-accent-green bg-accent-green/18";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4 no-print"
    >
      <div className="flex h-[88vh] w-full max-w-[820px] flex-col rounded-md border border-rule bg-paper overflow-hidden shadow-lg">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule bg-ink px-4 py-2.5 text-white">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="h-4 w-4 shrink-0 text-white/80" />
            <div className="min-w-0">
              <h2 id="pdf-modal-title" className="text-[13.5px] font-semibold truncate">
                {doc.title} — {doc.fileName}
              </h2>
              {highlight?.label && (
                <p className="text-[11px] text-white/70 truncate">
                  Highlighted source: {highlight.label}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded border border-white/20 bg-white/10 px-1.5 py-0.5 text-[11.5px]">
              <button
                type="button"
                aria-label="Zoom out PDF"
                onClick={() => setScale((s) => Math.max(0.7, Number((s - 0.12).toFixed(2))))}
                className="p-0.5 hover:bg-white/15 rounded"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="w-10 text-center font-mono tabular-nums">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                aria-label="Zoom in PDF"
                onClick={() => setScale((s) => Math.min(1.8, Number((s + 0.12).toFixed(2))))}
                className="p-0.5 hover:bg-white/15 rounded"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close document viewer"
              className="rounded border border-white/25 p-1 hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Document viewport */}
        <div className="flex-1 overflow-auto bg-[#E2E8F0] p-4 flex justify-center">
          {loadError ? (
            <div className="my-auto flex max-w-md flex-col items-center gap-2 rounded-md border border-accent-red-border bg-paper p-6 text-center">
              <AlertCircle className="h-6 w-6 text-accent-red" />
              <div className="text-[14px] font-semibold text-ink">
                Could not render PDF document
              </div>
              <p className="text-[12.5px] text-ink-muted">{loadError}</p>
              <a
                href={doc.url}
                target="_blank"
                rel="noreferrer"
                className="mt-2 rounded border border-ink px-3 py-1.5 text-[12px] font-semibold text-ink hover:bg-canvas"
              >
                Open raw PDF file
              </a>
            </div>
          ) : (
            <div className="relative inline-block shadow-md bg-white">
              <Document
                file={doc.url}
                onLoadSuccess={(info) => {
                  setNumPages(info.numPages);
                  setPageNumber(1);
                  setLoadError(null);
                }}
                onLoadError={(err) => {
                  setLoadError(err?.message || "PDF failed to load.");
                }}
                loading={
                  <div className="flex h-[560px] w-[520px] items-center justify-center gap-2 text-[13px] text-ink-muted bg-white">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Rendering {doc.fileName}…
                  </div>
                }
              >
                <Page
                  pageNumber={pageNumber}
                  scale={scale}
                  renderTextLayer={true}
                  renderAnnotationLayer={false}
                />
              </Document>

              {/* Highlighted source region overlay */}
              {highlight && (
                <div
                  aria-label={highlight.label ? `Highlighted: ${highlight.label}` : "Highlighted source region"}
                  className={`pointer-events-none absolute border-2 rounded-sm ${highlightStyle}`}
                  style={{
                    top: `${highlight.top * 100}%`,
                    left: `${highlight.left * 100}%`,
                    width: `${highlight.width * 100}%`,
                    height: `${highlight.height * 100}%`,
                  }}
                >
                  {highlight.label && (
                    <span className="absolute -top-5 left-0 rounded bg-ink px-1.5 py-0.5 text-[10px] font-semibold text-white whitespace-nowrap">
                      {highlight.label}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-rule bg-canvas px-4 py-2 text-[12px] text-ink-muted">
          <span className="tabular-nums">
            Page {pageNumber} of {numPages}
          </span>
          <span className="text-[11px] font-mono">
            Rendered locally via react-pdf · Sample document
          </span>
        </div>
      </div>
    </div>
  );
}
