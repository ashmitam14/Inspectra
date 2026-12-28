"use client";

import React, { useState } from "react";
import {
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileBarChart2,
  Download,
  Sliders,
  HelpCircle,
  ArrowRight,
  Info,
} from "lucide-react";
import clsx from "clsx";
import type { CaseHistoryItem, ClaimAnalysis, ClaimStatus } from "@/types/claim";
import { formatINR, getStatusLabel } from "@/lib/format";

function StatusBadge({ status }: { status: ClaimStatus }) {
  const styles =
    status === "approved"
      ? "border-accent-green-border bg-accent-green-soft text-accent-green"
      : status === "escalated"
        ? "border-accent-red-border bg-accent-red-soft text-accent-red"
        : "border-accent-amber-border bg-accent-amber-soft text-accent-amber";
  const Icon =
    status === "approved"
      ? CheckCircle2
      : status === "escalated"
        ? AlertTriangle
        : Clock;
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold",
        styles
      )}
    >
      <Icon className="h-3 w-3" />
      {getStatusLabel(status)}
    </span>
  );
}

export function CaseHistoryView({
  cases,
  onOpenClaim,
}: {
  cases: CaseHistoryItem[];
  onOpenClaim: (claimNumber: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const filtered = cases.filter((c) => {
    const matchesQ =
      !query.trim() ||
      c.claimNumber.toLowerCase().includes(query.toLowerCase()) ||
      c.registration.toLowerCase().includes(query.toLowerCase()) ||
      c.insuredName.toLowerCase().includes(query.toLowerCase()) ||
      c.vehicle.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = filterStatus === "all" || c.status === filterStatus;
    return matchesQ && matchesStatus;
  });

  return (
    <div className="p-5 max-w-[1260px] space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-rule pb-3">
        <div>
          <h2 className="text-[19px] font-bold text-ink">Case History</h2>
          <p className="text-[12.5px] text-ink-muted">
            Prior assigned motor claims and recorded investigator decisions (sample data).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-ink-subtle absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search claim, plate, insured…"
              className="rounded-md border border-rule bg-paper pl-8 pr-3 py-1.5 text-[12.5px] text-ink w-[230px]"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            aria-label="Filter by claim status"
            className="rounded-md border border-rule bg-paper px-2.5 py-1.5 text-[12.5px] text-ink"
          >
            <option value="all">All Statuses</option>
            <option value="under_review">Under Review</option>
            <option value="approved">Approved</option>
            <option value="partly_approved">Partly Approved</option>
            <option value="escalated">Escalated</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-md border border-rule bg-paper">
        <table className="w-full text-[12.5px] border-collapse">
          <thead>
            <tr className="bg-canvas border-b border-rule text-left text-[11.5px] uppercase tracking-wide text-ink-subtle">
              <th className="px-4 py-2.5 font-semibold">Claim No.</th>
              <th className="px-4 py-2.5 font-semibold">Vehicle</th>
              <th className="px-4 py-2.5 font-semibold">Insured</th>
              <th className="px-4 py-2.5 font-semibold">Submitted</th>
              <th className="px-4 py-2.5 font-semibold text-right">Billed</th>
              <th className="px-4 py-2.5 font-semibold text-right">Payable</th>
              <th className="px-4 py-2.5 font-semibold">Status</th>
              <th className="px-4 py-2.5 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule">
            {filtered.map((c) => (
              <tr key={c.claimNumber} className="hover:bg-canvas/70 transition-colors">
                <td className="px-4 py-3 font-mono font-bold text-ink tabular-nums">
                  {c.claimNumber}
                </td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-ink">{c.vehicle}</div>
                  <div className="font-mono text-[11px] text-ink-subtle">{c.registration}</div>
                </td>
                <td className="px-4 py-3 text-ink-muted">{c.insuredName}</td>
                <td className="px-4 py-3 font-mono text-[12px] text-ink-muted tabular-nums">
                  {c.submittedDate}
                </td>
                <td className="px-4 py-3 text-right font-mono font-semibold text-ink tabular-nums">
                  {formatINR(c.billedAmount)}
                </td>
                <td className="px-4 py-3 text-right font-mono font-semibold text-accent-green tabular-nums">
                  {formatINR(c.payableAmount)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={c.status} />
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onOpenClaim(c.claimNumber)}
                    className="inline-flex items-center gap-1 rounded border border-rule bg-paper px-2.5 py-1 text-[11.5px] font-semibold text-ink hover:border-ink"
                  >
                    Open Desk
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-ink-muted">
                  No cases match your current search filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ReportsView({
  claim,
  onExportCorrections,
  correctionsCount,
  onOpenSummary,
}: {
  claim: ClaimAnalysis;
  onExportCorrections: () => void;
  correctionsCount: number;
  onOpenSummary: () => void;
}) {
  return (
    <div className="p-5 max-w-[1060px] space-y-5">
      <div className="border-b border-rule pb-3">
        <h2 className="text-[19px] font-bold text-ink">Reports & Exports</h2>
        <p className="text-[12.5px] text-ink-muted">
          Download audit-ready case dossiers and investigator correction logs.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-md border border-rule bg-paper p-4 space-y-3">
          <div className="flex items-center gap-2 text-ink font-bold text-[14px]">
            <FileBarChart2 className="h-4.5 w-4.5 text-accent-green" />
            Printable Case Summary — {claim.claimNumber}
          </div>
          <p className="text-[12.5px] text-ink-muted leading-snug">
            Includes vehicle details, decision stamp, itemised rupee reconciliation ({formatINR(claim.billedAmount)} → {formatINR(claim.payableAmount)}), timeline consistency flags, and written rationale.
          </p>
          <button
            type="button"
            onClick={onOpenSummary}
            className="inline-flex items-center gap-1.5 rounded-md bg-accent-green px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#16684A]"
          >
            Preview & Print Report
          </button>
        </div>

        <div className="rounded-md border border-rule bg-paper p-4 space-y-3">
          <div className="flex items-center gap-2 text-ink font-bold text-[14px]">
            <Download className="h-4.5 w-4.5 text-ink" />
            Correction Training Dataset (JSON)
          </div>
          <p className="text-[12.5px] text-ink-muted leading-snug">
            Export {correctionsCount} preserved original-vs-corrected annotations and extracted fields to benchmark and fine-tune downstream inspection models.
          </p>
          <button
            type="button"
            onClick={onExportCorrections}
            className="inline-flex items-center gap-1.5 rounded-md border border-ink bg-paper px-3.5 py-2 text-[12.5px] font-semibold text-ink hover:bg-canvas"
          >
            Download JSON Dataset
          </button>
        </div>
      </div>
    </div>
  );
}

export function SettingsView({ claim }: { claim: ClaimAnalysis }) {
  return (
    <div className="p-5 max-w-[820px] space-y-5">
      <div className="border-b border-rule pb-3">
        <h2 className="text-[19px] font-bold text-ink flex items-center gap-2">
          <Sliders className="h-4.5 w-4.5" />
          Investigator Settings
        </h2>
        <p className="text-[12.5px] text-ink-muted">
          Local workstation preferences and backend integration status.
        </p>
      </div>

      <div className="rounded-md border border-rule bg-paper divide-y divide-rule text-[13px]">
        <div className="p-4 flex items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-ink">Active Investigator</div>
            <div className="text-[12px] text-ink-muted">
              {claim.investigator.name} · {claim.investigator.role} ({claim.investigator.id})
            </div>
          </div>
          <span className="rounded border border-accent-green-border bg-accent-green-soft px-2 py-0.5 text-[11px] font-semibold text-accent-green">
            Signed in (Mock)
          </span>
        </div>

        <div className="p-4 flex items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-ink">Analysis API Endpoint</div>
            <div className="font-mono text-[11.5px] text-ink-muted mt-0.5">
              src/lib/analyzeClaim.ts → Mocked sample data (swap with FastAPI POST /analyze-claim)
            </div>
          </div>
          <span className="rounded border border-accent-amber-border bg-accent-amber-soft px-2 py-0.5 text-[11px] font-semibold text-accent-amber">
            Sample mode
          </span>
        </div>

        <div className="p-4 flex items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-ink">Manual Review Confidence Threshold</div>
            <div className="text-[12px] text-ink-muted">
              Detections and extracted fields below 0.85 display &ldquo;Check manually&rdquo;.
            </div>
          </div>
          <span className="font-mono font-bold text-ink tabular-nums">0.85</span>
        </div>
      </div>
    </div>
  );
}

export function HelpView() {
  return (
    <div className="p-5 max-w-[820px] space-y-5">
      <div className="border-b border-rule pb-3">
        <h2 className="text-[19px] font-bold text-ink flex items-center gap-2">
          <HelpCircle className="h-4.5 w-4.5" />
          Evidence Desk Guide
        </h2>
        <p className="text-[12.5px] text-ink-muted">
          Core principles of the SafeClaim Investigator workstation.
        </p>
      </div>

      <div className="space-y-3 text-[13px]">
        {[
          {
            title: "Trace every finding and rupee",
            body: "Click any invoice line in the Evidence Desk to highlight the matching bounding box on the vehicle photograph and the applicable policy clause, connected by the thin Evidence Thread.",
          },
          {
            title: "Never declare fraud automatically",
            body: "Timeline discrepancies, low-confidence matches, and missing documents are always labelled \"Needs Review\" or \"Check manually\". Final determination rests with the investigator.",
          },
          {
            title: "Correction Mode preserves originals",
            body: "Toggle Correction Mode to drag or redraw Konva bounding boxes, rename detected parts, or edit extracted PDF fields. Originals remain intact and export cleanly to JSON.",
          },
          {
            title: "Missing values read \"Not found\"",
            body: "Fields absent from source documents (such as Odometer Reading or Aftermarket Endorsement) explicitly show \"Not found\" instead of placeholder or guessed numbers.",
          },
        ].map((item) => (
          <div key={item.title} className="rounded-md border border-rule bg-paper p-4">
            <div className="font-bold text-ink flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-accent-green shrink-0" />
              {item.title}
            </div>
            <p className="text-[12.5px] text-ink-muted mt-1 leading-relaxed">{item.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
