import type { ClaimAnalysis, UploadSlotState } from "@/types/claim";
import { getSampleClaimAnalysis } from "./mockClaim";

export interface AnalyzeClaimRequest {
  slots: UploadSlotState[];
  claimNumberHint?: string;
}

/**
 * Single API boundary for claim analysis.
 * Replace the body of this function with a `fetch('/api/analyze-claim', ...)` call
 * to a FastAPI backend once available. No UI components need to change.
 */
export async function analyzeClaim(
  request: AnalyzeClaimRequest
): Promise<ClaimAnalysis> {
  const requiredMissing = request.slots
    .filter((s) => s.required)
    .some((s) => s.files.filter((f) => f.status === "valid").length === 0);

  if (requiredMissing) {
    throw new Error(
      "Please add all 4 required files before checking the claim."
    );
  }

  // Simulated processing latency so loading states remain realistic
  await new Promise((resolve) => setTimeout(resolve, 650));

  const analysis = getSampleClaimAnalysis();

  // If the investigator uploaded a custom photo file, preview it inside the viewer
  const photoSlot = request.slots.find((s) => s.id === "damage_photos");
  const customPhotos =
    photoSlot?.files.filter((f) => f.status === "valid" && !f.isSample && f.objectUrl) ??
    [];

  if (customPhotos.length > 0) {
    const mergedPhotos = customPhotos.map((file, idx) => ({
      id: `photo-upload-${idx}`,
      label: file.name,
      url: file.objectUrl!,
      capturedAt: "Upload time · please check",
      cameraMeta: "Uploaded photo · camera details not checked",
      width: 1200,
      height: 800,
    }));
    analysis.photos = [...mergedPhotos, ...analysis.photos];
  }

  return analysis;
}
