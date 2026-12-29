"use client";

import React, { useState } from "react";
import clsx from "clsx";
import type {
  ClaimAnalysis,
  DocumentKind,
  ExtractedField,
  PolicyClause,
} from "@/types/claim";
import { formatConfidence } from "@/lib/format";
import type { PdfHighlightRequest } from "./DocumentEvidencePanel";

interface ReferenceDocsPanelProps {
  claim: ClaimAnalysis;
  activeTab: "policy" | "police_report";
  onChangeTab: (tab: "policy" | "police_report") => void;
  selectedClauseId: string | null;
  correctionMode: boolean;
  onEditField: (
    kind: "policy" | "police_report",
    fieldId: string,
    newValue: string
  ) => void;
  onOpenPdf: (req: PdfHighlightRequest) => void;
}

export function ReferenceDocsPanel({
  claim,
  activeTab,
  onChangeTab,
  selectedClauseId,
  correctionMode,
  onEditField,
  onOpenPdf,
}: ReferenceDocsPanelProps) {
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [draftValue, setDraftValue] = useState("");

  const activeClause: PolicyClause =
    claim.policyClauses.find((c) => c.id === selectedClauseId) ??
    claim.policyClauses[0];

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
      <div key={field.id} className="py-2.5 space-y-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[12px] text-ink-subtle">{field.label}</span>
          <div className="flex items-center gap-2 shrink-0 text-[11.5px]">
            {field.confidence !== null && (
              <span className="text-ink-subtle tabular-nums">
                {formatConfidence(field.confidence)}
              </span>
            )}
            {correctionMode && !isEditing && (
              <button
                type="button"
                onClick={() => startEdit(field)}
                className="font-medium text-link hover:underline"
              >
                Edit
              </button>
            )}
            {field.pdfHighlight && (
              <button
                type="button"
                onClick={() =>
                  onOpenPdf({
                    kind: field.sourceDoc as DocumentKind,
                    highlight: {
                      ...field.pdfHighlight!,
                      label: field.label,
                      tone: field.needsManualCheck ? "amber" : "green",
                    },
                  })
                }
                className="text-link hover:underline"
              >
                See page
              </button>
            )}
          </div>
        </div>

        {isEditing ? (
          <div className="flex items-center gap-1.5 pt-0.5">
            <input
              type="text"
              value={draftValue}
              onChange={(e) => setDraftValue(e.target.value)}
              className="flex-1 rounded-sm border border-link bg-paper px-2 py-1 text-[12.5px] text-ink"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") commitEdit(kind, field.id);
                if (e.key === "Escape") setEditingFieldId(null);
              }}
            />
            <button
              type="button"
              onClick={() => commitEdit(kind, field.id)}
              className="rounded-sm bg-ink px-2.5 py-1 text-[11.5px] font-medium text-white"
            >
              Save
            </button>
          </div>
        ) : (
          <div
            className={clsx(
              "text-[13px]",
              isMissing ? "italic text-accent-amber" : "font-medium text-ink"
            )}
          >
            {field.value ?? "Not found"}
          </div>
        )}

        {needsCheck && !isEditing && (
          <div className="text-[11.5px] font-medium text-accent-amber">
            Please check this
          </div>
        )}

        {field.originalValue !== undefined && (
          <div className="text-[11.5px] text-ink-subtle">
            Was: {field.originalValue ?? "Not found"}
          </div>
        )}

        {field.sourceQuote && (
          <p className="pt-0.5 pl-2.5 border-l-2 border-rule text-[11.5px] text-ink-muted leading-snug">
            “{field.sourceQuote}”
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Two clean underline tabs: Policy | Police report */}
      <div
        role="tablist"
        aria-label="Policy and police report"
        className="flex items-center gap-5 border-b border-rule pb-2"
      >
        {(
          [
            { id: "policy", label: "Policy" },
            { id: "police_report", label: "Police report" },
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
                "relative pb-2 -mb-[9px] text-[13px] transition-colors whitespace-nowrap",
                active
                  ? "font-semibold text-ink border-b-2 border-ink"
                  : "text-ink-subtle hover:text-ink border-b-2 border-transparent"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab panel content */}
      <div className="pt-3.5 space-y-4">
        {activeTab === "policy" ? (
          <>
            {/* Highlighted Policy rule used — exact same #1E5AA8 colour as photo box & invoice line */}
            <div className="space-y-1.5">
              <div className="text-[11.5px] text-ink-subtle">
                Policy rule used
              </div>
              <div className="border-l-[3px] border-l-link bg-link-soft px-3 py-2.5 space-y-1">
                <div className="text-[13px] font-semibold text-ink">
                  {activeClause.code} · {activeClause.title}
                </div>
                <p className="text-[12.5px] text-ink-muted leading-relaxed">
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
                      label: `${activeClause.code} · ${activeClause.title}`,
                      tone: activeClause.status === "excluded" ? "amber" : "green",
                    },
                  })
                }
                className="text-[12px] font-medium text-link hover:underline"
              >
                Open full policy
              </button>
            </div>

            {/* Colleague-style manual check note */}
            {activeClause.checkManuallyReason && (
              <div className="border-l-[3px] border-l-accent-amber bg-accent-amber-soft px-3 py-2.5 text-[12.5px] leading-relaxed">
                <div className="font-semibold text-accent-amber">
                  Please check this
                </div>
                <p className="mt-0.5 text-ink">
                  {activeClause.checkManuallyReason}
                </p>
              </div>
            )}

            {/* Extracted policy details */}
            <div className="divide-y divide-rule border-t border-rule">
              {claim.policyFields.map((f) => renderFieldRow(f, "policy"))}
            </div>
          </>
        ) : (
          <div className="space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[12px] font-mono text-ink-subtle">
                {claim.documents.police_report.fileName}
              </span>
              <button
                type="button"
                onClick={() => onOpenPdf({ kind: "police_report" })}
                className="text-[12px] font-medium text-link hover:underline"
              >
                Open PDF
              </button>
            </div>
            <div className="divide-y divide-rule border-t border-rule">
              {claim.policeReportFields.map((f) =>
                renderFieldRow(f, "police_report")
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
