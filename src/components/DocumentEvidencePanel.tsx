"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Shield,
  FileText,
  Receipt,
  CheckCircle2,
  AlertTriangle,
  Link2,
  ArrowRight,
  ExternalLink,
  Pencil,
  RotateCcw,
} from "lucide-react";
import clsx from "clsx";
import type {
  ClaimAnalysis,
  DocumentKind,
  ExtractedField,
  InvoiceLineItem,
  PolicyClause,
} from "@/types/claim";
import { formatConfidence, formatINR } from "@/lib/format";

interface AnchorPoint {
  x: number;
  y: number;
}

export interface PdfHighlightRequest {
  kind: DocumentKind;
  highlight?: {
    top: number;
    left: number;
    width: number;
    height: number;
    label?: string;
    tone?: "green" | "amber" | "red";
  };
}

interface DocumentEvidencePanelProps {
  claim: ClaimAnalysis;
  activeTab: DocumentKind;
  onChangeTab: (tab: DocumentKind) => void;
  selectedInvoiceItemId: string | null;
  onSelectInvoiceItem: (item: InvoiceLineItem) => void;
  selectedClauseId: string | null;
  correctionMode: boolean;
  onEditField: (kind: "policy" | "police_report", fieldId: string, newValue: string) => void;
  onOpenPdf: (req: PdfHighlightRequest) => void;
  overlayContainerRef?: React.RefObject<HTMLDivElement | null>;
  onInvoiceAnchor?: (point: AnchorPoint | null) => void;
  onClauseAnchor?: (point: AnchorPoint | null) => void;
}

export function DocumentEvidencePanel({
  claim,
  activeTab,
  onChangeTab,
  selectedInvoiceItemId,
  onSelectInvoiceItem,
  selectedClauseId,
  correctionMode,
  onEditField,
  onOpenPdf,
  overlayContainerRef,
  onInvoiceAnchor,
  onClauseAnchor,
}: DocumentEvidencePanelProps) {
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [draftValue, setDraftValue] = useState("");

  const invoiceRowRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const clauseBoxRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const selectedInvoiceItem =
    claim.invoiceItems.find((i) => i.id === selectedInvoiceItemId) ?? null;

  const activeClause: PolicyClause =
    claim.policyClauses.find((c) => c.id === selectedClauseId) ??
    claim.policyClauses[0];

  const linkedAnnotation = selectedInvoiceItem?.linkedAnnotationId
    ? claim.annotations.find(
        (a) => a.id === selectedInvoiceItem.linkedAnnotationId
      )
    : null;

  const emitAnchors = useCallback(() => {
    const overlay = overlayContainerRef?.current;
    if (!overlay) return;
    const oRect = overlay.getBoundingClientRect();

    if (onInvoiceAnchor) {
      const rowEl = selectedInvoiceItemId
        ? invoiceRowRefs.current[selectedInvoiceItemId]
        : null;
      if (rowEl && rowEl.offsetParent !== null) {
        const r = rowEl.getBoundingClientRect();
        onInvoiceAnchor({
          x: r.left - oRect.left,
          y: r.top - oRect.top + r.height / 2,
        });
      } else {
        onInvoiceAnchor(null);
      }
    }

    if (onClauseAnchor) {
      const clauseEl = activeClause
        ? clauseBoxRefs.current[activeClause.id]
        : null;
      if (clauseEl && clauseEl.offsetParent !== null) {
        const r = clauseEl.getBoundingClientRect();
        onClauseAnchor({
          x: r.right - oRect.left,
          y: r.top - oRect.top + r.height / 2,
        });
      } else {
        onClauseAnchor(null);
      }
    }
  }, [
    activeClause,
    onClauseAnchor,
    onInvoiceAnchor,
    overlayContainerRef,
    selectedInvoiceItemId,
  ]);

  useEffect(() => {
    emitAnchors();
    const id = window.setInterval(emitAnchors, 280);
    window.addEventListener("resize", emitAnchors);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("resize", emitAnchors);
    };
  }, [emitAnchors, activeTab]);

  const startEdit = (field: ExtractedField) => {
    setEditingFieldId(field.id);
    setDraftValue(field.value ?? "");
  };

  const commitEdit = (kind: "policy" | "police_report", fieldId: string) => {
    onEditField(kind, fieldId, draftValue.trim() || "Not found");
    setEditingFieldId(null);
  };

  const renderFieldRow = (
    field: ExtractedField,
    kind: "policy" | "police_report"
  ) => {
    const isMissing = !field.value;
    const isEditing = editingFieldId === field.id;

    return (
      <div
        key={field.id}
        className={clsx(
          "rounded border p-2 transition-colors",
          field.needsManualCheck || isMissing
            ? "border-accent-amber-border bg-accent-amber-soft/60"
            : "border-rule bg-canvas/50"
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-ink-subtle">
              <span>{field.label}</span>
              {field.confidence !== null && (
                <span className="font-mono tabular-nums text-[10.5px]">
                  · {formatConfidence(field.confidence)}
                </span>
              )}
            </div>

            {isEditing ? (
              <div className="mt-1 flex items-center gap-1.5">
                <input
                  type="text"
                  value={draftValue}
                  onChange={(e) => setDraftValue(e.target.value)}
                  className="flex-1 rounded border border-ink bg-white px-2 py-0.5 text-[12px] text-ink"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitEdit(kind, field.id);
                    if (e.key === "Escape") setEditingFieldId(null);
                  }}
                />
                <button
                  type="button"
                  onClick={() => commitEdit(kind, field.id)}
                  className="rounded bg-ink px-2 py-0.5 text-[11px] font-semibold text-white"
                >
                  Save
                </button>
              </div>
            ) : (
              <div
                className={clsx(
                  "text-[12.5px] font-semibold mt-0.5",
                  isMissing ? "text-accent-amber italic" : "text-ink"
                )}
              >
                {field.value ?? "Not found"}
              </div>
            )}

            {field.originalValue !== undefined && (
              <div className="mt-1 flex items-center gap-1 text-[10.5px] text-accent-amber">
                <RotateCcw className="h-3 w-3 shrink-0" />
                <span>
                  Original: <strong>{field.originalValue ?? "Not found"}</strong>
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col items-end gap-1 shrink-0">
            {(field.needsManualCheck || isMissing) && (
              <span className="inline-flex items-center gap-1 rounded border border-accent-amber-border bg-white px-1.5 py-0.5 text-[10px] font-semibold text-accent-amber whitespace-nowrap">
                <AlertTriangle className="h-2.5 w-2.5" />
                Check manually
              </span>
            )}
            <div className="flex items-center gap-1">
              {correctionMode && !isEditing && (
                <button
                  type="button"
                  onClick={() => startEdit(field)}
                  className="inline-flex items-center gap-0.5 rounded border border-rule bg-white px-1.5 py-0.5 text-[10.5px] font-medium text-ink hover:bg-canvas"
                >
                  <Pencil className="h-2.5 w-2.5" />
                  Edit
                </button>
              )}
              {field.pdfHighlight && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenPdf({
                      kind: field.sourceDoc,
                      highlight: {
                        ...field.pdfHighlight!,
                        label: `${field.label} (source)`,
                        tone: field.needsManualCheck ? "amber" : "green",
                      },
                    })
                  }
                  className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-accent-green hover:underline"
                >
                  Source
                  <ExternalLink className="h-2.5 w-2.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {field.sourceQuote && (
          <div className="mt-1.5 rounded bg-accent-green-soft/90 border border-accent-green-border/70 px-2 py-1 text-[10.5px] text-ink font-mono leading-snug">
            “{field.sourceQuote}”
          </div>
        )}
      </div>
    );
  };

  // Compact side-by-side layout on wide desktop for Policy + Invoice visibility matching Evidence Thread design
  const policyColumnContent = (
    <div className="space-y-2.5">
      <div>
        <h3 className="text-[12.5px] font-bold text-ink">Policy Details</h3>
        <div className="mt-1 flex items-center gap-1.5 text-[12px]">
          <span className="text-ink-muted">Coverage:</span>
          <span className="font-semibold text-ink">
            {claim.insured.coverageType}
          </span>
          <CheckCircle2 className="h-3.5 w-3.5 text-accent-green" />
        </div>
      </div>

      {/* Applicable Clause Highlight */}
      <div>
        <div className="text-[11.5px] font-medium text-ink-muted mb-1">
          Applicable Clause:
        </div>
        <div
          ref={(el) => {
            clauseBoxRefs.current[activeClause.id] = el;
          }}
          className="rounded-md border border-accent-green-border bg-accent-green-soft p-2.5"
        >
          <div className="text-[12px] font-bold text-ink">
            {activeClause.code} – {activeClause.title}
          </div>
          <p className="mt-1 text-[11px] text-ink-muted leading-snug">
            {activeClause.summary}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() =>
          onOpenPdf({
            kind: "policy",
            highlight: {
              ...activeClause.pdfHighlight,
              label: `${activeClause.code} – ${activeClause.title}`,
              tone: activeClause.status === "excluded" ? "amber" : "green",
            },
          })
        }
        className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-accent-green hover:underline"
      >
        View Full Policy
        <ArrowRight className="h-3 w-3" />
      </button>

      {/* Check manually warning */}
      {activeClause.checkManuallyReason && (
        <div className="rounded-md border border-accent-red-border bg-accent-red-soft p-2.5 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 text-accent-red mt-0.5" />
          <div className="text-[11px] leading-snug">
            <div className="font-bold text-accent-red">Check manually</div>
            <div className="text-ink mt-0.5">
              {activeClause.checkManuallyReason}
            </div>
          </div>
        </div>
      )}

      {/* Full policy extracted fields when Policy tab is focused */}
      {activeTab === "policy" && (
        <div className="space-y-1.5 pt-1 border-t border-rule">
          {claim.policyFields.map((f) => renderFieldRow(f, "policy"))}
        </div>
      )}
    </div>
  );

  const invoiceColumnContent = (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-[12.5px] font-bold text-ink">Invoice Items</h3>
        <button
          type="button"
          onClick={() =>
            onOpenPdf({
              kind: "invoice",
              highlight: selectedInvoiceItem
                ? {
                    ...selectedInvoiceItem.pdfHighlight,
                    label: `${selectedInvoiceItem.description} · ${formatINR(selectedInvoiceItem.amount)}`,
                    tone:
                      selectedInvoiceItem.status === "approved"
                        ? "green"
                        : "amber",
                  }
                : undefined,
            })
          }
          className="text-[10.5px] font-semibold text-accent-green hover:underline inline-flex items-center gap-0.5"
        >
          PDF
          <ExternalLink className="h-2.5 w-2.5" />
        </button>
      </div>

      <div className="space-y-1" role="listbox" aria-label="Invoice line items">
        {claim.invoiceItems.map((item) => {
          const isSelected = item.id === selectedInvoiceItemId;
          return (
            <button
              key={item.id}
              ref={(el) => {
                invoiceRowRefs.current[item.id] = el;
              }}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => onSelectInvoiceItem(item)}
              className={clsx(
                "w-full flex items-center justify-between gap-2 rounded-md border px-2 py-1.5 text-left transition-colors",
                isSelected
                  ? "border-accent-green bg-accent-green-soft text-ink"
                  : "border-transparent bg-transparent hover:bg-canvas hover:border-rule text-ink-muted"
              )}
            >
              <span className="flex items-center gap-1.5 min-w-0">
                <Link2
                  className={clsx(
                    "h-3.5 w-3.5 shrink-0",
                    isSelected
                      ? "text-accent-green"
                      : item.linkedAnnotationId
                        ? "text-ink-subtle"
                        : "text-[#CBD5E1]"
                  )}
                />
                <span
                  className={clsx(
                    "truncate text-[11.5px]",
                    isSelected ? "font-bold text-ink" : "font-medium text-ink"
                  )}
                >
                  {item.description}
                </span>
              </span>
              <span className="shrink-0 font-mono text-[11.5px] font-semibold text-ink tabular-nums">
                {formatINR(item.amount)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Total check row */}
      <div className="flex items-center justify-between border-t border-rule pt-1.5 px-2 text-[11.5px]">
        <span className="font-semibold text-ink-subtle">Total Billed</span>
        <span className="font-mono font-bold text-ink tabular-nums">
          {formatINR(claim.billedAmount)}
        </span>
      </div>

      {/* Active link summary */}
      {selectedInvoiceItem && (
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-accent-green">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>
              {linkedAnnotation
                ? "Linked to photo & policy clause"
                : "Linked to policy clause (no photo match)"}
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenPdf({
                kind: "invoice",
                highlight: {
                  ...selectedInvoiceItem.pdfHighlight,
                  label: `${selectedInvoiceItem.description}`,
                  tone:
                    selectedInvoiceItem.status === "approved"
                      ? "green"
                      : "amber",
                },
              })
            }
            className="w-full rounded-md border border-rule bg-canvas px-2.5 py-2 flex items-center justify-between gap-2 text-left hover:border-ink transition-colors"
          >
            <div className="min-w-0 text-[10.5px] leading-snug">
              <div className="font-bold text-ink flex items-center gap-1">
                <Link2 className="h-3 w-3 text-ink" />
                Evidence Thread
              </div>
              <div className="text-ink-muted truncate mt-0.5">
                {selectedInvoiceItem.description} →{" "}
                {linkedAnnotation ? `${linkedAnnotation.partName} (Photo)` : "No box"} +{" "}
                {activeClause.code}
              </div>
            </div>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-paper border-l border-rule">
      {/* Three distinct document tabs */}
      <div
        role="tablist"
        aria-label="Document evidence tabs"
        className="grid grid-cols-3 border-b border-rule bg-canvas"
      >
        {(
          [
            { id: "policy", label: "Policy", icon: Shield },
            { id: "police_report", label: "Police Report", icon: FileText },
            { id: "invoice", label: "Invoice", icon: Receipt },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeTab(tab.id)}
              className={clsx(
                "flex items-center justify-center gap-1.5 px-2 py-2.5 text-[12px] font-semibold border-b-2 transition-colors",
                active
                  ? "border-accent-green bg-paper text-ink"
                  : "border-transparent text-ink-muted hover:text-ink hover:bg-paper/60"
              )}
            >
              <Icon
                className={clsx(
                  "h-3.5 w-3.5",
                  active ? "text-accent-green" : "text-ink-subtle"
                )}
              />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-3">
        {activeTab === "police_report" ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[12.5px] font-bold text-ink">
                  Police Report Extraction
                </h3>
                <p className="text-[11px] text-ink-subtle">
                  {claim.documents.police_report.fileName} · Original quotes highlighted
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenPdf({ kind: "police_report" })}
                className="inline-flex items-center gap-1 rounded border border-rule bg-canvas px-2 py-1 text-[11px] font-semibold text-ink hover:bg-paper"
              >
                Open PDF
                <ExternalLink className="h-3 w-3" />
              </button>
            </div>
            <div className="space-y-2">
              {claim.policeReportFields.map((f) =>
                renderFieldRow(f, "police_report")
              )}
            </div>
          </div>
        ) : (
          // Policy & Invoice shown side-by-side on wide screens so the Evidence Thread connects both directly to the Photo!
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 h-full">
            <div
              className={clsx(
                activeTab === "invoice" ? "xl:order-1 opacity-95" : "xl:order-1"
              )}
            >
              {policyColumnContent}
            </div>
            <div
              className={clsx(
                "xl:border-l xl:border-rule xl:pl-3",
                activeTab === "invoice" ? "xl:order-2" : "xl:order-2"
              )}
            >
              {invoiceColumnContent}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
