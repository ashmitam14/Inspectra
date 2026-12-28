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
    dot: "bg-accent-green",
    fill: "#1B7F5B",
    stroke: "#0F5138",
  },
  billed_not_seen: {
    label: "Billed but Not Seen",
    dot: "bg-accent-amber",
    fill: "#B7791F",
    stroke: "#7C5214",
  },
  not_billed: {
    label: "Not Billed",
    dot: "bg-[#64748B]",
    fill: "#94A3B8",
    stroke: "#475569",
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
      part.linkedInvoiceItemId &&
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
      className="flex flex-col rounded-md border border-rule bg-paper p-3.5"
    >
      <div className="flex items-center gap-2 mb-2.5">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white tabular-nums">
          3
        </span>
        <h2
          id="damage-map-heading"
          className="text-[13.5px] font-bold text-ink tracking-tight"
        >
          Car Damage Map
        </h2>
      </div>

      <div className="flex items-center gap-4 flex-1">
        {/* Top-down technical blueprint sedan */}
        <svg
          viewBox="0 0 110 185"
          className="h-[146px] w-[88px] shrink-0"
          role="img"
          aria-label="Top-down technical car diagram showing damage status per part"
        >
          {/* Wheels */}
          <rect x="10" y="34" width="9" height="26" rx="3" fill="#14213D" />
          <rect x="91" y="34" width="9" height="26" rx="3" fill="#14213D" />
          <rect x="10" y="122" width="9" height="26" rx="3" fill="#14213D" />
          <rect x="91" y="122" width="9" height="26" rx="3" fill="#14213D" />

          {/* Side mirrors */}
          <path d="M 19 64 L 8 60 L 9 67 L 19 69 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />
          <path d="M 91 64 L 102 60 L 101 67 L 91 69 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />

          {/* Main body shell */}
          <path
            d="M 27 14 Q 55 4 83 14 Q 93 22 93 40 L 93 146 Q 93 166 80 174 Q 55 180 30 174 Q 17 166 17 146 L 17 40 Q 17 22 27 14 Z"
            fill="#F1F5F9"
            stroke="#334155"
            strokeWidth="1.5"
          />

          {/* Hood */}
          <path
            d="M 26 24 Q 55 16 84 24 L 81 58 Q 55 54 29 58 Z"
            fill="#E2E8F0"
            stroke="#64748B"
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
            stroke="#64748B"
            strokeWidth="1"
          />

          {/* Rear window */}
          <path
            d="M 31 132 Q 55 136 79 132 L 83 150 Q 55 154 27 150 Z"
            fill="#334155"
          />

          {/* Trunk lid */}
          <path
            d="M 27 152 Q 55 157 83 152 L 80 169 Q 55 174 30 169 Z"
            fill="#E2E8F0"
            stroke="#64748B"
            strokeWidth="1"
          />

          {/* Interactive Zone: Front Bumper */}
          {frontBumper && (
            <path
              d="M 25 13 Q 55 5 85 13 L 82 22 Q 55 16 28 22 Z"
              fill={frontBumper.fill}
              stroke={frontBumper.isActive ? "#14213D" : frontBumper.stroke}
              strokeWidth={frontBumper.isActive ? 2.5 : 1.2}
              className="cursor-pointer transition-opacity hover:opacity-85"
              onClick={() => onSelectPart(frontBumper.part)}
              onMouseEnter={() => setHoveredPart(frontBumper.part)}
              onMouseLeave={() => setHoveredPart(null)}
            >
              <title>{frontBumper.part.name}</title>
            </path>
          )}

          {/* Interactive Zone: Radiator Support */}
          {radiator && (
            <rect
              x="40"
              y="22"
              width="30"
              height="10"
              rx="2"
              fill={radiator.fill}
              stroke={radiator.isActive ? "#14213D" : radiator.stroke}
              strokeWidth={radiator.isActive ? 2.2 : 1}
              className="cursor-pointer transition-opacity hover:opacity-85"
              onClick={() => onSelectPart(radiator.part)}
              onMouseEnter={() => setHoveredPart(radiator.part)}
              onMouseLeave={() => setHoveredPart(null)}
            >
              <title>{radiator.part.name}</title>
            </rect>
          )}

          {/* Interactive Zone: Headlight RH */}
          {headlightRH && (
            <path
              d="M 72 17 L 86 22 L 84 31 L 70 26 Z"
              fill={headlightRH.fill}
              stroke={headlightRH.isActive ? "#14213D" : headlightRH.stroke}
              strokeWidth={headlightRH.isActive ? 2.4 : 1.1}
              className="cursor-pointer transition-opacity hover:opacity-85"
              onClick={() => onSelectPart(headlightRH.part)}
              onMouseEnter={() => setHoveredPart(headlightRH.part)}
              onMouseLeave={() => setHoveredPart(null)}
            >
              <title>{headlightRH.part.name}</title>
            </path>
          )}

          {/* Interactive Zone: Right Fender */}
          {fenderRH && (
            <path
              d="M 86 30 L 95 36 L 95 62 L 86 58 Z"
              fill={fenderRH.fill}
              stroke={fenderRH.isActive ? "#14213D" : fenderRH.stroke}
              strokeWidth={fenderRH.isActive ? 2.4 : 1.1}
              className="cursor-pointer transition-opacity hover:opacity-85"
              onClick={() => onSelectPart(fenderRH.part)}
              onMouseEnter={() => setHoveredPart(fenderRH.part)}
              onMouseLeave={() => setHoveredPart(null)}
            >
              <title>{fenderRH.part.name}</title>
            </path>
          )}

          {/* Interactive Zone: Left Door Trim (Not Billed) */}
          {doorLH && (
            <rect
              x="14"
              y="76"
              width="7"
              height="38"
              rx="2"
              fill={doorLH.fill}
              stroke={doorLH.isActive ? "#14213D" : doorLH.stroke}
              strokeWidth={doorLH.isActive ? 2.2 : 1.1}
              className="cursor-pointer transition-opacity hover:opacity-85"
              onClick={() => onSelectPart(doorLH.part)}
              onMouseEnter={() => setHoveredPart(doorLH.part)}
              onMouseLeave={() => setHoveredPart(null)}
            >
              <title>{doorLH.part.name}</title>
            </rect>
          )}

          {/* Compass labels */}
          <text x="55" y="10" textAnchor="middle" fontSize="6.5" fill="#64748B" fontFamily="IBM Plex Mono, monospace">
            FRONT
          </text>
          <text x="55" y="183" textAnchor="middle" fontSize="6.5" fill="#64748B" fontFamily="IBM Plex Mono, monospace">
            REAR
          </text>
        </svg>

        {/* Legend with exact counts & interactive selection */}
        <div className="flex-1 min-w-0 space-y-2.5">
          {(["seen_and_billed", "billed_not_seen", "not_billed"] as const).map(
            (cat) => {
              const meta = CATEGORY_META[cat];
              const count = countByCat(cat);
              return (
                <div key={cat} className="flex items-start gap-2 text-[12px]">
                  <span
                    className={clsx(
                      "mt-1 h-2.5 w-2.5 shrink-0 rounded-full",
                      meta.dot
                    )}
                    aria-hidden="true"
                  />
                  <div className="leading-tight">
                    <span className="font-semibold text-ink">
                      {meta.label}
                    </span>{" "}
                    <span className="font-mono text-[11.5px] text-ink-subtle tabular-nums">
                      ({count})
                    </span>
                  </div>
                </div>
              );
            }
          )}

          <div className="pt-1.5 border-t border-rule text-[11px] text-ink-muted leading-snug min-h-[34px]">
            {hoveredPart ? (
              <>
                <span className="font-semibold text-ink">
                  {hoveredPart.name}:
                </span>{" "}
                {hoveredPart.note}
              </>
            ) : (
              "Click any highlighted vehicle zone to trace it to the photo and invoice line."
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
