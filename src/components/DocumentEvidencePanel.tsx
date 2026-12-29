"use client";

import React, { useState } from "react";
import { ExternalLink, Info } from "lucide-react";
import clsx from "clsx";
import type {
  ClaimAnalysis,
  DocumentKind,
  ExtractedField,
  InvoiceLineItem,
  PolicyClause,
} from "@/types/claim";
import { formatConfidence, formatINR } from "@/lib/format";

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
  onEditField: (
    kind: "policy" | "police_report",
    fieldId: string,
    newValue: string
  ) => void;
  onOpenPdf: (req: PdfHighlightRequest) => void;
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
}: DocumentEvidencePanelProps) {
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [draftValue, setDraftValue] = useState("");

  const activeClause: PolicyClause =
    claim.policyClauses.find((c) => c.id === selectedClauseId) ??
    claim.policyClauses[0];

  const selectedInvoiceItem =
    claim.invoiceItems.find((i) => i.id === selectedInvoiceItemId) ?? null;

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
    const needsCheck = field.needsManualCheck || isMissing;

    return (
      <div
        key={field.id}
        className={clsx(
          "py-2.5 px-3 rounded-md border",
          needsCheck
            ? "border-[#FDE68A] bg-[#FFFBEB]"
            : "border-[#E2E8F0] bg-[#F8FAFC]"
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 text-[11.5px] text-[#64748B]">
              <span>{field.label}</span>
              {field.confidence !== null && (
                <span className="tabular-nums">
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
                  className="flex-1 rounded border border-[#1D4ED8] bg-white px-2 py-1 text-[12.5px] text-[#0F172A]"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitEdit(kind, field.id);
                    if (e.key === "Escape") setEditingFieldId(null);
                  }}
                />
                <button
                  type="button"
                  onClick={() => commitEdit(kind, field.id)}
                  className="rounded bg-[#13294B] px-2.5 py-1 text-[11.5px] font-medium text-white"
                >
                  Save
                </button>
              </div>
            ) : (
              <div
                className={clsx(
                  "mt-0.5 text-[13px] font-semibold",
                  isMissing ? "italic text-[#B45309]" : "text-[#0F172A]"
                )}
              >
                {field.value ?? "Not found"}
              </div>
            )}

            {field.originalValue !== undefined && (
              <div className="mt-0.5 text-[11px] text-[#B45309]">
                Was: {field.originalValue ?? "Not found"}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0 text-[11.5px]">
            {needsCheck && !isEditing && (
              <span className="font-semibold text-[#B45309]">
                Please check this
              </span>
            )}
            {correctionMode && !isEditing && (
              <button
                type="button"
                onClick={() => startEdit(field)}
                className="font-medium text-[#1D4ED8] hover:underline"
              >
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
                      label: field.label,
                      tone: field.needsManualCheck ? "amber" : "green",
                    },
                  })
                }
                className="inline-flex items-center gap-0.5 text-[#1D4ED8] hover:underline"
              >
                Source
                <ExternalLink className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {field.sourceQuote && (
          <p className="mt-1.5 rounded bg-white border border-[#E2E8F0] px-2 py-1 text-[11.5px] text-[#475569]">
            “{field.sourceQuote}”
          </p>
        )}
      </div>
    );
  };

  return (
    <section
      aria-label="Policy, police report, and invoice"
      className="flex flex-col rounded-lg border border-[#DCE3EC] bg-white overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)] h-full"
    >
      {/* Clean top underline tabs: Policy | Police Report | Invoice */}
      <div
        role="tablist"
        aria-label="Document tabs"
        className="flex items-center gap-1 border-b border-[#E2E8F0] px-3 bg-white"
      >
        {(
          [
            { id: "policy", label: "Policy" },
            { id: "police_report", label: "Police Report" },
            { id: "invoice", label: "Invoice" },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeTab(tab.id)}
              className={clsx(
                "px-4 py-3 text-[13.5px] font-semibold border-b-[2.5px] -mb-px transition-colors whitespace-nowrap",
                active
                  ? "border-[#2563EB] text-[#1D4ED8]"
                  : "border-transparent text-[#334155] hover:text-[#0F172A]"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="flex-1 p-4">
        {activeTab === "policy" && (
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.15fr] gap-5 items-start h-full">
            {/* Left column: Policy Rule Used */}
            <div className="space-y-3">
              <h3 className="text-[14px] font-bold text-[#0F172A]">
                Policy Rule Used
              </h3>

              <div className="text-[13px] text-[#334155]">
                <span className="text-[#475569]">Coverage :</span>{" "}
                <strong className="font-semibold text-[#0F172A] ml-2">
                  {claim.insured.coverageType}
                </strong>
              </div>

              {/* Soft green clause highlight card matching mockup */}
              <div className="rounded-md border border-[#BBF7D0] bg-[#D1F2D9] p-3.5 space-y-1">
                <div className="text-[13.5px] font-bold text-[#0F172A]">
                  {activeClause.code} – {activeClause.title}
                </div>
                <p className="text-[12.5px] text-[#1E293B] leading-snug">
                  {activeClause.summary}
                </p>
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
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1D4ED8] underline underline-offset-2 hover:text-[#1E40AF]"
              >
                View Policy
                <ExternalLink className="h-3.5 w-3.5" />
              </button>

              {/* Soft blue colleague callout box matching mockup */}
              {activeClause.checkManuallyReason && (
                <div className="rounded-md border border-[#BFDBFE] bg-[#EFF6FF] p-3 flex items-start gap-2.5 text-[12.5px] leading-snug text-[#1E293B]">
                  <Info className="h-4 w-4 shrink-0 text-[#1D4ED8] mt-0.5" />
                  <p>{activeClause.checkManuallyReason}</p>
                </div>
              )}
            </div>

            {/* Right column: Repair Invoice – Itemized Details */}
            <div className="space-y-2.5 xl:border-l xl:border-[#E2E8F0] xl:pl-5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-[14px] font-bold text-[#0F172A]">
                  Repair Invoice – Itemized Details
                </h3>
              </div>

              <div className="overflow-x-auto rounded-md border border-[#DCE3EC]">
                <table className="w-full text-[12.5px] border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#DCE3EC] text-[#1E293B]">
                      <th className="px-2.5 py-2 text-center font-semibold whitespace-nowrap">
                        Sl. No.
                      </th>
                      <th className="px-2.5 py-2 text-left font-semibold">
                        Item / Part
                      </th>
                      <th className="px-2.5 py-2 text-right font-semibold whitespace-nowrap">
                        Amount (₹)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {claim.invoiceItems.map((item, idx) => {
                      const isSelected = item.id === selectedInvoiceItemId;
                      return (
                        <tr
                          key={item.id}
                          onClick={() => onSelectInvoiceItem(item)}
                          className={clsx(
                            "cursor-pointer transition-colors",
                            isSelected
                              ? "bg-[#D1F2D9] font-semibold text-[#0F172A]"
                              : "bg-white hover:bg-[#F8FAFC] text-[#1E293B]"
                          )}
                        >
                          <td className="px-2.5 py-2 text-center tabular-nums">
                            {idx + 1}
                          </td>
                          <td className="px-2.5 py-2 leading-snug">
                            {item.description}
                          </td>
                          <td className="px-2.5 py-2 text-right font-mono tabular-nums whitespace-nowrap">
                            {item.amount.toLocaleString("en-IN")}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="bg-[#F1F5F9] border-t border-[#CBD5E1] font-bold text-[#0F172A]">
                      <td colSpan={2} className="px-2.5 py-2.5">
                        Total (Garage Quote)
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                        {formatINR(claim.billedAmount).replace("₹", "₹ ")}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "police_report" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-[14px] font-bold text-[#0F172A]">
                  Police Report Details
                </h3>
                <p className="text-[12px] text-[#64748B]">
                  {claim.documents.police_report.fileName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenPdf({ kind: "police_report" })}
                className="inline-flex items-center gap-1 rounded border border-[#CBD5E1] bg-white px-2.5 py-1 text-[12px] font-medium text-[#1E293B] hover:bg-[#F8FAFC]"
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
        )}

        {activeTab === "invoice" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-[14px] font-bold text-[#0F172A]">
                  Full Invoice Breakdown
                </h3>
                <p className="text-[12px] text-[#64748B] font-mono">
                  {claim.garage.invoiceNumber} · {claim.garage.name}
                </p>
              </div>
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
                className="inline-flex items-center gap-1 rounded border border-[#CBD5E1] bg-white px-2.5 py-1 text-[12px] font-medium text-[#1E293B] hover:bg-[#F8FAFC]"
              >
                Open PDF
                <ExternalLink className="h-3 w-3" />
              </button>
            </div>

            <div className="overflow-x-auto rounded-md border border-[#DCE3EC]">
              <table className="w-full text-[12.5px] border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#DCE3EC] text-[#1E293B]">
                    <th className="px-3 py-2 text-left font-semibold">Item / Part</th>
                    <th className="px-3 py-2 text-left font-semibold">Status</th>
                    <th className="px-3 py-2 text-right font-semibold">Amount (₹)</th>
                    <th className="px-3 py-2 text-right font-semibold">Deducted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {claim.invoiceItems.map((item) => {
                    const isSelected = item.id === selectedInvoiceItemId;
                    const isDeducted = item.deductionAmount > 0;
                    return (
                      <tr
                        key={item.id}
                        onClick={() => onSelectInvoiceItem(item)}
                        className={clsx(
                          "cursor-pointer transition-colors align-top",
                          isSelected
                            ? "bg-[#D1F2D9]"
                            : "bg-white hover:bg-[#F8FAFC]"
                        )}
                      >
                        <td className="px-3 py-2.5">
                          <div className="font-semibold text-[#0F172A]">
                            {item.description}
                          </div>
                          <div className="text-[11px] font-mono text-[#64748B]">
                            {item.partCode ?? "No part code"}
                          </div>
                          {isDeducted && (
                            <div className="mt-1 text-[11.5px] text-[#334155]">
                              {item.deductionReason?.trim() ? (
                                item.deductionReason
                              ) : (
                                <span className="font-medium text-[#B45309]">
                                  No reason given — please check this before confirming.
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap text-[12px]">
                          {item.status === "needs_review" ? (
                            <span className="font-semibold text-[#B45309]">
                              Please check this
                            </span>
                          ) : isDeducted ? (
                            <span className="font-medium text-[#B91C1C]">
                              Deducted
                            </span>
                          ) : (
                            <span className="font-medium text-[#15803D]">
                              Included
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                          {item.amount.toLocaleString("en-IN")}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums whitespace-nowrap text-[#DC2626]">
                          {isDeducted
                            ? `− ${item.deductionAmount.toLocaleString("en-IN")}`
                            : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
