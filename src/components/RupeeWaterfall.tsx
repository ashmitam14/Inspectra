"use client";

import React from "react";
import clsx from "clsx";
import type { ClaimAnalysis, WaterfallStep } from "@/types/claim";
import { formatINR } from "@/lib/format";

interface RupeeWaterfallProps {
  waterfall: ClaimAnalysis["waterfall"];
  selectedInvoiceItemId: string | null;
  onSelectStep?: (step: WaterfallStep) => void;
}

export function RupeeWaterfall({
  waterfall,
  selectedInvoiceItemId,
  onSelectStep,
}: RupeeWaterfallProps) {
  const deductionSteps = waterfall.steps.filter((s) => s.kind === "deduction");

  return (
    <section
      aria-labelledby="waterfall-heading"
      className="flex flex-col rounded-lg border border-[#DCE3EC] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] h-full"
    >
      <h2
        id="waterfall-heading"
        className="text-[14.5px] font-bold tracking-tight text-[#0F172A] mb-3"
      >
        Rupee Waterfall
      </h2>

      {/* Clean ledger matching Inspectra mockup — one deduction per line */}
      <div className="rounded-md border border-[#E2E8F0] overflow-hidden divide-y divide-[#E2E8F0] my-auto">
        <div className="flex items-center justify-between gap-3 px-3 py-2 bg-[#F8FAFC] text-[13px]">
          <span className="font-semibold text-[#1E293B]">Garage Quote</span>
          <span className="font-mono font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
            {formatINR(waterfall.garageQuote).replace("₹", "₹ ")}
          </span>
        </div>

        {deductionSteps.map((step) => {
          const isLinked =
            Boolean(step.invoiceItemId) &&
            step.invoiceItemId === selectedInvoiceItemId;
          const hasReason = Boolean(step.reason && step.reason.trim());

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onSelectStep?.(step)}
              title={
                hasReason
                  ? step.reason!
                  : "No reason given — please check this before confirming."
              }
              className={clsx(
                "w-full px-3 py-2 text-left transition-colors",
                isLinked
                  ? "bg-[#EFF6FF]"
                  : "bg-white hover:bg-[#F8FAFC]"
              )}
            >
              <div className="flex items-start justify-between gap-3 text-[12.5px]">
                <span className="text-[#334155] leading-snug">
                  – {step.label}
                  {step.clauseRef ? ` (${step.clauseRef})` : ""}
                </span>
                <span className="font-mono font-semibold text-[#DC2626] tabular-nums whitespace-nowrap shrink-0">
                  − {formatINR(Math.abs(step.amount)).replace("₹", "₹ ")}
                </span>
              </div>
              {!hasReason && (
                <div className="mt-0.5 text-[11px] font-medium text-[#B45309]">
                  No reason given — please check this before confirming.
                </div>
              )}
            </button>
          );
        })}

        <div className="flex items-center justify-between gap-3 px-3 py-2.5 bg-[#D1F2D9] text-[13.5px]">
          <span className="font-bold text-[#0F172A]">
            We can pay (estimate)
          </span>
          <span className="font-mono font-bold text-[#14532D] tabular-nums whitespace-nowrap">
            {formatINR(waterfall.finalPayable).replace("₹", "₹ ")}
          </span>
        </div>
      </div>
    </section>
  );
}
