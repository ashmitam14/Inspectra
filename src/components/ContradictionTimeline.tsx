"use client";

import React from "react";
import { FileText, Camera, FileSpreadsheet, AlertTriangle } from "lucide-react";
import clsx from "clsx";
import type { ClaimAnalysis, DocumentKind } from "@/types/claim";

interface ContradictionTimelineProps {
  timeline: ClaimAnalysis["timeline"];
  warnings: ClaimAnalysis["timelineWarnings"];
  onOpenSource?: (kind: DocumentKind) => void;
}

export function ContradictionTimeline({
  timeline,
  warnings,
  onOpenSource,
}: ContradictionTimelineProps) {
  return (
    <section
      aria-labelledby="timeline-heading"
      className="flex flex-col rounded-lg border border-[#DCE3EC] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] h-full"
    >
      <h2
        id="timeline-heading"
        className="text-[14.5px] font-bold tracking-tight text-[#0F172A] mb-3"
      >
        Contradiction Timeline
      </h2>

      {/* Horizontal 3-node timeline matching mockup */}
      <div className="relative py-2 my-auto">
        {/* Horizontal connecting rail */}
        <div
          className="absolute top-[28px] left-[16%] right-[16%] h-[2px] bg-[#94A3B8]"
          aria-hidden="true"
        />

        <div className="relative grid grid-cols-3 gap-2">
          {timeline.map((event) => {
            const Icon =
              event.documentKind === "police_report"
                ? FileText
                : event.documentKind === "photo"
                  ? Camera
                  : FileSpreadsheet;
            const isFlagged = event.status === "needs_review";
            const clickable =
              event.documentKind !== "photo" && Boolean(onOpenSource);

            return (
              <div
                key={event.id}
                className="flex flex-col items-center text-center"
              >
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => {
                    if (event.documentKind !== "photo" && onOpenSource) {
                      onOpenSource(event.documentKind);
                    }
                  }}
                  className={clsx(
                    "relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white shadow-sm transition-transform hover:scale-105",
                    isFlagged ? "bg-[#DC2626]" : "bg-[#2563EB]",
                    !clickable && "cursor-default hover:scale-100"
                  )}
                  title={
                    clickable
                      ? `Open ${event.source} PDF`
                      : `${event.source}`
                  }
                >
                  <Icon className="h-4.5 w-4.5 text-white" />
                </button>

                <div
                  className={clsx(
                    "mt-2 text-[13px] font-bold leading-tight",
                    isFlagged ? "text-[#B91C1C]" : "text-[#0F172A]"
                  )}
                >
                  {event.source}
                </div>
                <div className="mt-0.5 text-[12px] font-medium text-[#1E293B] tabular-nums">
                  {event.timestampLabel}
                </div>
                <div className="text-[11.5px] text-[#475569] tabular-nums">
                  {event.sublabel.replace(" IST", "")}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Warm amber warning bar matching mockup */}
      <div className="mt-3 space-y-2">
        {warnings.map((w) => (
          <div
            key={w.id}
            role="status"
            className="flex items-center gap-2 rounded-md border border-[#FDE68A] bg-[#FEF3C7] px-3 py-2 text-[12.5px] text-[#1E293B]"
          >
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#D97706]" />
            <span>
              <strong className="font-bold">Date mismatch:</strong>{" "}
              {w.title}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
