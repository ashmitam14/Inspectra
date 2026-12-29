"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Stage,
  Layer,
  Rect,
  Group,
  Text,
  Image as KonvaImage,
  Transformer,
} from "react-konva";
import type Konva from "konva";
import type {
  DamageAnnotation,
  EvidencePhoto,
  SeverityLevel,
} from "@/types/claim";
import { formatConfidence } from "@/lib/format";
import { Minus, Plus, Maximize2 } from "lucide-react";
import clsx from "clsx";

interface EvidencePhotoViewerProps {
  photos: EvidencePhoto[];
  activePhotoId: string;
  onSelectPhoto: (photoId: string) => void;
  annotations: DamageAnnotation[];
  activeAnnotationId: string | null;
  onSelectAnnotation: (annotationId: string) => void;
  correctionMode: boolean;
  onUpdateAnnotation: (
    id: string,
    patch: Partial<
      Pick<
        DamageAnnotation,
        "partName" | "damageType" | "severity" | "x" | "y" | "width" | "height"
      >
    >
  ) => void;
  onAddAnnotation: (ann: Omit<DamageAnnotation, "id">) => void;
}

const SEVERITY_COLORS: Record<
  SeverityLevel,
  { stroke: string; fill: string; badgeBg: string; textColor: string; label: string }
> = {
  severe: {
    stroke: "#DC2626",
    fill: "rgba(220, 38, 38, 0.12)",
    badgeBg: "#DC2626",
    textColor: "#FFFFFF",
    label: "Severe",
  },
  medium: {
    stroke: "#16A34A",
    fill: "rgba(22, 163, 74, 0.12)",
    badgeBg: "#15803D",
    textColor: "#FFFFFF",
    label: "Medium",
  },
  mild: {
    stroke: "#EAB308",
    fill: "rgba(234, 179, 8, 0.14)",
    badgeBg: "#FACC15",
    textColor: "#1E293B",
    label: "Mild",
  },
};

let measureCtx: CanvasRenderingContext2D | null = null;
function measureTextWidth(text: string, fontSize = 11, fontWeight = "600"): number {
  if (typeof document === "undefined") return text.length * (fontSize * 0.6);
  if (!measureCtx) {
    const c = document.createElement("canvas");
    measureCtx = c.getContext("2d");
  }
  if (!measureCtx) return text.length * (fontSize * 0.6);
  measureCtx.font = `${fontWeight} ${fontSize}px "IBM Plex Sans", sans-serif`;
  return Math.ceil(measureCtx.measureText(text).width);
}

interface LabelBox {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  line1: string;
  line2: string;
  badgeBg: string;
  textColor: string;
}

function rectsOverlap(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number },
  pad = 4
) {
  return !(
    a.x + a.width + pad <= b.x ||
    b.x + b.width + pad <= a.x ||
    a.y + a.height + pad <= b.y ||
    b.y + b.height + pad <= a.y
  );
}

function useLoadedImage(url: string) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

  useEffect(() => {
    setStatus("loading");
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setImage(img);
      setStatus("loaded");
    };
    img.onerror = () => {
      setImage(null);
      setStatus("error");
    };
    img.src = url;
    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [url]);

  return { image, status };
}

export default function EvidencePhotoViewer({
  photos,
  activePhotoId,
  onSelectPhoto,
  annotations,
  activeAnnotationId,
  onSelectAnnotation,
  correctionMode,
  onUpdateAnnotation,
  onAddAnnotation,
}: EvidencePhotoViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const rectRefs = useRef<Record<string, Konva.Rect | null>>({});

  const [stageSize, setStageSize] = useState({ width: 580, height: 356 });
  const [zoom, setZoom] = useState(1);
  const [drawingMode, setDrawingMode] = useState(false);
  const [draftBox, setDraftBox] = useState<{
    startX: number;
    startY: number;
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  const activePhoto = photos.find((p) => p.id === activePhotoId) ?? photos[0];
  const { image, status: imgStatus } = useLoadedImage(activePhoto?.url ?? "");

  const visibleAnnotations = annotations.filter(
    (a) =>
      a.photoId === activePhoto?.id ||
      (activePhoto?.id === photos[0]?.id &&
        !photos.some((p) => p.id === a.photoId))
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const w = Math.max(260, el.clientWidth);
      const ratio = activePhoto ? activePhoto.height / activePhoto.width : 2 / 3;
      const h = Math.round(w * ratio);
      setStageSize({ width: w, height: Math.max(260, Math.min(400, h)) });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [activePhoto]);

  useEffect(() => {
    if (!transformerRef.current) return;
    if (correctionMode && activeAnnotationId && !drawingMode) {
      const node = rectRefs.current[activeAnnotationId];
      if (node) {
        transformerRef.current.nodes([node]);
        transformerRef.current.getLayer()?.batchDraw();
        return;
      }
    }
    transformerRef.current.nodes([]);
    transformerRef.current.getLayer()?.batchDraw();
  }, [
    correctionMode,
    activeAnnotationId,
    drawingMode,
    visibleAnnotations,
    zoom,
    stageSize,
  ]);

  const scaledW = stageSize.width * zoom;
  const scaledH = stageSize.height * zoom;
  const offsetX = (stageSize.width - scaledW) / 2;
  const offsetY = (stageSize.height - scaledH) / 2;

  const handleStageMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!correctionMode || !drawingMode) return;
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return;
    setDraftBox({
      startX: pos.x,
      startY: pos.y,
      x: pos.x,
      y: pos.y,
      width: 0,
      height: 0,
    });
  };

  const handleStageMouseMove = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!draftBox) return;
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return;
    setDraftBox({
      ...draftBox,
      x: Math.min(draftBox.startX, pos.x),
      y: Math.min(draftBox.startY, pos.y),
      width: Math.abs(pos.x - draftBox.startX),
      height: Math.abs(pos.y - draftBox.startY),
    });
  };

  const handleStageMouseUp = () => {
    if (!draftBox) return;
    if (draftBox.width > 18 && draftBox.height > 18) {
      onAddAnnotation({
        partName: "New part",
        damageType: "Added by hand",
        severity: "mild",
        confidence: 1.0,
        x: Math.max(0, Math.min(0.95, (draftBox.x - offsetX) / scaledW)),
        y: Math.max(0, Math.min(0.95, (draftBox.y - offsetY) / scaledH)),
        width: Math.min(1, draftBox.width / scaledW),
        height: Math.min(1, draftBox.height / scaledH),
        photoId: activePhoto.id,
        note: "Added by investigator.",
      });
    }
    setDraftBox(null);
    setDrawingMode(false);
  };

  // Compute crisp two-line badge labels matching the Inspectra mockup, with collision avoidance
  const placedLabels: LabelBox[] = [];
  const labelHeight = 34;
  const padMargin = 8;
  const orderedForLabels = [...visibleAnnotations].sort((a, b) => {
    if (a.id === activeAnnotationId) return -1;
    if (b.id === activeAnnotationId) return 1;
    return a.y - b.y;
  });

  const labelById: Record<string, LabelBox> = {};
  for (const ann of orderedForLabels) {
    const color = SEVERITY_COLORS[ann.severity];
    const bx = offsetX + ann.x * scaledW;
    const by = offsetY + ann.y * scaledH;
    const bw = ann.width * scaledW;
    const bh = ann.height * scaledH;

    const line1 = ann.partName;
    const line2 = `(${color.label} – ${formatConfidence(ann.confidence)})`;
    const w1 = measureTextWidth(line1, 11, "700");
    const w2 = measureTextWidth(line2, 10, "500");
    const width = Math.min(stageSize.width - padMargin * 2, Math.max(w1, w2) + 18);

    const clampX = (x: number) =>
      Math.min(stageSize.width - width - padMargin, Math.max(padMargin, x));
    const clampY = (y: number) =>
      Math.min(stageSize.height - labelHeight - padMargin, Math.max(padMargin, y));

    let candidates: { x: number; y: number }[];
    if (ann.id === "ann-bumper" || ann.y >= 0.45) {
      candidates = [
        { x: clampX(bx + 10), y: clampY(by + bh - labelHeight - 8) },
        { x: clampX(bx), y: clampY(by + bh + 6) },
        { x: clampX(bx + 10), y: clampY(by + 8) },
      ];
    } else if (ann.x >= 0.52) {
      // Right fender: prefer right side or below-right so it never crosses headlight
      candidates = [
        { x: clampX(bx + bw - 14), y: clampY(by + bh * 0.45) },
        { x: clampX(bx + bw - width), y: clampY(by + bh + 6) },
        { x: clampX(bx + bw - width), y: clampY(by - labelHeight - 6) },
      ];
    } else {
      // Headlight: cleanly above the box
      candidates = [
        { x: clampX(bx + bw / 2 - width / 2), y: clampY(by - labelHeight - 6) },
        { x: clampX(bx), y: clampY(by - labelHeight - 6) },
        { x: clampX(bx), y: clampY(by + bh + 6) },
      ];
    }

    let chosen = candidates[0];
    let foundClear = false;
    for (const c of candidates) {
      const box = { x: c.x, y: c.y, width, height: labelHeight };
      if (!placedLabels.some((p) => rectsOverlap(box, p, 6))) {
        chosen = c;
        foundClear = true;
        break;
      }
    }
    if (!foundClear) {
      for (let step = 1; step <= 5; step++) {
        const up = { x: chosen.x, y: clampY(chosen.y - step * (labelHeight + 5)) };
        if (
          !placedLabels.some((p) =>
            rectsOverlap({ ...up, width, height: labelHeight }, p, 4)
          )
        ) {
          chosen = up;
          break;
        }
        const down = { x: chosen.x, y: clampY(chosen.y + step * (labelHeight + 5)) };
        if (
          !placedLabels.some((p) =>
            rectsOverlap({ ...down, width, height: labelHeight }, p, 4)
          )
        ) {
          chosen = down;
          break;
        }
      }
    }

    const placed: LabelBox = {
      id: ann.id,
      x: chosen.x,
      y: chosen.y,
      width,
      height: labelHeight,
      line1,
      line2,
      badgeBg: color.badgeBg,
      textColor: color.textColor,
    };
    placedLabels.push(placed);
    labelById[ann.id] = placed;
  }

  const selectedAnnotation = visibleAnnotations.find(
    (a) => a.id === activeAnnotationId
  );

  // Format short date/time for header: "12 Dec 2026, 16:20"
  const cleanTimestamp = activePhoto?.capturedAt.replace(" IST", "") ?? "";

  return (
    <section
      aria-labelledby="accident-photo-heading"
      className="flex flex-col rounded-lg border border-[#DCE3EC] bg-white overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
    >
      {/* Card header matching Inspectra mockup (timestamp cleanly outside image!) */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[#E2E8F0]">
        <div className="flex flex-wrap items-baseline gap-2 min-w-0">
          <h2
            id="accident-photo-heading"
            className="text-[14.5px] font-bold text-[#0F172A] tracking-tight"
          >
            Accident Photo
          </h2>
          <span className="text-[13px] font-medium text-[#334155] tabular-nums">
            ({cleanTimestamp})
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {photos.length > 1 && (
            <div className="mr-1.5 flex items-center gap-1 text-[11.5px]">
              {photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => onSelectPhoto(photo.id)}
                  className={clsx(
                    "rounded px-1.5 py-0.5 transition-colors",
                    photo.id === activePhoto?.id
                      ? "bg-[#EFF6FF] font-semibold text-[#1D4ED8]"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  )}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          )}

          {correctionMode && (
            <button
              type="button"
              onClick={() => setDrawingMode((v) => !v)}
              aria-pressed={drawingMode}
              className={clsx(
                "mr-1 rounded border px-2 py-0.5 text-[11.5px] font-semibold transition-colors",
                drawingMode
                  ? "border-[#1D4ED8] bg-[#1D4ED8] text-white"
                  : "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]"
              )}
            >
              {drawingMode ? "Drag…" : "+ Box"}
            </button>
          )}

          <div className="flex items-center rounded border border-[#CBD5E1] bg-white overflow-hidden">
            <button
              type="button"
              aria-label="Zoom out photo"
              onClick={() =>
                setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))
              }
              className="p-1.5 text-[#334155] hover:bg-[#F1F5F9] border-r border-[#E2E8F0]"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Zoom in photo"
              onClick={() =>
                setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))
              }
              className="p-1.5 text-[#334155] hover:bg-[#F1F5F9] border-r border-[#E2E8F0]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Reset zoom"
              onClick={() => setZoom(1)}
              className="p-1.5 text-[#334155] hover:bg-[#F1F5F9]"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Photo canvas */}
      <div className="p-3 bg-white">
        <div
          ref={containerRef}
          className={clsx(
            "relative w-full overflow-hidden rounded bg-[#1E2530]",
            correctionMode && drawingMode ? "cursor-crosshair" : "cursor-default"
          )}
          style={{ height: stageSize.height }}
        >
          {imgStatus === "loading" && (
            <div className="absolute inset-0 flex items-center justify-center text-[12.5px] text-white/80">
              Loading photo…
            </div>
          )}
          {imgStatus === "error" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-[12.5px] text-white/90 p-4 text-center">
              <span className="font-medium">Couldn&apos;t load this photo.</span>
              <span className="text-white/70 text-[12px] mt-1">
                Check the file under Change and try again.
              </span>
            </div>
          )}

          <Stage
            ref={stageRef}
            width={stageSize.width}
            height={stageSize.height}
            onMouseDown={handleStageMouseDown}
            onMouseMove={handleStageMouseMove}
            onMouseUp={handleStageMouseUp}
          >
            <Layer>
              {image && (
                <KonvaImage
                  image={image}
                  x={offsetX}
                  y={offsetY}
                  width={scaledW}
                  height={scaledH}
                />
              )}

              {visibleAnnotations.map((ann) => {
                const color = SEVERITY_COLORS[ann.severity];
                const isSelected = ann.id === activeAnnotationId;
                const bx = offsetX + ann.x * scaledW;
                const by = offsetY + ann.y * scaledH;
                const bw = ann.width * scaledW;
                const bh = ann.height * scaledH;

                return (
                  <Group key={ann.id}>
                    {isSelected && (
                      <Rect
                        x={bx - 2.5}
                        y={by - 2.5}
                        width={bw + 5}
                        height={bh + 5}
                        stroke="#FFFFFF"
                        strokeWidth={2}
                        cornerRadius={3}
                        listening={false}
                      />
                    )}
                    <Rect
                      ref={(node) => {
                        rectRefs.current[ann.id] = node;
                      }}
                      x={bx}
                      y={by}
                      width={bw}
                      height={bh}
                      fill={isSelected ? color.fill : "rgba(255,255,255,0.03)"}
                      stroke={color.stroke}
                      strokeWidth={isSelected ? 3 : 2.2}
                      cornerRadius={2}
                      draggable={correctionMode && !drawingMode}
                      onClick={() => onSelectAnnotation(ann.id)}
                      onTap={() => onSelectAnnotation(ann.id)}
                      onDragEnd={(e) => {
                        const nx = Math.max(
                          0,
                          Math.min(1 - ann.width, (e.target.x() - offsetX) / scaledW)
                        );
                        const ny = Math.max(
                          0,
                          Math.min(1 - ann.height, (e.target.y() - offsetY) / scaledH)
                        );
                        onUpdateAnnotation(ann.id, { x: nx, y: ny });
                      }}
                      onTransformEnd={(e) => {
                        const node = e.target;
                        const scaleX = node.scaleX();
                        const scaleY = node.scaleY();
                        node.scaleX(1);
                        node.scaleY(1);
                        onUpdateAnnotation(ann.id, {
                          x: Math.max(0, Math.min(0.95, (node.x() - offsetX) / scaledW)),
                          y: Math.max(0, Math.min(0.95, (node.y() - offsetY) / scaledH)),
                          width: Math.max(
                            0.05,
                            Math.min(1, (node.width() * scaleX) / scaledW)
                          ),
                          height: Math.max(
                            0.05,
                            Math.min(1, (node.height() * scaleY) / scaledH)
                          ),
                        });
                      }}
                    />
                  </Group>
                );
              })}

              {/* Non-overlapping two-line pill badges with full part names */}
              {visibleAnnotations.map((ann) => {
                const lbl = labelById[ann.id];
                if (!lbl) return null;
                return (
                  <Group
                    key={`lbl-${ann.id}`}
                    x={lbl.x}
                    y={lbl.y}
                    onClick={() => onSelectAnnotation(ann.id)}
                    onTap={() => onSelectAnnotation(ann.id)}
                  >
                    <Rect
                      width={lbl.width}
                      height={lbl.height}
                      fill={lbl.badgeBg}
                      cornerRadius={5}
                      shadowColor="rgba(0,0,0,0.28)"
                      shadowBlur={4}
                      shadowOffsetY={1}
                    />
                    <Text
                      text={lbl.line1}
                      x={9}
                      y={5}
                      fontSize={11}
                      fontStyle="bold"
                      fontFamily="IBM Plex Sans, sans-serif"
                      fill={lbl.textColor}
                      wrap="none"
                    />
                    <Text
                      text={lbl.line2}
                      x={9}
                      y={18.5}
                      fontSize={10}
                      fontStyle="normal"
                      fontFamily="IBM Plex Sans, sans-serif"
                      fill={lbl.textColor}
                      opacity={0.94}
                      wrap="none"
                    />
                  </Group>
                );
              })}

              {draftBox && (
                <Rect
                  x={draftBox.x}
                  y={draftBox.y}
                  width={draftBox.width}
                  height={draftBox.height}
                  stroke="#1D4ED8"
                  strokeWidth={2}
                  fill="rgba(29, 78, 216, 0.16)"
                />
              )}

              <Transformer
                ref={transformerRef}
                rotateEnabled={false}
                borderStroke="#13294B"
                anchorStroke="#13294B"
                anchorFill="#FFFFFF"
                anchorSize={8}
              />
            </Layer>
          </Stage>
        </div>

        {/* Inline editor only shown when Fix a mistake is ON */}
        {correctionMode && selectedAnnotation && (
          <div className="mt-3 rounded-md border border-[#BFDBFE] bg-[#EFF6FF] p-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[12px]">
            <label className="block">
              <span className="text-[11px] font-medium text-[#334155] block mb-1">
                Part name
              </span>
              <input
                type="text"
                value={selectedAnnotation.partName}
                onChange={(e) =>
                  onUpdateAnnotation(selectedAnnotation.id, {
                    partName: e.target.value,
                  })
                }
                className="w-full rounded border border-[#CBD5E1] bg-white px-2 py-1 text-[#0F172A]"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-medium text-[#334155] block mb-1">
                Damage
              </span>
              <input
                type="text"
                value={selectedAnnotation.damageType}
                onChange={(e) =>
                  onUpdateAnnotation(selectedAnnotation.id, {
                    damageType: e.target.value,
                  })
                }
                className="w-full rounded border border-[#CBD5E1] bg-white px-2 py-1 text-[#0F172A]"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-medium text-[#334155] block mb-1">
                Severity
              </span>
              <select
                value={selectedAnnotation.severity}
                onChange={(e) =>
                  onUpdateAnnotation(selectedAnnotation.id, {
                    severity: e.target.value as SeverityLevel,
                  })
                }
                className="w-full rounded border border-[#CBD5E1] bg-white px-2 py-1 text-[#0F172A]"
              >
                <option value="severe">Severe</option>
                <option value="medium">Medium</option>
                <option value="mild">Mild</option>
              </select>
            </label>
          </div>
        )}
      </div>
    </section>
  );
}
