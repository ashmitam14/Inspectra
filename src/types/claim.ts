export type SeverityLevel = "severe" | "medium" | "mild";

export type ClaimStatus =
  | "under_review"
  | "approved"
  | "partly_approved"
  | "escalated";

export type DecisionType = "approve" | "partly_approve" | "escalate";

export type DocumentKind = "policy" | "police_report" | "invoice";

export type UploadSlotId =
  | "damage_photos"
  | "policy_pdf"
  | "police_report_pdf"
  | "repair_invoice_pdf"
  | "pre_policy_photo";

export type DamageMapCategory =
  | "seen_and_billed"
  | "billed_not_seen"
  | "not_billed";

export interface UploadedFileItem {
  id: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  progress: number; // 0..100
  status: "uploading" | "valid" | "error";
  errorMessage?: string;
  previewUrl?: string;
  objectUrl?: string;
  isSample?: boolean;
}

export interface UploadSlotState {
  id: UploadSlotId;
  label: string;
  required: boolean;
  multiple: boolean;
  accept: string;
  acceptLabel: string;
  files: UploadedFileItem[];
}

export interface DamageAnnotation {
  id: string;
  partName: string;
  damageType: string;
  severity: SeverityLevel;
  confidence: number; // 0..1
  /** Normalized coordinates (0..1) relative to the photo frame */
  x: number;
  y: number;
  width: number;
  height: number;
  photoId: string;
  invoiceItemId?: string;
  policyClauseId?: string;
  note?: string;
  /** Preserved original values when investigator edits in Correction Mode */
  original?: {
    partName: string;
    damageType: string;
    severity: SeverityLevel;
    x: number;
    y: number;
    width: number;
    height: number;
  };
  correctedAt?: string;
}

export interface EvidencePhoto {
  id: string;
  label: string;
  url: string;
  capturedAt: string; // ISO or readable
  cameraMeta: string;
  width: number;
  height: number;
}

export interface PolicyClause {
  id: string;
  code: string;
  title: string;
  summary: string;
  fullText: string;
  pageNumber: number;
  /** Highlight band inside PDF page (normalized 0..1 top/height) */
  pdfHighlight: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
  status: "covered" | "check_manually" | "excluded";
  checkManuallyReason?: string;
}

export interface ExtractedField {
  id: string;
  label: string;
  value: string | null; // null => "Not found"
  confidence: number | null; // null when missing
  needsManualCheck: boolean;
  sourceDoc: DocumentKind;
  sourcePage: number;
  sourceQuote: string | null;
  pdfHighlight?: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
  originalValue?: string | null;
  correctedAt?: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  partCode: string | null;
  amount: number;
  approvedAmount: number;
  deductionAmount: number;
  status: "approved" | "deducted" | "needs_review";
  linkedAnnotationId: string | null;
  linkedClauseId: string | null;
  deductionReason: string | null;
  pdfPage: number;
  pdfHighlight: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
  whatWouldChange?: {
    title: string;
    requiredEvidence: string[];
    clauseRef: string;
    potentialRecovery: number;
  };
}

export interface DamageMapPart {
  id: string;
  name: string;
  zone:
    | "front_bumper"
    | "headlight_rh"
    | "headlight_lh"
    | "fender_rh"
    | "fender_lh"
    | "hood"
    | "radiator"
    | "door_lh"
    | "door_rh"
    | "rear_bumper";
  category: DamageMapCategory;
  linkedAnnotationId?: string;
  linkedInvoiceItemId?: string;
  note: string;
}

export interface TimelineEvent {
  id: string;
  source: string;
  documentKind: DocumentKind | "photo";
  timestampLabel: string;
  dateISO: string;
  sublabel: string;
  status: "verified" | "needs_review";
  flagText?: string;
}

export interface ClaimDocumentMeta {
  kind: DocumentKind;
  title: string;
  fileName: string;
  url: string;
  pageCount: number;
  uploadedAt: string;
  sizeBytes: number;
}

export interface WaterfallStep {
  id: string;
  label: string;
  shortLabel: string;
  amount: number; // positive for total/start/end, negative for deductions
  runningStart: number;
  runningEnd: number;
  kind: "start" | "deduction" | "end";
  invoiceItemId?: string;
  clauseRef?: string;
  evidenceRef?: string;
  reason?: string | null;
}

export interface CorrectionLogEntry {
  id: string;
  timestamp: string;
  targetType: "annotation" | "extracted_field";
  targetId: string;
  fieldLabel: string;
  originalValue: string;
  correctedValue: string;
  investigator: string;
}

export interface ClaimAnalysis {
  claimId: string;
  claimNumber: string;
  isSampleData: boolean;
  analyzedAt: string;
  status: ClaimStatus;
  vehicle: {
    registration: string;
    make: string;
    model: string;
    variant: string;
    year: number;
    color: string;
    chassisNumber: string | null;
    odometerReading: string | null; // intentionally null to show "Not found"
  };
  insured: {
    name: string;
    policyNumber: string;
    coverageType: string;
    validFrom: string;
    validTo: string;
  };
  garage: {
    name: string;
    city: string;
    invoiceNumber: string;
  };
  investigator: {
    name: string;
    id: string;
    role: string;
  };
  photos: EvidencePhoto[];
  annotations: DamageAnnotation[];
  documents: Record<DocumentKind, ClaimDocumentMeta>;
  policyClauses: PolicyClause[];
  policeReportFields: ExtractedField[];
  policyFields: ExtractedField[];
  invoiceItems: InvoiceLineItem[];
  damageMapParts: DamageMapPart[];
  timeline: TimelineEvent[];
  timelineWarnings: {
    id: string;
    title: string;
    detail: string;
    severity: "amber" | "red";
    statusLabel: string;
  }[];
  waterfall: {
    garageQuote: number;
    totalDeductions: number;
    finalPayable: number;
    steps: WaterfallStep[];
  };
  billedAmount: number;
  payableAmount: number;
}

export interface CaseDecisionRecord {
  decision: DecisionType;
  reason: string;
  decidedBy: string;
  decidedAt: string;
  payableAmount: number;
  billedAmount: number;
}

export interface CaseHistoryItem {
  claimNumber: string;
  vehicle: string;
  registration: string;
  insuredName: string;
  submittedDate: string;
  billedAmount: number;
  payableAmount: number;
  status: ClaimStatus;
  flagsCount: number;
}
