"use client";

import React from "react";
import { Lightbulb } from "lucide-react";
import clsx from "clsx";
import type { InvoiceLineItem } from "@/types/claim";
import { formatINR } from "@/lib/format";

interface WhatWouldChangeThisProps {
  invoiceItems: InvoiceLineItem[];
  selectedInvoiceItemId: string | null;
  onSelectItem: (item: InvoiceLineItem) => void;
}

export function WhatWouldChangeThis({
  invoiceItems,
  selectedInvoiceItemId,
  onSelectItem,
}: WhatWouldChangeThisProps) {
  const deductedItems = invoiceItems.filter(
    (i) => i.deductionAmount > 0 && i.whatWouldChange
  );

  const activeItem =
    deductedItems.find((i) => i.id === selectedInvoiceItemId) ??
    deductedItems[0];

  if (!activeItem?.whatWouldChange) {
    return (
      <section className="rounded-md border border-rule bg-paper p-3.5 text-[12.5px] text-ink-muted">
        All invoiced items are approved with verified evidence. No pending reversals.
      </section>
    );
  }

  return (
    <section
      aria-labelledby="wwct-heading"
      className="flex flex-col rounded-md border border-rule bg-paper p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-accent-amber shrink-0" />
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white tabular-nums">
            6
          </span>
          <h2
            id="wwct-heading"
            className="text-[13.5px] font-bold text-ink tracking-tight"
          >
            What would change this?
          </h2>
        </div>

        {/* Switcher pills across deducted items */}
        <div className="flex items-center gap-1 flex-wrap">
          {deductedItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item)}
              className={clsx(
                "rounded border px-1.5 py-0.5 text-[10.5px] font-semibold transition-colors",
                item.id === activeItem.id
                  ? "border-accent-amber bg-accent-amber-soft text-accent-amber"
                  : "border-rule bg-canvas text-ink-muted hover:text-ink"
              )}
            >
              {item.description.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="text-[12.5px] font-semibold text-ink">
        {activeItem.whatWouldChange.title}
      </div>
      <ul className="mt-1.5 space-y-1 text-[12px] text-ink-muted list-disc pl-4">
        {activeItem.whatWouldChange.requiredEvidence.map((req, i) => (
          <li key={i} className="leading-snug">
            {req}
          </li>
        ))}
      </ul>

      <div className="mt-2.5 flex items-center justify-between border-t border-rule pt-2 text-[11px]">
        <span className="font-mono text-ink-subtle">
          Ref: {activeItem.whatWouldChange.clauseRef}
        </span>
        <span className="font-mono font-bold text-accent-green tabular-nums">
          +{formatINR(activeItem.whatWouldChange.potentialRecovery)} reversible
        </span>
      </div>
    </section>
  );
}
