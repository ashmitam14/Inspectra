"use client";

import React from "react";

interface AnchorPoint {
  x: number;
  y: number;
}

interface EvidenceThreadOverlayProps {
  photoAnchor: AnchorPoint | null;
  clauseAnchor: AnchorPoint | null;
  invoiceAnchor: AnchorPoint | null;
  containerWidth: number;
  containerHeight: number;
  color?: string;
}

/**
 * Draws thin SVG Bezier connector threads linking ONLY the currently selected
 * invoice line item -> matching photo bounding box -> applicable policy clause.
 */
export function EvidenceThreadOverlay({
  photoAnchor,
  clauseAnchor,
  invoiceAnchor,
  containerWidth,
  containerHeight,
  color = "#1B7F5B",
}: EvidenceThreadOverlayProps) {
  if (containerWidth < 760) return null; // Only draw across side-by-side desktop columns
  if (!photoAnchor && !clauseAnchor && !invoiceAnchor) return null;

  const makeCurve = (a: AnchorPoint, b: AnchorPoint) => {
    const midX = (a.x + b.x) / 2;
    return `M ${a.x} ${a.y} C ${midX} ${a.y}, ${midX} ${b.y}, ${b.x} ${b.y}`;
  };

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-visible"
      width={containerWidth}
      height={containerHeight}
    >
      {/* Photo box -> Policy clause OR Invoice item */}
      {photoAnchor && clauseAnchor && (
        <path
          d={makeCurve(photoAnchor, clauseAnchor)}
          fill="none"
          stroke={color}
          strokeWidth={1.6}
          strokeDasharray="4 3"
          opacity={0.78}
        />
      )}

      {clauseAnchor && invoiceAnchor && (
        <path
          d={makeCurve(clauseAnchor, invoiceAnchor)}
          fill="none"
          stroke={color}
          strokeWidth={1.6}
          opacity={0.85}
        />
      )}

      {!clauseAnchor && photoAnchor && invoiceAnchor && (
        <path
          d={makeCurve(photoAnchor, invoiceAnchor)}
          fill="none"
          stroke={color}
          strokeWidth={1.6}
          strokeDasharray="4 3"
          opacity={0.85}
        />
      )}

      {/* Anchor endpoints */}
      {photoAnchor && (
        <g>
          <circle cx={photoAnchor.x} cy={photoAnchor.y} r={5} fill="#FFFFFF" stroke={color} strokeWidth={2} />
          <circle cx={photoAnchor.x} cy={photoAnchor.y} r={2} fill={color} />
        </g>
      )}
      {clauseAnchor && (
        <g>
          <circle cx={clauseAnchor.x} cy={clauseAnchor.y} r={4.5} fill="#FFFFFF" stroke={color} strokeWidth={2} />
          <circle cx={clauseAnchor.x} cy={clauseAnchor.y} r={1.8} fill={color} />
        </g>
      )}
      {invoiceAnchor && (
        <g>
          <circle cx={invoiceAnchor.x} cy={invoiceAnchor.y} r={4.5} fill="#FFFFFF" stroke={color} strokeWidth={2} />
          <circle cx={invoiceAnchor.x} cy={invoiceAnchor.y} r={1.8} fill={color} />
        </g>
      )}
    </svg>
  );
}
