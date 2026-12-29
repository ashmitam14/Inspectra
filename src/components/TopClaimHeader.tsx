"use client";

import React from "react";
import { ArrowLeft, Car, Check } from "lucide-react";
import clsx from "clsx";
import type { ClaimAnalysis, ClaimStatus } from "@/types/claim";
import { formatINR, getStatusLabel } from "@/lib/format";

interface TopClaimHeaderProps {
  claim: ClaimAnalysis;
  activeStatus: ClaimStatus;
  onBackToClaims: () => void;
  onJumpToDecision: () => void;
  hasDecision: boolean;
}

export function TopClaimHeader({
  claim,
  activeStatus,
  onBackToClaims,
  onJumpToDecision,
  hasDecision,
}: TopClaimHeaderProps) {
  const statusPillClass =
    activeStatus === "approved"
      ? "bg-[#DCFCE7] text-[#166534] border-[#BBF7D0]"
      : activeStatus === "escalated"
        ? "bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]"
        : "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]";

  return (
    <div className="border-b border-[#DCE3EC] bg-white no-print">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-4 md:px-5 py-2.5">
        {/* Left & center single ruled strip matching Inspectra header */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 min-w-0">
          <button
            type="button"
            onClick={onBackToClaims}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#334155] hover:text-[#13294B] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Claims
          </button>

          <span className="hidden sm:inline h-5 w-px bg-[#DCE3EC]" aria-hidden="true" />

          <h1 className="text-[16px] md:text-[17px] font-bold tracking-tight text-[#0F172A] whitespace-nowrap">
            Claim {claim.claimNumber}
          </h1>

          <span className="hidden md:inline h-5 w-px bg-[#DCE3EC]" aria-hidden="true" />

          <div className="inline-flex items-center gap-1.5 text-[13px] text-[#334155] whitespace-nowrap">
            <Car className="h-4 w-4 text-[#475569] shrink-0" />
            <span className="font-mono font-medium text-[#1E293B]">
              {claim.vehicle.registration}
            </span>
            <span className="text-[#64748B]">–</span>
            <span>
              {claim.vehicle.make} {claim.vehicle.model}
            </span>
          </div>

          <span className="hidden lg:inline h-5 w-px bg-[#DCE3EC]" aria-hidden="true" />

          <span
            className={clsx(
              "inline-flex items-center rounded-md border px-2.5 py-0.5 text-[12px] font-semibold whitespace-nowrap",
              statusPillClass
            )}
          >
            {getStatusLabel(activeStatus)}
          </span>

          <span className="hidden xl:inline h-5 w-px bg-[#DCE3EC]" aria-hidden="true" />

          <div className="text-[13px] text-[#334155] whitespace-nowrap tabular-nums">
            Billed:{" "}
            <strong className="font-bold text-[#0F172A]">
              {formatINR(claim.billedAmount).replace("₹", "₹ ")}
            </strong>
          </div>

          <span className="hidden xl:inline h-5 w-px bg-[#DCE3EC]" aria-hidden="true" />

          <div className="text-[13px] text-[#334155] whitespace-nowrap tabular-nums">
            We can pay (estimate):{" "}
            <strong className="font-bold text-[#15803D]">
              {formatINR(claim.payableAmount).replace("₹", "₹ ")}
            </strong>
          </div>
        </div>

        {/* Right: Navy Record decision CTA */}
        <button
          type="button"
          onClick={onJumpToDecision}
          className={clsx(
            "inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-[13px] font-semibold text-white shadow-sm transition-colors whitespace-nowrap",
            hasDecision
              ? "bg-[#15803D] hover:bg-[#166534]"
              : "bg-[#183868] hover:bg-[#13294B]"
          )}
        >
          <Check className="h-4 w-4" strokeWidth={2.5} />
          {hasDecision ? "Decision saved" : "Record decision"}
        </button>
      </div>
    </div>
  );
}
