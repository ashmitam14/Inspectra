"use client";

import React from "react";
import { Download, RotateCcw, X } from "lucide-react";
import type { CorrectionLogEntry } from "@/types/claim";
import { formatTimestampIST } from "@/lib/format";

interface CorrectionLogModalProps {
  entries: CorrectionLogEntry[];
  onExportJson: () => void;
  onClose: () => void;
}

export function CorrectionLogModal({
  entries,
  onExportJson,
  onClose,
}: CorrectionLogModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="corr-log-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 no-print"
    >
      <div className="w-full max-w-[680px] rounded-md border border-rule bg-paper shadow-lg overflow-hidden">
        <div className="flex items-center justify-between border-b border-rule bg-ink px-4 py-3 text-white">
          <div className="flex items-center gap-2">
            <RotateCcw className="h-4 w-4" />
            <h2 id="corr-log-title" className="text-[13.5px] font-semibold">
              Correction History & Training Data Export ({entries.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close correction log"
            className="rounded border border-white/25 p-1 hover:bg-white/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 max-h-[60vh] overflow-y-auto">
          {entries.length === 0 ? (
            <div className="rounded border border-dashed border-rule bg-canvas p-8 text-center text-[12.5px] text-ink-muted">
              No manual corrections recorded yet. Enable{" "}
              <strong>Correction Mode</strong> in the Evidence Desk to drag/redraw
              photo bounding boxes, rename parts, or edit extracted PDF values. Both
              original and corrected values are preserved automatically.
            </div>
          ) : (
            <div className="overflow-x-auto rounded border border-rule">
              <table className="w-full text-[12px] border-collapse">
                <thead>
                  <tr className="bg-canvas border-b border-rule text-left">
                    <th className="px-3 py-2 font-semibold">Field / Target</th>
                    <th className="px-3 py-2 font-semibold">Original</th>
                    <th className="px-3 py-2 font-semibold">Corrected</th>
                    <th className="px-3 py-2 font-semibold">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {entries.map((entry) => (
                    <tr key={entry.id}>
                      <td className="px-3 py-2 font-medium text-ink">
                        <div>{entry.fieldLabel}</div>
                        <div className="text-[10.5px] font-mono text-ink-subtle">
                          {entry.targetType}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-ink-subtle line-through">
                        {entry.originalValue}
                      </td>
                      <td className="px-3 py-2 font-semibold text-accent-green">
                        {entry.correctedValue}
                      </td>
                      <td className="px-3 py-2 font-mono text-[11px] text-ink-muted tabular-nums">
                        {formatTimestampIST(entry.timestamp)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-rule bg-canvas px-4 py-3">
          <span className="text-[11.5px] text-ink-subtle">
            Preserves originals for model evaluation & fine-tuning datasets.
          </span>
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 rounded-md bg-ink px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[#1E3156]"
          >
            <Download className="h-3.5 w-3.5" />
            Export Training JSON
          </button>
        </div>
      </div>
    </div>
  );
}
