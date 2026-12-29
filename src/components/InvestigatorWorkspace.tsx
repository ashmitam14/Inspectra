"use client";

import React, { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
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
import { TopNavBar, type NavSection } from "./TopNavBar";
import { TopClaimHeader } from "./TopClaimHeader";
import { ClaimIntakePanel } from "./ClaimIntakePanel";
import {
  DocumentEvidencePanel,
  type PdfHighlightRequest,
} from "./DocumentEvidencePanel";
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

const EvidencePhotoViewer = dynamic(() => import("./EvidencePhotoViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[360px] w-full items-center justify-center rounded-lg border border-[#DCE3EC] bg-white text-[12.5px] text-[#475569] gap-2">
      <Loader2 className="h-4 w-4 animate-spin" />
      Loading photo viewer…
    </div>
  ),
});

const DocumentPdfModal = dynamic(() => import("./DocumentPdfModal"), {
  ssr: false,
});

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

  const [correctionMode, setCorrectionMode] = useState(false);
  const [corrections, setCorrections] = useState<CorrectionLogEntry[]>([]);
  const [showCorrectionLog, setShowCorrectionLog] = useState(false);

  const [pdfRequest, setPdfRequest] = useState<PdfHighlightRequest | null>(
    null
  );

  const [selectedDecision, setSelectedDecision] = useState<DecisionType | null>(
    null
  );
  const [decisionReason, setDecisionReason] = useState(
    "Headlight covered. Other items excluded per policy terms."
  );
  const [recordedDecision, setRecordedDecision] =
    useState<CaseDecisionRecord | null>(null);
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  const handleFilesSelected = useCallback(
    (slotId: UploadSlotId, fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;

      const slot = slots.find((s) => s.id === slotId);
      if (!slot) return;

      const incoming = Array.from(fileList).map((file) => {
        const isPdfSlot = slot.accept.includes("pdf");
        const lowerName = file.name.toLowerCase();
        const isPdf =
          file.type === "application/pdf" || lowerName.endsWith(".pdf");
        const isImg =
          file.type.startsWith("image/") ||
          /\.(jpg|jpeg|png|webp|svg)$/i.test(lowerName);

        let errorMessage: string | undefined;
        if (file.size === 0) {
          errorMessage =
            "That file looks empty (0 bytes). Try uploading a different copy.";
        } else if (file.size > MAX_FILE_BYTES) {
          errorMessage =
            "That file is over 20 MB. Please upload a smaller version.";
        } else if (isPdfSlot && !isPdf) {
          errorMessage = `"${file.name}" isn't a PDF. Please choose a PDF file.`;
        } else if (!isPdfSlot && !isImg) {
          errorMessage = `"${file.name}" isn't an image. Upload a JPG, PNG, or WEBP.`;
        }

        return {
          id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          sizeBytes: file.size,
          mimeType: file.type || (isPdf ? "application/pdf" : "image/jpeg"),
          progress: errorMessage ? 100 : 25,
          status: errorMessage ? ("error" as const) : ("uploading" as const),
          errorMessage,
          objectUrl:
            !errorMessage && isImg ? URL.createObjectURL(file) : undefined,
        };
      });

      setSlots((prev) =>
        prev.map((s) => {
          if (s.id !== slotId) return s;
          if (s.multiple) {
            return {
              ...s,
              files: [
                ...s.files.filter(
                  (f) =>
                    !f.isSample || incoming.some((i) => i.status === "error")
                ),
                ...incoming,
              ],
            };
          }
          return { ...s, files: incoming.slice(0, 1) };
        })
      );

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
        err instanceof Error ? err.message : "Couldn't check those files."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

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

  const handleSelectAnnotation = useCallback(
    (annId: string) => {
      setSelectedAnnotationId(annId);
      const ann = claim.annotations.find((a) => a.id === annId);
      if (ann?.invoiceItemId) setSelectedInvoiceItemId(ann.invoiceItemId);
      if (ann?.policyClauseId) setSelectedClauseId(ann.policyClauseId);
    },
    [claim.annotations]
  );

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

  const handleSelectWaterfallStep = useCallback(
    (step: WaterfallStep) => {
      if (!step.invoiceItemId) return;
      const item = claim.invoiceItems.find((i) => i.id === step.invoiceItemId);
      if (item) handleSelectInvoiceItem(item);
    },
    [claim.invoiceItems, handleSelectInvoiceItem]
  );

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
              fieldLabel: "Photo box label",
              originalValue: original.partName,
              correctedValue: patch.partName!,
              investigator: prev.investigator.name,
            },
            ...log.filter(
              (entry) =>
                !(
                  entry.targetType === "annotation" &&
                  entry.targetId === id &&
                  entry.fieldLabel === "Photo box label"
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
              fieldLabel: `${updated.partName} severity`,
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

  const handleAddAnnotation = useCallback(
    (ann: Omit<DamageAnnotation, "id">) => {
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
          fieldLabel: "Added box",
          originalValue: "None",
          correctedValue: `${ann.partName} (${ann.severity})`,
          investigator: claim.investigator.name,
        },
        ...log,
      ]);
    },
    [claim.investigator.name]
  );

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
    a.download = `${claim.claimNumber}-changes.json`;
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

  const jumpToDecision = () => {
    setActiveSection("evidence_desk");
    setViewMode("desk");
    window.setTimeout(() => {
      document
        .getElementById("decision-panel")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#EEF2F6] text-[#0F172A]">
      <TopNavBar
        activeSection={activeSection}
        onSelectSection={(sec) => {
          setActiveSection(sec);
          if (sec === "evidence_desk") setViewMode("desk");
        }}
        investigatorName={claim.investigator.name}
        isSampleData={claim.isSampleData}
        onAlertClick={() => {
          setActiveSection("evidence_desk");
          setViewMode("desk");
          window.setTimeout(() => {
            document
              .getElementById("timeline-heading")
              ?.scrollIntoView({ behavior: "smooth", block: "center" });
          }, 60);
        }}
        mobileOpen={mobileMenuOpen}
        onToggleMobile={() => setMobileMenuOpen((v) => !v)}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <TopClaimHeader
        claim={claim}
        activeStatus={activeStatus}
        onBackToClaims={() => setActiveSection("case_history")}
        onJumpToDecision={jumpToDecision}
        hasDecision={Boolean(recordedDecision)}
      />

      <main className="flex-1 min-w-0 no-print">
        {activeSection === "case_history" ? (
          <div className="mx-auto max-w-[1440px]">
            <CaseHistoryView
              cases={SAMPLE_CASE_HISTORY}
              onOpenClaim={() => {
                setActiveSection("evidence_desk");
                setViewMode("desk");
              }}
            />
          </div>
        ) : activeSection === "reports" ? (
          <div className="mx-auto max-w-[1440px]">
            <ReportsView
              claim={claim}
              correctionsCount={corrections.length}
              onExportCorrections={handleExportCorrectionsJson}
              onOpenSummary={() => setShowSummaryModal(true)}
            />
          </div>
        ) : activeSection === "settings" ? (
          <div className="mx-auto max-w-[1440px]">
            <SettingsView claim={claim} />
          </div>
        ) : activeSection === "help" ? (
          <div className="mx-auto max-w-[1440px]">
            <HelpView />
          </div>
        ) : viewMode === "intake" ? (
          <ClaimIntakePanel
            slots={slots}
            onFilesSelected={handleFilesSelected}
            onRemoveFile={handleRemoveFile}
            onAnalyseClaim={handleAnalyseClaim}
            isAnalyzing={isAnalyzing}
            analyzeError={analyzeError}
            layout="full"
            onCancel={() => setViewMode("desk")}
            onLoadSampleFiles={() => setSlots(createInitialUploadSlots())}
          />
        ) : (
          <div className="mx-auto max-w-[1440px] px-4 md:px-5 py-3.5 space-y-3.5">
            {/* Collapsed Claim Intake strip */}
            <ClaimIntakePanel
              slots={slots}
              onFilesSelected={handleFilesSelected}
              onRemoveFile={handleRemoveFile}
              onAnalyseClaim={handleAnalyseClaim}
              isAnalyzing={isAnalyzing}
              analyzeError={analyzeError}
              layout="collapsed"
              onExpand={() => setViewMode("intake")}
              correctionMode={correctionMode}
              onToggleCorrectionMode={() => setCorrectionMode((v) => !v)}
              correctionsCount={corrections.length}
              onOpenCorrectionLog={() => setShowCorrectionLog(true)}
            />

            {/* Row 1: Accident Photo + Tabbed Policy / Police Report / Invoice card */}
            <div className="grid grid-cols-1 lg:grid-cols-[1.02fr_1.06fr] gap-3.5 items-stretch">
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
              />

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
              />
            </div>

            {/* Row 2: Car Damage Map + Contradiction Timeline + Rupee Waterfall */}
            <div className="grid grid-cols-1 md:grid-cols-[0.85fr_1.15fr_1.15fr] gap-3.5 items-stretch">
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

            {/* Row 3: What would change this? + Decision */}
            <div className="grid grid-cols-1 lg:grid-cols-[0.85fr_2.3fr] gap-3.5 items-stretch pb-4">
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

      {pdfRequest && (
        <DocumentPdfModal
          doc={claim.documents[pdfRequest.kind]}
          highlight={pdfRequest.highlight ?? null}
          onClose={() => setPdfRequest(null)}
        />
      )}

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
