"use client";

import React from "react";
import {
  ShieldAlert,
  Camera,
  Receipt,
  AlertTriangle,
  Clock,
  CheckCircle2,
} from "lucide-react";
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
      className="flex flex-col rounded-md border border-rule bg-paper p-3.5"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-ink shrink-0" />
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white tabular-nums">
            4
          </span>
          <h2
            id="timeline-heading"
            className="text-[13.5px] font-bold text-ink tracking-tight"
          >
            Contradiction Timeline
          </h2>
        </div>
        <span className="rounded border border-accent-amber-border bg-accent-amber-soft px-2 py-0.5 text-[10.5px] font-semibold text-accent-amber whitespace-nowrap">
          Needs Review
        </span>
      </div>

      {/* Horizontal ruled timeline */}
      <div className="relative py-2 my-auto">
        {/* Connecting horizontal line */}
        <div
          className="absolute top-[24px] left-[16%] right-[16%] h-[2px] bg-rule"
          aria-hidden="true"
        />
        {/* Amber/red highlight segment between photo & invoice */}
        <div
          className="absolute top-[24px] left-[50%] right-[16%] h-[2px] bg-accent-red"
          aria-hidden="true"
        />

        <div className="relative grid grid-cols-3 gap-2">
          {timeline.map((event) => {
            const Icon =
              event.documentKind === "police_report"
                ? ShieldAlert
                : event.documentKind === "photo"
                  ? Camera
                  : Receipt;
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
                    "relative z-10 flex h-8 w-8 items-center justify-center rounded-md border transition-colors",
                    isFlagged
                      ? "border-accent-red bg-accent-red text-white hover:bg-[#A62E25]"
                      : "border-ink bg-ink text-white hover:bg-[#1E3156]",
                    !clickable && "cursor-default"
                  )}
                  title={
                    clickable
                      ? `Open ${event.source} PDF`
                      : `${event.source} EXIF metadata`
                  }
                >
                  <Icon className="h-4 w-4" />
                </button>
                <div className="mt-2 text-[11.5px] font-bold text-ink leading-tight">
                  {event.source}
                </div>
                <div className="font-mono text-[11px] font-medium text-ink-muted tabular-nums mt-0.5">
                  {event.timestampLabel}
                </div>
                <div className="font-mono text-[10.5px] text-ink-subtle tabular-nums">
                  {event.sublabel}
                </div>
                <div className="mt-1">
                  {isFlagged ? (
                    <span className="inline-flex items-center gap-0.5 rounded bg-accent-red-soft border border-accent-red-border px-1.5 py-0.5 text-[9.5px] font-semibold text-accent-red">
                      Needs Review
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 text-[9.5px] font-semibold text-accent-green">
                      <CheckCircle2 className="h-2.5 w-2.5" />
                      Aligned
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Warning banner — strictly "Needs Review", never fraud verdict */}
      <div className="mt-3 space-y-1.5">
        {warnings.map((w) => (
          <div
            key={w.id}
            role="status"
            className={clsx(
              "rounded-md border px-2.5 py-2 flex items-start gap-2 text-[11.5px]",
              w.severity === "red"
                ? "border-accent-red-border bg-accent-red-soft text-accent-red"
                : "border-accent-amber-border bg-accent-amber-soft text-accent-amber"
            )}
          >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <div className="leading-snug">
              <span className="font-bold">{w.title}</span>{" "}
              <span className="text-[10.5px] font-semibold underline decoration-dotted">
                ({w.statusLabel})
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
