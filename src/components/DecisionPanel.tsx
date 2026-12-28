"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Scale,
  AlertCircle,
  Printer,
  Gavel,
} from "lucide-react";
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
      setValidationError(
        "Written reason is required before recording a claim decision."
      );
      return;
    }
    setValidationError(null);
    onSubmitDecision(decision);
  };

  const handleGenerateClick = () => {
    if (!reason.trim() && !recordedDecision) {
      setValidationError(
        "Please enter a written reason before generating the case summary."
      );
      return;
    }
    setValidationError(null);
    onOpenSummary();
  };

  return (
    <section
      id="decision-panel"
      aria-labelledby="decision-heading"
      className="rounded-md border border-rule bg-paper p-3.5"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr_auto] items-stretch gap-4">
        {/* Decision Stamp Buttons */}
        <div className="flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-2.5">
            <Gavel className="h-4 w-4 text-ink shrink-0" />
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white tabular-nums">
              7
            </span>
            <h2
              id="decision-heading"
              className="text-[13.5px] font-bold text-ink tracking-tight"
            >
              Decision
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleDecisionClick("approve")}
              aria-pressed={selectedDecision === "approve"}
              className={clsx(
                "inline-flex items-center justify-center gap-1.5 rounded-md border px-4 py-2.5 text-[13px] font-semibold transition-colors min-w-[108px]",
                selectedDecision === "approve"
                  ? "border-[#125B40] bg-[#146548] text-white ring-2 ring-accent-green/35"
                  : "border-accent-green bg-accent-green text-white hover:bg-[#16684A]"
              )}
            >
              <CheckCircle2 className="h-4 w-4" />
              Approve
            </button>

            <button
              type="button"
              onClick={() => handleDecisionClick("partly_approve")}
              aria-pressed={selectedDecision === "partly_approve"}
              className={clsx(
                "inline-flex items-center justify-center gap-1.5 rounded-md border px-4 py-2.5 text-[13px] font-semibold transition-colors min-w-[132px]",
                selectedDecision === "partly_approve"
                  ? "border-[#8C5B15] bg-[#9B6619] text-white ring-2 ring-accent-amber/35"
                  : "border-accent-amber bg-accent-amber text-white hover:bg-[#9E681A]"
              )}
            >
              <Scale className="h-4 w-4" />
              Partly Approve
            </button>

            <button
              type="button"
              onClick={() => handleDecisionClick("escalate")}
              aria-pressed={selectedDecision === "escalate"}
              className={clsx(
                "inline-flex items-center justify-center gap-1.5 rounded-md border px-4 py-2.5 text-[13px] font-semibold transition-colors min-w-[108px]",
                selectedDecision === "escalate"
                  ? "border-[#8D241C] bg-[#A32B22] text-white ring-2 ring-accent-red/35"
                  : "border-accent-red bg-accent-red text-white hover:bg-[#A62E25]"
              )}
            >
              <AlertCircle className="h-4 w-4" />
              Escalate
            </button>
          </div>

          {recordedDecision && (
            <div className="mt-2 text-[11px] font-medium text-accent-green">
              Recorded{" "}
              <strong className="uppercase">
                {recordedDecision.decision.replace("_", " ")}
              </strong>{" "}
              at {formatTimestampIST(recordedDecision.decidedAt)}
            </div>
          )}
        </div>

        {/* Mandatory Written Reason */}
        <div className="flex flex-col">
          <label
            htmlFor="decision-reason-input"
            className="text-[12.5px] font-bold text-ink mb-1.5 flex items-center justify-between"
          >
            <span>
              Reason <span className="text-ink-subtle font-medium">(required)</span>
            </span>
            {validationError && (
              <span
                role="alert"
                className="text-[11px] font-semibold text-accent-red"
              >
                {validationError}
              </span>
            )}
          </label>
          <textarea
            id="decision-reason-input"
            rows={3}
            maxLength={MAX_CHARS}
            value={reason}
            onChange={(e) => {
              onChangeReason(e.target.value);
              if (e.target.value.trim()) setValidationError(null);
            }}
            placeholder="Document specific evidence basis, policy clauses applied, and any items held pending OEM proof..."
            className={clsx(
              "w-full flex-1 resize-none rounded-md border bg-paper px-3 py-2 text-[12.5px] text-ink placeholder:text-ink-subtle leading-snug",
              validationError ? "border-accent-red" : "border-rule"
            )}
          />
          <div className="mt-1 flex items-center justify-between text-[11px] text-ink-subtle tabular-nums">
            <span>Every decision requires a traceable written rationale.</span>
            <span className="font-mono">
              {reason.length} / {MAX_CHARS}
            </span>
          </div>
        </div>

        {/* Printable Case Summary CTA */}
        <div className="flex flex-col justify-center lg:border-l lg:border-rule lg:pl-4">
          <button
            type="button"
            onClick={handleGenerateClick}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-ink bg-paper px-4 py-2.5 text-[13px] font-semibold text-ink hover:bg-canvas transition-colors whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            Generate Case Summary
          </button>
          <span className="mt-1.5 text-center text-[10.5px] text-ink-subtle">
            Printable surveyor report
          </span>
        </div>
      </div>
    </section>
  );
}
