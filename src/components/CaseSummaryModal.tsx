"use client";

import React, { useEffect } from "react";
import { Printer, X, ShieldCheck, CheckCircle2, AlertTriangle } from "lucide-react";
import type {
  CaseDecisionRecord,
  ClaimAnalysis,
  CorrectionLogEntry,
  DecisionType,
} from "@/types/claim";
import { formatINR, formatTimestampIST } from "@/lib/format";
import clsx from "clsx";

interface CaseSummaryModalProps {
  claim: ClaimAnalysis;
  decision: CaseDecisionRecord | null;
  draftDecision: DecisionType | null;
  draftReason: string;
  corrections: CorrectionLogEntry[];
  onClose: () => void;
}

export function CaseSummaryModal({
  claim,
  decision,
  draftDecision,
  draftReason,
  corrections,
  onClose,
}: CaseSummaryModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const effectiveDecision = decision?.decision ?? draftDecision ?? "partly_approve";
  const effectiveReason = decision?.reason || draftReason || "Pending final investigator note.";
  const stampLabel =
    effectiveDecision === "approve"
      ? "APPROVED"
      : effectiveDecision === "escalate"
        ? "ESCALATED FOR REVIEW"
        : "PARTLY APPROVED";

  const stampStyle =
    effectiveDecision === "approve"
      ? "border-accent-green text-accent-green bg-accent-green-soft"
      : effectiveDecision === "escalate"
        ? "border-accent-red text-accent-red bg-accent-red-soft"
        : "border-accent-amber text-accent-amber bg-accent-amber-soft";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-summary-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4 overflow-y-auto print-only-summary"
    >
      <div className="my-auto w-full max-w-[820px] rounded-md border border-rule bg-paper shadow-lg overflow-hidden print-only-summary">
        {/* Top Action Bar (hidden when printing) */}
        <div className="flex items-center justify-between border-b border-rule bg-ink px-5 py-3 text-white no-print">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4.5 w-4.5" />
            <span className="text-[13.5px] font-semibold">
              Claim summary — {claim.claimNumber}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded bg-accent-green px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#16684A]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close case summary"
              className="rounded border border-white/25 p-1 hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-6 md:p-8 space-y-5 text-ink max-h-[80vh] overflow-y-auto print:max-h-none print:overflow-visible">
          {/* Letterhead */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink pb-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                Inspectra · Motor claim summary
              </div>
              <h2
                id="case-summary-title"
                className="text-[22px] font-bold tracking-tight text-ink mt-1"
              >
                Claim {claim.claimNumber}
              </h2>
              <div className="text-[12px] text-ink-muted mt-1 font-mono tabular-nums">
                Policy {claim.insured.policyNumber}
                {claim.isSampleData ? " · Sample data" : ""}
              </div>
            </div>

            {/* Official Decision Stamp */}
            <div
              className={clsx(
                "rounded border-2 px-4 py-2 text-center font-mono",
                stampStyle
              )}
            >
              <div className="text-[10px] font-semibold uppercase tracking-widest opacity-80">
                Surveyor Decision Stamp
              </div>
              <div className="text-[15px] font-bold tracking-wider mt-0.5">
                {stampLabel}
              </div>
              <div className="text-[10px] mt-0.5 opacity-80">
                {decision ? formatTimestampIST(decision.decidedAt) : "Draft Summary"}
              </div>
            </div>
          </div>

          {/* Vehicle & Insured Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded border border-rule bg-canvas/50 p-3.5 text-[12px]">
            <div>
              <div className="text-ink-subtle text-[11px]">Vehicle</div>
              <div className="font-semibold">
                {claim.vehicle.make} {claim.vehicle.model}
              </div>
              <div className="font-mono text-[11px]">{claim.vehicle.registration}</div>
            </div>
            <div>
              <div className="text-ink-subtle text-[11px]">Insured</div>
              <div className="font-semibold">{claim.insured.name}</div>
              <div className="text-[11px] text-ink-muted">{claim.insured.coverageType}</div>
            </div>
            <div>
              <div className="text-ink-subtle text-[11px]">Garage</div>
              <div className="font-semibold">{claim.garage.name}</div>
              <div className="font-mono text-[11px]">{claim.garage.invoiceNumber}</div>
            </div>
            <div>
              <div className="text-ink-subtle text-[11px]">Investigator</div>
              <div className="font-semibold">{claim.investigator.name}</div>
              <div className="font-mono text-[11px]">{claim.investigator.id}</div>
            </div>
          </div>

          {/* Financial Reconciliation Table */}
          <div>
            <h3 className="text-[13px] font-semibold text-ink mb-2">
              1. Bill and deductions
            </h3>
            <div className="overflow-x-auto rounded border border-rule">
              <table className="w-full text-[12px] border-collapse">
                <thead>
                  <tr className="bg-canvas border-b border-rule text-left">
                    <th className="px-3 py-2 font-semibold text-ink">Invoice Line</th>
                    <th className="px-3 py-2 font-semibold text-ink">Part Code</th>
                    <th className="px-3 py-2 font-semibold text-ink">Clause</th>
                    <th className="px-3 py-2 font-semibold text-ink text-right">Garage bill</th>
                    <th className="px-3 py-2 font-semibold text-ink text-right">Deducted</th>
                    <th className="px-3 py-2 font-semibold text-ink text-right">We can pay</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {claim.invoiceItems.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3 py-2 font-medium text-ink">
                        <div>{item.description}</div>
                        {item.deductionAmount > 0 && (
                          <div className="text-[11px] text-ink-muted font-normal mt-0.5">
                            {item.deductionReason?.trim()
                              ? item.deductionReason
                              : "No reason given — please check this before confirming."}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2 font-mono text-[11px] text-ink-muted">
                        {item.partCode ?? "Not found"}
                      </td>
                      <td className="px-3 py-2 font-mono text-[11px] text-ink-muted">
                        {item.linkedClauseId?.replace("clause-", "Clause ").replace("-", ".") ?? "—"}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums">
                        {formatINR(item.amount)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-accent-red">
                        {item.deductionAmount > 0 ? formatINR(-item.deductionAmount) : "—"}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums font-semibold text-accent-green">
                        {formatINR(item.approvedAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-canvas border-t-2 border-ink font-bold">
                    <td colSpan={3} className="px-3 py-2.5 text-ink">
                      Reconciled totals
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                      {formatINR(claim.billedAmount)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-accent-red">
                      {formatINR(-claim.waterfall.totalDeductions)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-accent-green">
                      {formatINR(claim.payableAmount)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Written Decision Rationale */}
          <div>
            <h3 className="text-[13px] font-semibold text-ink mb-2">
              2. Reason for decision
            </h3>
            <div className="rounded border border-rule bg-canvas/60 p-3.5 text-[12.5px] leading-relaxed">
              {effectiveReason}
            </div>
          </div>

          {/* Timeline & Flags */}
          <div>
            <h3 className="text-[13px] font-semibold text-ink mb-2">
              3. Things to double-check
            </h3>
            <div className="space-y-1.5 text-[12px]">
              {claim.timelineWarnings.map((w) => (
                <div
                  key={w.id}
                  className="flex items-start gap-2 rounded border border-accent-amber-border bg-accent-amber-soft px-3 py-2"
                >
                  <AlertTriangle className="h-4 w-4 text-accent-amber shrink-0 mt-0.5" />
                  <div>
                    <strong>{w.title}</strong> — {w.detail}
                  </div>
                </div>
              ))}
              {claim.vehicle.odometerReading === null && (
                <div className="flex items-start gap-2 rounded border border-rule bg-canvas px-3 py-2">
                  <CheckCircle2 className="h-4 w-4 text-ink-subtle shrink-0 mt-0.5" />
                  <div>
                    Odometer reading: <strong>Not found</strong>. Worth checking directly with the garage.
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Corrections Log */}
          {corrections.length > 0 && (
            <div>
              <h3 className="text-[13px] font-semibold text-ink mb-2">
                4. Changes you made ({corrections.length})
              </h3>
              <ul className="divide-y divide-rule rounded border border-rule text-[11.5px]">
                {corrections.map((c) => (
                  <li key={c.id} className="px-3 py-1.5 flex justify-between gap-4">
                    <span>
                      <strong>{c.fieldLabel}:</strong>{" "}
                      <span className="line-through text-ink-subtle">{c.originalValue}</span> →{" "}
                      <strong className="text-accent-green">{c.correctedValue}</strong>
                    </span>
                    <span className="font-mono text-ink-subtle shrink-0">
                      {c.investigator}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Footer sign-off */}
          <div className="flex items-end justify-between border-t border-rule pt-4 text-[11px] text-ink-subtle">
            <div>
              <div>Generated by SafeClaim Investigator v1.0.0</div>
              <div>All findings trace to uploaded photos, PDFs, or policy clauses.</div>
            </div>
            <div className="text-right">
              <div className="font-semibold text-ink">{claim.investigator.name}</div>
              <div>{claim.investigator.role} · {claim.investigator.id}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
