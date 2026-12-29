"use client";

import React, { useState } from "react";
import clsx from "clsx";
import type { DamageMapCategory, DamageMapPart } from "@/types/claim";

interface CarDamageMapProps {
  parts: DamageMapPart[];
  activeInvoiceItemId: string | null;
  onSelectPart: (part: DamageMapPart) => void;
}

const CATEGORY_META: Record<
  DamageMapCategory,
  { label: string; dot: string; fill: string; stroke: string }
> = {
  seen_and_billed: {
    label: "Seen & Billed",
    dot: "bg-[#16A34A]",
    fill: "#22A958",
    stroke: "#15803D",
  },
  billed_not_seen: {
    label: "Billed but Not Seen",
    dot: "bg-[#F59E0B]",
    fill: "#F5B82E",
    stroke: "#B45309",
  },
  not_billed: {
    label: "Not Billed",
    dot: "bg-[#94A3B8]",
    fill: "#94A3B8",
    stroke: "#64748B",
  },
};

export function CarDamageMap({
  parts,
  activeInvoiceItemId,
  onSelectPart,
}: CarDamageMapProps) {
  const [hoveredPart, setHoveredPart] = useState<DamageMapPart | null>(null);

  const countByCat = (cat: DamageMapCategory) =>
    parts.filter((p) => p.category === cat).length;

  const getPart = (zone: DamageMapPart["zone"]) =>
    parts.find((p) => p.zone === zone);

  const zoneColors = (zone: DamageMapPart["zone"]) => {
    const part = getPart(zone);
    if (!part) return null;
    const isActive =
      Boolean(part.linkedInvoiceItemId) &&
      part.linkedInvoiceItemId === activeInvoiceItemId;
    return {
      part,
      ...CATEGORY_META[part.category],
      isActive,
    };
  };

  const frontBumper = zoneColors("front_bumper");
  const headlightRH = zoneColors("headlight_rh");
  const radiator = zoneColors("radiator");
  const fenderRH = zoneColors("fender_rh");
  const doorLH = zoneColors("door_lh");

  return (
    <section
      aria-labelledby="damage-map-heading"
      className="flex flex-col rounded-lg border border-[#DCE3EC] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] h-full"
    >
      <h2
        id="damage-map-heading"
        className="text-[14.5px] font-bold tracking-tight text-[#0F172A] mb-3"
      >
        Car Damage Map
      </h2>

      <div className="flex items-center gap-4 flex-1 my-auto">
        <svg
          viewBox="0 0 110 185"
          className="h-[158px] w-[96px] shrink-0"
          role="img"
          aria-label="Top-down car diagram showing damage status per part"
        >
          {/* Wheels */}
          <rect x="9" y="34" width="10" height="27" rx="3" fill="#1E293B" />
          <rect x="91" y="34" width="10" height="27" rx="3" fill="#1E293B" />
          <rect x="9" y="122" width="10" height="27" rx="3" fill="#1E293B" />
          <rect x="91" y="122" width="10" height="27" rx="3" fill="#1E293B" />

          {/* Side mirrors */}
          <path d="M 19 64 L 8 60 L 9 67 L 19 69 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />
          <path d="M 91 64 L 102 60 L 101 67 L 91 69 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />

          {/* Body shell */}
          <path
            d="M 27 14 Q 55 4 83 14 Q 93 22 93 40 L 93 146 Q 93 166 80 174 Q 55 180 30 174 Q 17 166 17 146 L 17 40 Q 17 22 27 14 Z"
            fill="#F1F5F9"
            stroke="#334155"
            strokeWidth="1.4"
          />

          {/* Hood */}
          <path
            d="M 26 24 Q 55 16 84 24 L 81 58 Q 55 54 29 58 Z"
            fill="#E2E8F0"
            stroke="#94A3B8"
            strokeWidth="1"
          />

          {/* Windshield */}
          <path
            d="M 26 60 Q 55 54 84 60 L 79 80 Q 55 77 31 80 Z"
            fill="#334155"
          />

          {/* Cabin roof */}
          <rect
            x="29"
            y="82"
            width="52"
            height="48"
            rx="6"
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth="1"
          />

          {/* Rear window */}
          <path
            d="M 31 132 Q 55 136 79 132 L 83 150 Q 55 154 27 150 Z"
            fill="#334155"
          />

          {/* Trunk */}
          <path
            d="M 27 152 Q 55 157 83 152 L 80 169 Q 55 174 30 169 Z"
            fill="#E2E8F0"
            stroke="#94A3B8"
            strokeWidth="1"
          />

          {frontBumper && (
            <path
              d="M 25 13 Q 55 5 85 13 L 82 22 Q 55 16 28 22 Z"
              fill={frontBumper.fill}
              stroke={frontBumper.isActive ? "#13294B" : frontBumper.stroke}
              strokeWidth={frontBumper.isActive ? 2.4 : 1.1}
              className="cursor-pointer transition-opacity hover:opacity-85"
              onClick={() => onSelectPart(frontBumper.part)}
              onMouseEnter={() => setHoveredPart(frontBumper.part)}
              onMouseLeave={() => setHoveredPart(null)}
            >
              <title>{frontBumper.part.name}</title>
            </path>
          )}

          {radiator && (
            <rect
              x="40"
              y="22"
              width="30"
              height="10"
              rx="2"
              fill={radiator.fill}
              stroke={radiator.isActive ? "#13294B" : radiator.stroke}
              strokeWidth={radiator.isActive ? 2.2 : 1}
              className="cursor-pointer transition-opacity hover:opacity-85"
              onClick={() => onSelectPart(radiator.part)}
              onMouseEnter={() => setHoveredPart(radiator.part)}
              onMouseLeave={() => setHoveredPart(null)}
            >
              <title>{radiator.part.name}</title>
            </rect>
          )}

          {headlightRH && (
            <path
              d="M 72 17 L 86 22 L 84 31 L 70 26 Z"
              fill={headlightRH.fill}
              stroke={headlightRH.isActive ? "#13294B" : headlightRH.stroke}
              strokeWidth={headlightRH.isActive ? 2.4 : 1.1}
              className="cursor-pointer transition-opacity hover:opacity-85"
              onClick={() => onSelectPart(headlightRH.part)}
              onMouseEnter={() => setHoveredPart(headlightRH.part)}
              onMouseLeave={() => setHoveredPart(null)}
            >
              <title>{headlightRH.part.name}</title>
            </path>
          )}

          {fenderRH && (
            <path
              d="M 86 30 L 96 36 L 96 66 L 86 60 Z"
              fill={fenderRH.fill}
              stroke={fenderRH.isActive ? "#13294B" : fenderRH.stroke}
              strokeWidth={fenderRH.isActive ? 2.4 : 1.1}
              className="cursor-pointer transition-opacity hover:opacity-85"
              onClick={() => onSelectPart(fenderRH.part)}
              onMouseEnter={() => setHoveredPart(fenderRH.part)}
              onMouseLeave={() => setHoveredPart(null)}
            >
              <title>{fenderRH.part.name}</title>
            </path>
          )}

          {doorLH && (
            <rect
              x="12"
              y="76"
              width="9"
              height="38"
              rx="2"
              fill={doorLH.fill}
              stroke={doorLH.isActive ? "#13294B" : doorLH.stroke}
              strokeWidth={doorLH.isActive ? 2.2 : 1.1}
              className="cursor-pointer transition-opacity hover:opacity-85"
              onClick={() => onSelectPart(doorLH.part)}
              onMouseEnter={() => setHoveredPart(doorLH.part)}
              onMouseLeave={() => setHoveredPart(null)}
            >
              <title>{doorLH.part.name}</title>
            </rect>
          )}
        </svg>

        <div className="flex-1 min-w-0 space-y-2.5">
          {(["seen_and_billed", "billed_not_seen", "not_billed"] as const).map(
            (cat) => {
              const meta = CATEGORY_META[cat];
              const count = countByCat(cat);
              return (
                <div key={cat} className="flex items-center gap-2 text-[13px]">
                  <span
                    className={clsx("h-3 w-3 shrink-0 rounded-sm", meta.dot)}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-[#1E293B]">
                    {meta.label} ({count})
                  </span>
                </div>
              );
            }
          )}
          {hoveredPart && (
            <p className="pt-1.5 border-t border-[#E2E8F0] text-[11.5px] text-[#475569] leading-snug">
              <strong className="text-[#0F172A]">{hoveredPart.name}:</strong>{" "}
              {hoveredPart.note}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
