"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Pencil, RotateCcw, Loader2, AlertCircle } from "lucide-react";
import clsx from "clsx";
import type {
  CaseDecisionRecord,
  ClaimAnalysis,
  ClaimStatus,
  CorrectionLogEntry,
  DamageAnnotation,
  DamageMapPart,
  DecisionType,
  DocumentKind,
  InvoiceLineItem,
  UploadSlotId,
  UploadSlotState,
  WaterfallStep,
} from "@/types/claim";
import {
  SAMPLE_CASE_HISTORY,
  createInitialUploadSlots,
  getSampleClaimAnalysis,
} from "@/lib/mockClaim";
import { analyzeClaim } from "@/lib/analyzeClaim";
import { Sidebar, type NavSection } from "./Sidebar";
import { TopClaimHeader } from "./TopClaimHeader";
import { ClaimIntakePanel } from "./ClaimIntakePanel";
import {
  DocumentEvidencePanel,
  type PdfHighlightRequest,
} from "./DocumentEvidencePanel";
import { EvidenceThreadOverlay } from "./EvidenceThreadOverlay";
import { CarDamageMap } from "./CarDamageMap";
import { ContradictionTimeline } from "./ContradictionTimeline";
import { RupeeWaterfall } from "./RupeeWaterfall";
import { WhatWouldChangeThis } from "./WhatWouldChangeThis";
import { DecisionPanel } from "./DecisionPanel";
import { CaseSummaryModal } from "./CaseSummaryModal";
import { CorrectionLogModal } from "./CorrectionLogModal";
import {
  CaseHistoryView,
  HelpView,
  ReportsView,
  SettingsView,
} from "./SecondaryViews";

// Client-only dynamic imports for Konva canvas & react-pdf
const EvidencePhotoViewer = dynamic(() => import("./EvidencePhotoViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[340px] w-full items-center justify-center bg-[#1E2530] text-[12.5px] text-white/80 gap-2">
      <Loader2 className="h-4 w-4 animate-spin" />
      Initialising photo viewer…
    </div>
  ),
});

const DocumentPdfModal = dynamic(() => import("./DocumentPdfModal"), {
  ssr: false,
});

interface AnchorPoint {
  x: number;
  y: number;
}

const MAX_FILE_BYTES = 20 * 1024 * 1024;

export function InvestigatorWorkspace() {
  const [activeSection, setActiveSection] =
    useState<NavSection>("evidence_desk");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"intake" | "desk">("desk");

  const [slots, setSlots] = useState<UploadSlotState[]>(() =>
    createInitialUploadSlots()
  );
  const [claim, setClaim] = useState<ClaimAnalysis>(() =>
    getSampleClaimAnalysis()
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  // Active Evidence Desk selection state
  const [activePhotoId, setActivePhotoId] = useState<string>("photo-main");
  const [activeDocTab, setActiveDocTab] = useState<DocumentKind>("policy");
  const [selectedInvoiceItemId, setSelectedInvoiceItemId] = useState<
    string | null
  >("inv-headlight");
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<
    string | null
  >("ann-headlight");
  const [selectedClauseId, setSelectedClauseId] = useState<string | null>(
    "clause-12-3"
  );

  // Correction Mode & preserved audit log
  const [correctionMode, setCorrectionMode] = useState(false);
  const [corrections, setCorrections] = useState<CorrectionLogEntry[]>([]);
  const [showCorrectionLog, setShowCorrectionLog] = useState(false);

  // PDF Modal
  const [pdfRequest, setPdfRequest] = useState<PdfHighlightRequest | null>(
    null
  );

  // Decision & Printable Summary
  const [selectedDecision, setSelectedDecision] = useState<DecisionType | null>(
    null
  );
  const [decisionReason, setDecisionReason] = useState(
    "Headlight covered pending OEM part invoice. Other items excluded per policy terms."
  );
  const [recordedDecision, setRecordedDecision] =
    useState<CaseDecisionRecord | null>(null);
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  // Evidence Thread DOM anchors
  const evidenceOverlayRef = useRef<HTMLDivElement | null>(null);
  const [overlaySize, setOverlaySize] = useState({ width: 0, height: 0 });
  const [photoAnchor, setPhotoAnchor] = useState<AnchorPoint | null>(null);
  const [clauseAnchor, setClauseAnchor] = useState<AnchorPoint | null>(null);
  const [invoiceAnchor, setInvoiceAnchor] = useState<AnchorPoint | null>(null);

  useEffect(() => {
    const el = evidenceOverlayRef.current;
    if (!el) return;
    const measure = () => {
      setOverlaySize({ width: el.clientWidth, height: el.clientHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [viewMode, activeSection]);

  // File intake validation & progress simulation
  const handleFilesSelected = useCallback(
    (slotId: UploadSlotId, fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;

      const slot = slots.find((s) => s.id === slotId);
      if (!slot) return;

      const incoming = Array.from(fileList).map((file) => {
        const isPdfSlot = slot.accept.includes("pdf");
        const lowerName = file.name.toLowerCase();
        const isPdf = file.type === "application/pdf" || lowerName.endsWith(".pdf");
        const isImg =
          file.type.startsWith("image/") ||
          /\.(jpg|jpeg|png|webp|svg)$/i.test(lowerName);

        let errorMessage: string | undefined;
        if (file.size === 0) {
          errorMessage =
            "File is empty or unreadable (0 bytes). Please upload a valid file.";
        } else if (file.size > MAX_FILE_BYTES) {
          errorMessage = "File exceeds the 20 MB limit. Compress and retry.";
        } else if (isPdfSlot && !isPdf) {
          errorMessage = `Unsupported file "${file.name}". Please upload a PDF document.`;
        } else if (!isPdfSlot && !isImg) {
          errorMessage = `Unsupported file "${file.name}". Upload JPG, PNG, or WEBP.`;
        }

        return {
          id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          sizeBytes: file.size,
          mimeType: file.type || (isPdf ? "application/pdf" : "image/jpeg"),
          progress: errorMessage ? 100 : 25,
          status: errorMessage ? ("error" as const) : ("uploading" as const),
          errorMessage,
          objectUrl: !errorMessage && isImg ? URL.createObjectURL(file) : undefined,
        };
      });

      setSlots((prev) =>
        prev.map((s) => {
          if (s.id !== slotId) return s;
          if (s.multiple) {
            return {
              ...s,
              files: [
                ...s.files.filter((f) => !f.isSample || incoming.some((i) => i.status === "error")),
                ...incoming,
              ],
            };
          }
          return { ...s, files: incoming.slice(0, 1) };
        })
      );

      // Animate progress for valid uploaded files
      const validIds = incoming
        .filter((f) => f.status === "uploading")
        .map((f) => f.id);
      if (validIds.length > 0) {
        window.setTimeout(() => {
          setSlots((prev) =>
            prev.map((s) =>
              s.id !== slotId
                ? s
                : {
                    ...s,
                    files: s.files.map((f) =>
                      validIds.includes(f.id) ? { ...f, progress: 72 } : f
                    ),
                  }
            )
          );
        }, 180);

        window.setTimeout(() => {
          setSlots((prev) =>
            prev.map((s) =>
              s.id !== slotId
                ? s
                : {
                    ...s,
                    files: s.files.map((f) =>
                      validIds.includes(f.id)
                        ? { ...f, progress: 100, status: "valid" }
                        : f
                    ),
                  }
            )
          );
        }, 420);
      }
    },
    [slots]
  );

  const handleRemoveFile = useCallback((slotId: UploadSlotId, fileId: string) => {
    setSlots((prev) =>
      prev.map((s) =>
        s.id !== slotId
          ? s
          : { ...s, files: s.files.filter((f) => f.id !== fileId) }
      )
    );
  }, []);

  const handleAnalyseClaim = async () => {
    setIsAnalyzing(true);
    setAnalyzeError(null);
    try {
      const result = await analyzeClaim({ slots });
      setClaim(result);
      setActivePhotoId(result.photos[0]?.id ?? "photo-main");
      setSelectedInvoiceItemId("inv-headlight");
      setSelectedAnnotationId("ann-headlight");
      setSelectedClauseId("clause-12-3");
      setViewMode("desk");
      setActiveSection("evidence_desk");
    } catch (err) {
      setAnalyzeError(
        err instanceof Error ? err.message : "Failed to analyse claim files."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Linked selection: Invoice -> Photo Box + Policy Clause
  const handleSelectInvoiceItem = useCallback((item: InvoiceLineItem) => {
    setSelectedInvoiceItemId(item.id);
    if (item.linkedAnnotationId) {
      setSelectedAnnotationId(item.linkedAnnotationId);
      setActivePhotoId("photo-main");
    } else {
      setSelectedAnnotationId(null);
    }
    if (item.linkedClauseId) {
      setSelectedClauseId(item.linkedClauseId);
    }
  }, []);

  // Linked selection: Photo Box -> Invoice Item + Policy Clause
  const handleSelectAnnotation = useCallback(
    (annId: string) => {
      setSelectedAnnotationId(annId);
      const ann = claim.annotations.find((a) => a.id === annId);
      if (ann?.invoiceItemId) setSelectedInvoiceItemId(ann.invoiceItemId);
      if (ann?.policyClauseId) setSelectedClauseId(ann.policyClauseId);
    },
    [claim.annotations]
  );

  // Linked selection: Car Damage Map -> Annotation + Invoice
  const handleSelectMapPart = useCallback(
    (part: DamageMapPart) => {
      if (part.linkedInvoiceItemId) {
        const inv = claim.invoiceItems.find(
          (i) => i.id === part.linkedInvoiceItemId
        );
        if (inv) handleSelectInvoiceItem(inv);
      } else if (part.linkedAnnotationId) {
        handleSelectAnnotation(part.linkedAnnotationId);
      }
    },
    [claim.invoiceItems, handleSelectAnnotation, handleSelectInvoiceItem]
  );

  // Linked selection: Waterfall step -> Invoice item
  const handleSelectWaterfallStep = useCallback(
    (step: WaterfallStep) => {
      if (!step.invoiceItemId) return;
      const item = claim.invoiceItems.find((i) => i.id === step.invoiceItemId);
      if (item) handleSelectInvoiceItem(item);
    },
    [claim.invoiceItems, handleSelectInvoiceItem]
  );

  // Correction Mode: update Konva annotation & log original
  const handleUpdateAnnotation = useCallback(
    (
      id: string,
      patch: Partial<
        Pick<
          DamageAnnotation,
          "partName" | "damageType" | "severity" | "x" | "y" | "width" | "height"
        >
      >
    ) => {
      setClaim((prev) => {
        const target = prev.annotations.find((a) => a.id === id);
        if (!target) return prev;

        const original = target.original ?? {
          partName: target.partName,
          damageType: target.damageType,
          severity: target.severity,
          x: target.x,
          y: target.y,
          width: target.width,
          height: target.height,
        };

        const updated: DamageAnnotation = {
          ...target,
          ...patch,
          original,
          correctedAt: new Date().toISOString(),
        };

        if (patch.partName !== undefined && patch.partName !== target.partName) {
          setCorrections((log) => [
            {
              id: `corr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              timestamp: new Date().toISOString(),
              targetType: "annotation",
              targetId: id,
              fieldLabel: `Photo Box Label`,
              originalValue: original.partName,
              correctedValue: patch.partName!,
              investigator: prev.investigator.name,
            },
            ...log.filter(
              (entry) =>
                !(
                  entry.targetType === "annotation" &&
                  entry.targetId === id &&
                  entry.fieldLabel === "Photo Box Label"
                )
            ),
          ]);
        }

        if (patch.severity !== undefined && patch.severity !== target.severity) {
          setCorrections((log) => [
            {
              id: `corr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              timestamp: new Date().toISOString(),
              targetType: "annotation",
              targetId: id,
              fieldLabel: `${updated.partName} Severity`,
              originalValue: original.severity,
              correctedValue: patch.severity!,
              investigator: prev.investigator.name,
            },
            ...log,
          ]);
        }

        return {
          ...prev,
          annotations: prev.annotations.map((a) => (a.id === id ? updated : a)),
        };
      });
    },
    []
  );

  const handleAddAnnotation = useCallback((ann: Omit<DamageAnnotation, "id">) => {
    const newId = `ann-manual-${Date.now()}`;
    setClaim((prev) => ({
      ...prev,
      annotations: [...prev.annotations, { ...ann, id: newId }],
    }));
    setSelectedAnnotationId(newId);
    setCorrections((log) => [
      {
        id: `corr-${Date.now()}`,
        timestamp: new Date().toISOString(),
        targetType: "annotation",
        targetId: newId,
        fieldLabel: "Added Bounding Box",
        originalValue: "None",
        correctedValue: `${ann.partName} (${ann.severity})`,
        investigator: claim.investigator.name,
      },
      ...log,
    ]);
  }, [claim.investigator.name]);

  const handleEditExtractedField = useCallback(
    (kind: "policy" | "police_report", fieldId: string, newValue: string) => {
      setClaim((prev) => {
        const key = kind === "policy" ? "policyFields" : "policeReportFields";
        const field = prev[key].find((f) => f.id === fieldId);
        if (!field) return prev;
        const originalValue =
          field.originalValue !== undefined ? field.originalValue : field.value;

        setCorrections((log) => [
          {
            id: `corr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: new Date().toISOString(),
            targetType: "extracted_field",
            targetId: fieldId,
            fieldLabel: field.label,
            originalValue: originalValue ?? "Not found",
            correctedValue: newValue,
            investigator: prev.investigator.name,
          },
          ...log.filter(
            (e) =>
              !(e.targetType === "extracted_field" && e.targetId === fieldId)
          ),
        ]);

        return {
          ...prev,
          [key]: prev[key].map((f) =>
            f.id === fieldId
              ? {
                  ...f,
                  value: newValue === "Not found" ? null : newValue,
                  originalValue,
                  needsManualCheck: false,
                  correctedAt: new Date().toISOString(),
                }
              : f
          ),
        };
      });
    },
    []
  );

  const handleExportCorrectionsJson = useCallback(() => {
    const payload = {
      claimNumber: claim.claimNumber,
      exportedAt: new Date().toISOString(),
      investigator: claim.investigator,
      correctionsCount: corrections.length,
      corrections,
      annotationsSnapshot: claim.annotations,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${claim.claimNumber}-corrections-training-data.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [claim, corrections]);

  const handleSubmitDecision = (decision: DecisionType) => {
    const record: CaseDecisionRecord = {
      decision,
      reason: decisionReason.trim(),
      decidedBy: claim.investigator.name,
      decidedAt: new Date().toISOString(),
      billedAmount: claim.billedAmount,
      payableAmount: claim.payableAmount,
    };
    setRecordedDecision(record);
    setSelectedDecision(decision);
  };

  const activeStatus: ClaimStatus = recordedDecision
    ? recordedDecision.decision === "approve"
      ? "approved"
      : recordedDecision.decision === "escalate"
        ? "escalated"
        : "partly_approved"
    : claim.status;

  const activeAnnotation = claim.annotations.find(
    (a) => a.id === selectedAnnotationId
  );
  const threadColor =
    activeAnnotation?.severity === "severe"
      ? "#C0362C"
      : activeAnnotation?.severity === "mild"
        ? "#B7791F"
        : "#1B7F5B";

  return (
    <div className="min-h-screen flex bg-canvas text-ink">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={(sec) => {
          setActiveSection(sec);
          if (sec === "evidence_desk") setViewMode("desk");
        }}
        investigatorName={claim.investigator.name}
        investigatorRole={claim.investigator.role}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopClaimHeader
          claim={claim}
          activeStatus={activeStatus}
          viewMode={viewMode}
          onSwitchView={(mode) => {
            setActiveSection("evidence_desk");
            setViewMode(mode);
          }}
          onJumpToDecision={() => {
            setActiveSection("evidence_desk");
            setViewMode("desk");
            window.setTimeout(() => {
              document
                .getElementById("decision-panel")
                ?.scrollIntoView({ behavior: "smooth", block: "center" });
            }, 60);
          }}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          hasDecision={Boolean(recordedDecision)}
        />

        <main className="flex-1 min-w-0 no-print">
          {activeSection === "case_history" ? (
            <CaseHistoryView
              cases={SAMPLE_CASE_HISTORY}
              onOpenClaim={() => {
                setActiveSection("evidence_desk");
                setViewMode("desk");
              }}
            />
          ) : activeSection === "reports" ? (
            <ReportsView
              claim={claim}
              correctionsCount={corrections.length}
              onExportCorrections={handleExportCorrectionsJson}
              onOpenSummary={() => setShowSummaryModal(true)}
            />
          ) : activeSection === "settings" ? (
            <SettingsView claim={claim} />
          ) : activeSection === "help" ? (
            <HelpView />
          ) : viewMode === "intake" ? (
            <ClaimIntakePanel
              slots={slots}
              onFilesSelected={handleFilesSelected}
              onRemoveFile={handleRemoveFile}
              onAnalyseClaim={handleAnalyseClaim}
              isAnalyzing={isAnalyzing}
              analyzeError={analyzeError}
              layout="full"
              onLoadSampleFiles={() => setSlots(createInitialUploadSlots())}
            />
          ) : (
            /* Main Evidence Desk Dashboard (1440–1536px optimal, tablet responsive) */
            <div className="p-3 md:p-4 space-y-3 max-w-[1560px] mx-auto">
              {/* Top Row: Claim Intake Rail + Evidence Desk + Middle Analytics */}
              <div className="grid grid-cols-1 xl:grid-cols-[248px_1fr] gap-3 items-start">
                {/* Left Intake Case-File Rail */}
                <ClaimIntakePanel
                  slots={slots}
                  onFilesSelected={handleFilesSelected}
                  onRemoveFile={handleRemoveFile}
                  onAnalyseClaim={handleAnalyseClaim}
                  isAnalyzing={isAnalyzing}
                  analyzeError={analyzeError}
                  layout="rail"
                />

                {/* Right Main Column: Evidence Desk + 3 Signature Analytics Panels */}
                <div className="space-y-3 min-w-0">
                  {/* Section 2: Evidence Desk */}
                  <section
                    aria-labelledby="evidence-desk-heading"
                    className="rounded-md border border-rule bg-paper overflow-hidden"
                  >
                    {/* Section header toolbar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b border-rule bg-paper">
                      <div className="flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-green text-[11px] font-bold text-white tabular-nums">
                          2
                        </span>
                        <h2
                          id="evidence-desk-heading"
                          className="text-[14px] font-bold text-ink tracking-tight"
                        >
                          Evidence Desk
                        </h2>
                        <span className="hidden md:inline text-[11.5px] text-ink-subtle">
                          · Click an invoice line or photo box to trace the evidence thread
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {corrections.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setShowCorrectionLog(true)}
                            className="inline-flex items-center gap-1 rounded border border-accent-amber-border bg-accent-amber-soft px-2.5 py-1 text-[11.5px] font-semibold text-accent-amber hover:bg-accent-amber hover:text-white transition-colors"
                          >
                            <RotateCcw className="h-3 w-3" />
                            {corrections.length} Correction{corrections.length === 1 ? "" : "s"}
                          </button>
                        )}
                        <button
                          type="button"
                          aria-pressed={correctionMode}
                          onClick={() => setCorrectionMode((v) => !v)}
                          className={clsx(
                            "inline-flex items-center gap-1.5 rounded-md border px-3 py-1 text-[12px] font-semibold transition-colors",
                            correctionMode
                              ? "border-ink bg-ink text-white"
                              : "border-rule bg-canvas text-ink hover:border-ink"
                          )}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          {correctionMode ? "Correction Mode: ON" : "Correction Mode"}
                        </button>
                      </div>
                    </div>

                    {correctionMode && (
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-accent-amber-border bg-accent-amber-soft px-3.5 py-1.5 text-[11.5px] text-ink">
                        <span className="flex items-center gap-1.5 font-medium">
                          <AlertCircle className="h-3.5 w-3.5 text-accent-amber shrink-0" />
                          Correction Mode active — drag/resize boxes, draw new boxes, rename parts, or edit PDF fields. Originals are preserved.
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowCorrectionLog(true)}
                          className="font-semibold text-accent-amber underline hover:text-ink"
                        >
                          View / Export Log
                        </button>
                      </div>
                    )}

                    {/* Two-column Evidence Workspace with Evidence Thread Overlay */}
                    <div
                      ref={evidenceOverlayRef}
                      className="relative grid grid-cols-1 lg:grid-cols-[1.08fr_1fr] items-stretch"
                    >
                      {/* LEFT: Accident Photo Viewer (react-konva) */}
                      <div className="min-w-0 bg-canvas/30">
                        <EvidencePhotoViewer
                          photos={claim.photos}
                          activePhotoId={activePhotoId}
                          onSelectPhoto={setActivePhotoId}
                          annotations={claim.annotations}
                          activeAnnotationId={selectedAnnotationId}
                          onSelectAnnotation={handleSelectAnnotation}
                          correctionMode={correctionMode}
                          onUpdateAnnotation={handleUpdateAnnotation}
                          onAddAnnotation={handleAddAnnotation}
                          onActiveBoxAnchor={setPhotoAnchor}
                          overlayContainerRef={evidenceOverlayRef}
                        />
                      </div>

                      {/* RIGHT: Document Evidence Panel (Policy / Police Report / Invoice) */}
                      <div className="min-w-0 border-t lg:border-t-0 border-rule">
                        <DocumentEvidencePanel
                          claim={claim}
                          activeTab={activeDocTab}
                          onChangeTab={setActiveDocTab}
                          selectedInvoiceItemId={selectedInvoiceItemId}
                          onSelectInvoiceItem={handleSelectInvoiceItem}
                          selectedClauseId={selectedClauseId}
                          correctionMode={correctionMode}
                          onEditField={handleEditExtractedField}
                          onOpenPdf={(req) => setPdfRequest(req)}
                          overlayContainerRef={evidenceOverlayRef}
                          onInvoiceAnchor={setInvoiceAnchor}
                          onClauseAnchor={setClauseAnchor}
                        />
                      </div>

                      {/* Signature Feature #1: Thin SVG Evidence Thread */}
                      {activeDocTab !== "police_report" && (
                        <EvidenceThreadOverlay
                          photoAnchor={photoAnchor}
                          clauseAnchor={clauseAnchor}
                          invoiceAnchor={invoiceAnchor}
                          containerWidth={overlaySize.width}
                          containerHeight={overlaySize.height}
                          color={threadColor}
                        />
                      )}
                    </div>
                  </section>

                  {/* Middle Row: 3 Signature Investigation Panels */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <CarDamageMap
                      parts={claim.damageMapParts}
                      activeInvoiceItemId={selectedInvoiceItemId}
                      onSelectPart={handleSelectMapPart}
                    />
                    <ContradictionTimeline
                      timeline={claim.timeline}
                      warnings={claim.timelineWarnings}
                      onOpenSource={(kind) => setPdfRequest({ kind })}
                    />
                    <RupeeWaterfall
                      waterfall={claim.waterfall}
                      selectedInvoiceItemId={selectedInvoiceItemId}
                      onSelectStep={handleSelectWaterfallStep}
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Row: 6 What would change this? + 7 Decision Panel */}
              <div className="grid grid-cols-1 xl:grid-cols-[360px_1fr] gap-3 items-stretch">
                <WhatWouldChangeThis
                  invoiceItems={claim.invoiceItems}
                  selectedInvoiceItemId={selectedInvoiceItemId}
                  onSelectItem={handleSelectInvoiceItem}
                />
                <DecisionPanel
                  selectedDecision={selectedDecision}
                  onSelectDecision={setSelectedDecision}
                  reason={decisionReason}
                  onChangeReason={setDecisionReason}
                  recordedDecision={recordedDecision}
                  onSubmitDecision={handleSubmitDecision}
                  onOpenSummary={() => setShowSummaryModal(true)}
                />
              </div>
            </div>
          )}
        </main>
      </div>

      {/* react-pdf Document Modal */}
      {pdfRequest && (
        <DocumentPdfModal
          doc={claim.documents[pdfRequest.kind]}
          highlight={pdfRequest.highlight ?? null}
          onClose={() => setPdfRequest(null)}
        />
      )}

      {/* Printable Case Summary Modal */}
      {showSummaryModal && (
        <CaseSummaryModal
          claim={claim}
          decision={recordedDecision}
          draftDecision={selectedDecision}
          draftReason={decisionReason}
          corrections={corrections}
          onClose={() => setShowSummaryModal(false)}
        />
      )}

      {/* Correction Log & Training JSON Export */}
      {showCorrectionLog && (
        <CorrectionLogModal
          entries={corrections}
          onExportJson={handleExportCorrectionsJson}
          onClose={() => setShowCorrectionLog(false)}
        />
      )}
    </div>
  );
}
