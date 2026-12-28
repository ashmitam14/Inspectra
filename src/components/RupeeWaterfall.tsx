"use client";

import React, { useState } from "react";
import { IndianRupee } from "lucide-react";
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
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const maxVal = waterfall.garageQuote || 1;
  const chartHeight = 112;
  const barWidth = 42;
  const colGap = 16;
  const startX = 12;
  const topPad = 24;
  const totalWidth =
    startX * 2 + waterfall.steps.length * barWidth + (waterfall.steps.length - 1) * colGap;

  const yForValue = (val: number) =>
    topPad + chartHeight - (Math.max(0, val) / maxVal) * chartHeight;

  const activeStep =
    waterfall.steps.find((s) => s.id === hoveredId) ??
    waterfall.steps.find(
      (s) => s.invoiceItemId && s.invoiceItemId === selectedInvoiceItemId
    ) ??
    null;

  return (
    <section
      aria-labelledby="waterfall-heading"
      className="flex flex-col rounded-md border border-rule bg-paper p-3.5"
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-2">
          <IndianRupee className="h-4 w-4 text-ink shrink-0" />
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white tabular-nums">
            5
          </span>
          <h2
            id="waterfall-heading"
            className="text-[13.5px] font-bold text-ink tracking-tight"
          >
            Rupee Waterfall
          </h2>
        </div>
        <span className="font-mono text-[10.5px] text-ink-subtle tabular-nums">
          Total deductions: {formatINR(-waterfall.totalDeductions)}
        </span>
      </div>

      {/* SVG Financial Waterfall Chart */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${totalWidth} ${topPad + chartHeight + 36}`}
          className="w-full h-[156px]"
          role="img"
          aria-label={`Rupee waterfall from Garage Quote ${formatINR(waterfall.garageQuote)} to Net Payable ${formatINR(waterfall.finalPayable)}`}
        >
          {/* Baseline */}
          <line
            x1={6}
            y1={topPad + chartHeight}
            x2={totalWidth - 6}
            y2={topPad + chartHeight}
            stroke="#CBD5E1"
            strokeWidth={1}
          />

          {waterfall.steps.map((step, idx) => {
            const x = startX + idx * (barWidth + colGap);
            const yTop = yForValue(Math.max(step.runningStart, step.runningEnd));
            const yBot = yForValue(Math.min(step.runningStart, step.runningEnd));
            const barH = Math.max(8, yBot - yTop);

            const fill =
              step.kind === "start"
                ? "#14213D"
                : step.kind === "end"
                  ? "#1B7F5B"
                  : "#C0362C";

            const isLinked =
              step.invoiceItemId &&
              step.invoiceItemId === selectedInvoiceItemId;
            const isHovered = step.id === hoveredId;

            const nextStep = waterfall.steps[idx + 1];
            const connectorY = yForValue(step.runningEnd);

            return (
              <g
                key={step.id}
                onMouseEnter={() => setHoveredId(step.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectStep?.(step)}
                className={clsx(
                  step.invoiceItemId ? "cursor-pointer" : "cursor-default"
                )}
              >
                {/* Connector dashed rule to next step */}
                {nextStep && (
                  <line
                    x1={x + barWidth}
                    y1={connectorY}
                    x2={x + barWidth + colGap}
                    y2={connectorY}
                    stroke="#94A3B8"
                    strokeWidth={1}
                    strokeDasharray="3 2"
                  />
                )}

                {/* Bar */}
                <rect
                  x={x}
                  y={yTop}
                  width={barWidth}
                  height={barH}
                  rx={2}
                  fill={fill}
                  stroke={isLinked || isHovered ? "#14213D" : "none"}
                  strokeWidth={isLinked || isHovered ? 2 : 0}
                  opacity={hoveredId && !isHovered ? 0.72 : 1}
                />

                {/* Numeric value label */}
                <text
                  x={x + barWidth / 2}
                  y={
                    step.kind === "deduction"
                      ? yBot + 11
                      : yTop - 6
                  }
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                  fill={
                    step.kind === "deduction"
                      ? "#C0362C"
                      : step.kind === "end"
                        ? "#1B7F5B"
                        : "#14213D"
                  }
                >
                  {step.kind === "deduction"
                    ? formatINR(step.amount)
                    : formatINR(step.amount)}
                </text>

                {/* Short step label */}
                <text
                  x={x + barWidth / 2}
                  y={topPad + chartHeight + 14}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="600"
                  fontFamily="IBM Plex Sans, sans-serif"
                  fill="#14213D"
                >
                  {step.kind === "deduction"
                    ? `(${step.shortLabel})`
                    : step.shortLabel}
                </text>
                {step.clauseRef && (
                  <text
                    x={x + barWidth / 2}
                    y={topPad + chartHeight + 25}
                    textAnchor="middle"
                    fontSize="7.4"
                    fontFamily="IBM Plex Mono, monospace"
                    fill="#64748B"
                  >
                    {step.clauseRef}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Evidence reference trace line */}
      <div className="mt-1 border-t border-rule pt-1.5 text-[11px] text-ink-muted truncate">
        {activeStep ? (
          <>
            <span className="font-semibold text-ink">{activeStep.label}:</span>{" "}
            <span className="font-mono text-[10.5px]">
              {activeStep.evidenceRef}
              {activeStep.clauseRef ? ` · ${activeStep.clauseRef}` : ""}
            </span>
          </>
        ) : (
          <span className="tabular-nums">
            Reconciled: {formatINR(waterfall.garageQuote)} − {formatINR(waterfall.totalDeductions)} ={" "}
            <strong className="text-accent-green">
              {formatINR(waterfall.finalPayable)}
            </strong>{" "}
            (click any deduction bar to trace).
          </span>
        )}
      </div>
    </section>
  );
}
