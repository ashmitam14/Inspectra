"use client";

import React, { useState } from "react";
import { FileText } from "lucide-react";
import clsx from "clsx";
import type { CaseDecisionRecord, DecisionType } from "@/types/claim";
import { formatTimestampIST } from "@/lib/format";

interface DecisionPanelProps {
  selectedDecision: DecisionType | null;
  onSelectDecision: (decision: DecisionType) => void;
  reason: string;
  onChangeReason: (reason: string) => void;
  recordedDecision: CaseDecisionRecord | null;
  onSubmitDecision: (decision: DecisionType) => void;
  onOpenSummary: () => void;
}

const MAX_CHARS = 500;

export function DecisionPanel({
  selectedDecision,
  onSelectDecision,
  reason,
  onChangeReason,
  recordedDecision,
  onSubmitDecision,
  onOpenSummary,
}: DecisionPanelProps) {
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleDecisionClick = (decision: DecisionType) => {
    onSelectDecision(decision);
    if (!reason.trim()) {
      setValidationError("Add a short reason first so we can save your decision.");
      return;
    }
    setValidationError(null);
    onSubmitDecision(decision);
  };

  const handleGenerateClick = () => {
    if (!reason.trim() && !recordedDecision) {
      setValidationError("Add a short reason first before generating the summary.");
      return;
    }
    setValidationError(null);
    onOpenSummary();
  };

  return (
    <section
      id="decision-panel"
      aria-labelledby="decision-heading"
      className="rounded-lg border border-[#DCE3EC] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] h-full flex flex-col justify-center"
    >
      <div className="grid grid-cols-1 xl:grid-cols-[auto_1fr_auto] items-center gap-5">
        {/* Left: Decision buttons */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-3">
            <h2
              id="decision-heading"
              className="text-[14.5px] font-bold tracking-tight text-[#0F172A]"
            >
              Decision
            </h2>
            {recordedDecision && (
              <span className="text-[11.5px] font-semibold text-[#15803D]">
                Saved · {formatTimestampIST(recordedDecision.decidedAt)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleDecisionClick("approve")}
              aria-pressed={selectedDecision === "approve"}
              className={clsx(
                "rounded-md px-5 py-2 text-[13px] font-semibold text-white transition-colors",
                selectedDecision === "approve"
                  ? "bg-[#15803D] ring-2 ring-[#16A34A]/35"
                  : "bg-[#168A47] hover:bg-[#15803D]"
              )}
            >
              Approve
            </button>

            <button
              type="button"
              onClick={() => handleDecisionClick("partly_approve")}
              aria-pressed={selectedDecision === "partly_approve"}
              className={clsx(
                "rounded-md border px-5 py-2 text-[13px] font-semibold transition-colors",
                selectedDecision === "partly_approve"
                  ? "border-[#D97706] bg-[#FDE68A] text-[#78350F] ring-2 ring-[#F59E0B]/30"
                  : "border-[#FCD34D] bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A]"
              )}
            >
              Partly Approve
            </button>

            <button
              type="button"
              onClick={() => handleDecisionClick("escalate")}
              aria-pressed={selectedDecision === "escalate"}
              className={clsx(
                "rounded-md px-5 py-2 text-[13px] font-semibold text-white transition-colors",
                selectedDecision === "escalate"
                  ? "bg-[#B91C1C] ring-2 ring-[#EF4444]/35"
                  : "bg-[#DC2626] hover:bg-[#B91C1C]"
              )}
            >
              Escalate
            </button>
          </div>
        </div>

        {/* Middle: Reason (required) */}
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="decision-reason-input"
              className="text-[12.5px] font-semibold text-[#1E293B]"
            >
              Reason (required)
            </label>
            {validationError && (
              <span role="alert" className="text-[11.5px] font-medium text-[#DC2626]">
                {validationError}
              </span>
            )}
          </div>
          <textarea
            id="decision-reason-input"
            rows={2}
            maxLength={MAX_CHARS}
            value={reason}
            onChange={(e) => {
              onChangeReason(e.target.value);
              if (e.target.value.trim()) setValidationError(null);
            }}
            placeholder="Write a short reason for your decision..."
            className={clsx(
              "w-full resize-y rounded-md border bg-white px-3 py-2 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] leading-snug focus:border-[#2563EB]",
              validationError ? "border-[#DC2626]" : "border-[#CBD5E1]"
            )}
          />
          <div className="text-right text-[11px] font-mono text-[#64748B] tabular-nums">
            {reason.length} / {MAX_CHARS}
          </div>
        </div>

        {/* Right: Generate Case Summary button */}
        <div className="flex items-center xl:pt-3">
          <button
            type="button"
            onClick={handleGenerateClick}
            className="inline-flex w-full xl:w-auto items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#1E293B] shadow-sm hover:bg-[#F8FAFC] transition-colors whitespace-nowrap"
          >
            <FileText className="h-4 w-4 text-[#475569]" />
            Generate Case Summary
          </button>
        </div>
      </div>
    </section>
  );
}
