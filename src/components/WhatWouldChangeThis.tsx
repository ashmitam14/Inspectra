"use client";

import React from "react";
import { Lightbulb } from "lucide-react";
import clsx from "clsx";
import type { InvoiceLineItem } from "@/types/claim";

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
      <section className="rounded-lg border border-[#DCE3EC] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] text-[12.5px] text-[#475569]">
        <h2 className="text-[14.5px] font-bold text-[#0F172A] mb-2">
          What would change this?
        </h2>
        <p>Everything on the bill is backed by evidence.</p>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="wwct-heading"
      className="flex flex-col rounded-lg border border-[#DCE3EC] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] h-full"
    >
      <div className="flex items-center gap-2 mb-2">
        <Lightbulb className="h-4.5 w-4.5 text-[#1D4ED8] shrink-0" />
        <h2
          id="wwct-heading"
          className="text-[14.5px] font-bold tracking-tight text-[#0F172A]"
        >
          What would change this?
        </h2>
      </div>

      <p className="text-[12.5px] font-medium text-[#1E293B]">
        {activeItem.whatWouldChange.title}
      </p>

      <ul className="mt-1.5 space-y-1 text-[12px] text-[#334155] list-disc pl-4 leading-snug">
        {activeItem.whatWouldChange.requiredEvidence.slice(0, 3).map((req, i) => (
          <li key={i}>{req}</li>
        ))}
      </ul>

      {deductedItems.length > 1 && (
        <div className="mt-auto pt-3 flex flex-wrap gap-1.5">
          {deductedItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item)}
              className={clsx(
                "text-[11px] font-medium rounded px-2 py-0.5 transition-colors border",
                item.id === activeItem.id
                  ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]"
                  : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A]"
              )}
            >
              {item.description}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
