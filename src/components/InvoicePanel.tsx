"use client";

import React from "react";
import clsx from "clsx";
import type { ClaimAnalysis, InvoiceLineItem } from "@/types/claim";
import { formatINR } from "@/lib/format";
import type { PdfHighlightRequest } from "./DocumentEvidencePanel";

interface InvoicePanelProps {
  claim: ClaimAnalysis;
  selectedInvoiceItemId: string | null;
  onSelectInvoiceItem: (item: InvoiceLineItem) => void;
  onOpenPdf: (req: PdfHighlightRequest) => void;
}

export function InvoicePanel({
  claim,
  selectedInvoiceItemId,
  onSelectInvoiceItem,
  onOpenPdf,
}: InvoicePanelProps) {
  const selectedItem =
    claim.invoiceItems.find((i) => i.id === selectedInvoiceItemId) ?? null;

  const linkedAnnotation = selectedItem?.linkedAnnotationId
    ? claim.annotations.find((a) => a.id === selectedItem.linkedAnnotationId)
    : null;

  const linkedClause = selectedItem?.linkedClauseId
    ? claim.policyClauses.find((c) => c.id === selectedItem.linkedClauseId)
    : null;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-baseline justify-between gap-2 pb-2.5">
        <div>
          <h3 className="text-[13px] font-semibold text-ink">Invoice</h3>
          <p className="text-[11.5px] text-ink-subtle font-mono">
            {claim.garage.invoiceNumber}
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onOpenPdf({
              kind: "invoice",
              highlight: selectedItem
                ? {
                    ...selectedItem.pdfHighlight,
                    label: `${selectedItem.description} · ${formatINR(selectedItem.amount)}`,
                    tone: selectedItem.status === "approved" ? "green" : "amber",
                  }
                : undefined,
            })
          }
          className="text-[12px] font-medium text-link hover:underline whitespace-nowrap"
        >
          Open PDF
        </button>
      </div>

      {/* Ruled line-item list — generous width so full part names are never cut off */}
      <div
        role="listbox"
        aria-label="Invoice lines"
        className="divide-y divide-rule border-t border-b border-rule"
      >
        {claim.invoiceItems.map((item) => {
          const isSelected = item.id === selectedInvoiceItemId;
          const isDeducted = item.deductionAmount > 0;

          return (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => onSelectInvoiceItem(item)}
              className={clsx(
                "w-full flex items-start justify-between gap-4 py-3 px-2.5 text-left transition-colors border-l-[3px]",
                isSelected
                  ? "border-l-link bg-link-soft"
                  : "border-l-transparent bg-transparent hover:bg-canvas/70"
              )}
            >
              <div className="min-w-0 flex-1">
                <div
                  className={clsx(
                    "text-[13px] leading-snug break-words",
                    isSelected ? "font-semibold text-ink" : "font-medium text-ink"
                  )}
                >
                  {item.description}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px]">
                  {item.partCode ? (
                    <span className="font-mono text-ink-subtle">
                      {item.partCode}
                    </span>
                  ) : (
                    <span className="text-ink-subtle">No part code</span>
                  )}
                  <span aria-hidden="true" className="text-rule">
                    ·
                  </span>
                  {item.status === "needs_review" ? (
                    <span className="text-accent-amber font-medium">
                      Please check this
                    </span>
                  ) : isDeducted ? (
                    <span className="text-accent-red">Left out</span>
                  ) : (
                    <span className="text-accent-green">Included</span>
                  )}
                </div>
              </div>

              <div className="shrink-0 text-right font-mono tabular-nums">
                <div
                  className={clsx(
                    "text-[13px]",
                    isSelected ? "font-semibold text-ink" : "font-medium text-ink"
                  )}
                >
                  {formatINR(item.amount)}
                </div>
                {isDeducted && (
                  <div className="text-[11px] text-accent-red mt-0.5">
                    −{formatINR(item.deductionAmount)}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Total row */}
      <div className="flex items-baseline justify-between px-2.5 pt-3 text-[13px]">
        <span className="font-medium text-ink-muted">Garage bill total</span>
        <span className="font-mono font-semibold text-ink tabular-nums">
          {formatINR(claim.billedAmount)}
        </span>
      </div>

      {/* Plain-language link readout for the selected line */}
      {selectedItem && (
        <div className="mt-4 pt-3 border-t border-rule px-2.5 text-[12.5px] space-y-1.5">
          <div className="text-ink-muted leading-relaxed">
            <span className="font-medium text-ink">
              {selectedItem.description}
            </span>
            {linkedAnnotation ? (
              <>
                {" "}matches <span className="text-ink">{linkedAnnotation.partName}</span> in the photo
              </>
            ) : (
              <> isn&apos;t matched to a photo box</>
            )}
            {linkedClause ? (
              <>
                {" "}and uses <span className="text-ink">{linkedClause.code}</span>.
              </>
            ) : (
              "."
            )}
          </div>

          {selectedItem.deductionAmount > 0 && (
            <p className="text-ink-muted leading-relaxed">
              {selectedItem.deductionReason?.trim() ? (
                selectedItem.deductionReason
              ) : (
                <span className="text-accent-amber font-medium">
                  No reason was given for leaving this out. Please check before confirming.
                </span>
              )}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
