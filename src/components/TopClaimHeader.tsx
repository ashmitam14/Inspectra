"use client";

import React from "react";
import {
  Bell,
  Car,
  CheckCircle2,
  Clock,
  Info,
  Menu,
  AlertTriangle,
  FilePlus2,
  LayoutDashboard,
} from "lucide-react";
import clsx from "clsx";
import type { ClaimAnalysis, ClaimStatus } from "@/types/claim";
import { formatINR, getStatusLabel } from "@/lib/format";

interface TopClaimHeaderProps {
  claim: ClaimAnalysis;
  activeStatus: ClaimStatus;
  viewMode: "intake" | "desk";
  onSwitchView: (mode: "intake" | "desk") => void;
  onJumpToDecision: () => void;
  onOpenMobileMenu: () => void;
  hasDecision: boolean;
}

function getStatusStyles(status: ClaimStatus) {
  switch (status) {
    case "approved":
      return {
        bg: "bg-accent-green-soft border-accent-green-border text-accent-green",
        icon: CheckCircle2,
      };
    case "partly_approved":
      return {
        bg: "bg-accent-amber-soft border-accent-amber-border text-accent-amber",
        icon: Clock,
      };
    case "escalated":
      return {
        bg: "bg-accent-red-soft border-accent-red-border text-accent-red",
        icon: AlertTriangle,
      };
    default:
      return {
        bg: "bg-accent-amber-soft border-accent-amber-border text-accent-amber",
        icon: Clock,
      };
  }
}

export function TopClaimHeader({
  claim,
  activeStatus,
  viewMode,
  onSwitchView,
  onJumpToDecision,
  onOpenMobileMenu,
  hasDecision,
}: TopClaimHeaderProps) {
  const statusStyle = getStatusStyles(activeStatus);
  const StatusIcon = statusStyle.icon;

  return (
    <header className="bg-paper border-b border-rule no-print">
      {/* Upper masthead row */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 md:px-5 py-2.5 border-b border-rule">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden rounded-md border border-rule p-1.5 text-ink hover:bg-canvas"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-[18px] md:text-[20px] font-bold tracking-tight text-ink leading-tight">
              Insurance Claim Investigator
            </h1>
            <p className="text-[12px] text-ink-subtle leading-tight mt-0.5">
              Trace. Verify. Decide.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Screen switcher: Intake vs Evidence Desk */}
          <div
            role="tablist"
            aria-label="Workspace screen"
            className="hidden sm:flex items-center rounded-md border border-rule bg-canvas p-0.5 text-[12px] font-medium"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "intake"}
              onClick={() => onSwitchView("intake")}
              className={clsx(
                "flex items-center gap-1.5 rounded px-2.5 py-1 transition-colors",
                viewMode === "intake"
                  ? "bg-paper text-ink border border-rule shadow-panel"
                  : "text-ink-muted hover:text-ink"
              )}
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              Claim Intake
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "desk"}
              onClick={() => onSwitchView("desk")}
              className={clsx(
                "flex items-center gap-1.5 rounded px-2.5 py-1 transition-colors",
                viewMode === "desk"
                  ? "bg-paper text-ink border border-rule shadow-panel"
                  : "text-ink-muted hover:text-ink"
              )}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Evidence Desk
            </button>
          </div>

          {claim.isSampleData && (
            <span
              className="inline-flex items-center gap-1.5 rounded-md border border-accent-amber-border bg-accent-amber-soft px-2.5 py-1 text-[12px] font-semibold text-ink"
              title="Mocked investigation data behind analyzeClaim() boundary"
            >
              <Info className="h-3.5 w-3.5 text-accent-amber" />
              Sample data
            </span>
          )}

          <div className="h-5 w-px bg-rule hidden sm:block" aria-hidden="true" />

          <button
            type="button"
            aria-label="Investigation alerts (1 date mismatch needs review)"
            onClick={onJumpToDecision}
            className="relative rounded-md border border-transparent p-1.5 text-ink hover:bg-canvas hover:border-rule transition-colors"
          >
            <Bell className="h-4.5 w-4.5" />
            <span
              className="absolute top-1 right-1 h-2 w-2 rounded-full bg-accent-red"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Ruled Claim Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-[auto_1.2fr_auto_auto_auto_auto] items-center gap-x-5 gap-y-2.5 px-4 md:px-5 py-2.5 bg-paper">
        <div className="min-w-0">
          <div className="text-[11px] font-medium text-ink-subtle">
            Claim No.
          </div>
          <div className="font-mono text-[14.5px] font-bold text-ink tabular-nums tracking-tight">
            {claim.claimNumber}
          </div>
        </div>

        <div className="min-w-0 md:border-l md:border-rule md:pl-5">
          <div className="text-[11px] font-medium text-ink-subtle">
            Vehicle
          </div>
          <div className="flex items-center gap-1.5 text-[13.5px] font-semibold text-ink truncate">
            <Car className="h-4 w-4 shrink-0 text-ink-muted" />
            <span className="tabular-nums font-mono text-[13px]">
              {claim.vehicle.registration}
            </span>
            <span className="text-ink-subtle">–</span>
            <span className="truncate">
              {claim.vehicle.make} {claim.vehicle.model}
            </span>
          </div>
        </div>

        <div className="md:border-l md:border-rule md:pl-5">
          <div className="text-[11px] font-medium text-ink-subtle mb-0.5">
            Status
          </div>
          <span
            className={clsx(
              "inline-flex items-center gap-1.5 rounded border px-2.5 py-0.5 text-[12px] font-semibold",
              statusStyle.bg
            )}
          >
            <StatusIcon className="h-3.5 w-3.5" />
            {getStatusLabel(activeStatus)}
          </span>
        </div>

        <div className="md:border-l md:border-rule md:pl-5">
          <div className="text-[11px] font-medium text-ink-subtle">
            Billed Amount
          </div>
          <div className="text-[15.5px] font-bold text-ink tabular-nums">
            {formatINR(claim.billedAmount)}
          </div>
        </div>

        <div className="md:border-l md:border-rule md:pl-5">
          <div className="text-[11px] font-medium text-ink-subtle">
            Payable Amount
          </div>
          <div
            className="text-[15.5px] font-bold text-accent-green tabular-nums"
            title="Exact sum: ₹98,500 − ₹18,500 − ₹8,500 − ₹10,700 = ₹60,800"
          >
            {formatINR(claim.payableAmount)}
          </div>
        </div>

        <div className="col-span-2 md:col-span-1 md:justify-self-end">
          <button
            type="button"
            onClick={onJumpToDecision}
            className={clsx(
              "w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-md border px-3.5 py-2 text-[13px] font-semibold transition-colors",
              hasDecision
                ? "border-accent-green bg-accent-green text-white hover:bg-[#16684A]"
                : "border-ink bg-ink text-white hover:bg-[#1E3156]"
            )}
          >
            <CheckCircle2 className="h-4 w-4" />
            {hasDecision ? "Decision Recorded" : "Decision Pending"}
          </button>
        </div>
      </div>
    </header>
  );
}
