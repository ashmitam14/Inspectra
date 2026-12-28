"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Stage, Layer, Rect, Group, Text, Image as KonvaImage, Transformer } from "react-konva";
import type Konva from "konva";
import type {
  DamageAnnotation,
  EvidencePhoto,
  SeverityLevel,
} from "@/types/claim";
import { formatConfidence } from "@/lib/format";
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Pencil,
  RotateCcw,
  Plus,
} from "lucide-react";
import clsx from "clsx";

interface AnchorPoint {
  x: number;
  y: number;
}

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
    patch: Partial<Pick<DamageAnnotation, "partName" | "damageType" | "severity" | "x" | "y" | "width" | "height">>
  ) => void;
  onAddAnnotation: (ann: Omit<DamageAnnotation, "id">) => void;
  /** Reports viewport-space anchor of the active box inside the Evidence Desk overlay container */
  onActiveBoxAnchor?: (anchor: AnchorPoint | null) => void;
  /** Parent container ref used to convert screen coords into overlay-relative coords */
  overlayContainerRef?: React.RefObject<HTMLDivElement | null>;
}

const SEVERITY_COLORS: Record<
  SeverityLevel,
  { stroke: string; fill: string; badgeBg: string; label: string }
> = {
  severe: {
    stroke: "#C0362C",
    fill: "rgba(192, 54, 44, 0.14)",
    badgeBg: "#C0362C",
    label: "Severe",
  },
  medium: {
    stroke: "#1B7F5B",
    fill: "rgba(27, 127, 91, 0.14)",
    badgeBg: "#1B7F5B",
    label: "Medium",
  },
  mild: {
    stroke: "#B7791F",
    fill: "rgba(183, 121, 31, 0.16)",
    badgeBg: "#B7791F",
    label: "Mild",
  },
};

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
  onActiveBoxAnchor,
  overlayContainerRef,
}: EvidencePhotoViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const rectRefs = useRef<Record<string, Konva.Rect | null>>({});

  const [stageSize, setStageSize] = useState({ width: 520, height: 346 });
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
    (a) => a.photoId === activePhoto?.id || (activePhoto?.id === photos[0]?.id && !photos.some((p) => p.id === a.photoId))
  );

  // Measure responsive stage width maintaining photo 3:2 aspect ratio
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const w = Math.max(260, el.clientWidth);
      const ratio = activePhoto ? activePhoto.height / activePhoto.width : 2 / 3;
      const h = Math.round(w * ratio);
      setStageSize({ width: w, height: Math.max(240, Math.min(460, h)) });
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [activePhoto]);

  // Attach Konva Transformer when editing in Correction Mode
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
  }, [correctionMode, activeAnnotationId, drawingMode, visibleAnnotations, zoom, stageSize]);

  // Report anchor point of active annotation for the Evidence Thread line
  const emitAnchor = useCallback(() => {
    if (!onActiveBoxAnchor || !overlayContainerRef?.current || !containerRef.current) {
      return;
    }
    const ann = visibleAnnotations.find((a) => a.id === activeAnnotationId);
    if (!ann) {
      onActiveBoxAnchor(null);
      return;
    }
    const stageRect = containerRef.current.getBoundingClientRect();
    const overlayRect = overlayContainerRef.current.getBoundingClientRect();

    const scaledW = stageSize.width * zoom;
    const scaledH = stageSize.height * zoom;
    const offsetX = (stageSize.width - scaledW) / 2;
    const offsetY = (stageSize.height - scaledH) / 2;

    const boxRight = offsetX + (ann.x + ann.width) * scaledW;
    const boxMidY = offsetY + (ann.y + ann.height / 2) * scaledH;

    // Clamp to visible photo viewport so lines stay cleanly anchored
    const clampedX = Math.min(stageSize.width, Math.max(0, boxRight));
    const clampedY = Math.min(stageSize.height, Math.max(0, boxMidY));

    onActiveBoxAnchor({
      x: stageRect.left - overlayRect.left + clampedX,
      y: stageRect.top - overlayRect.top + clampedY,
    });
  }, [activeAnnotationId, onActiveBoxAnchor, overlayContainerRef, stageSize, visibleAnnotations, zoom]);

  useEffect(() => {
    emitAnchor();
    const id = window.setInterval(emitAnchor, 300);
    window.addEventListener("resize", emitAnchor);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("resize", emitAnchor);
    };
  }, [emitAnchor]);

  // Compute draw origin centered when zoomed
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
        partName: "New Part",
        damageType: "Manual box — edit label",
        severity: "mild",
        confidence: 1.0,
        x: Math.max(0, Math.min(0.95, (draftBox.x - offsetX) / scaledW)),
        y: Math.max(0, Math.min(0.95, (draftBox.y - offsetY) / scaledH)),
        width: Math.min(1, draftBox.width / scaledW),
        height: Math.min(1, draftBox.height / scaledH),
        photoId: activePhoto.id,
        note: "Added manually by investigator in Correction Mode.",
      });
    }
    setDraftBox(null);
    setDrawingMode(false);
  };

  const selectedAnnotation = visibleAnnotations.find(
    (a) => a.id === activeAnnotationId
  );

  return (
    <div className="flex flex-col h-full">
      {/* Compact photo toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 border-b border-rule bg-canvas text-[11.5px]">
        <div className="flex items-center gap-1.5 min-w-0">
          {photos.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => onSelectPhoto(photo.id)}
              className={clsx(
                "rounded border px-2 py-0.5 font-medium transition-colors truncate max-w-[140px]",
                photo.id === activePhoto?.id
                  ? "border-ink bg-ink text-white"
                  : "border-rule bg-paper text-ink-muted hover:text-ink"
              )}
            >
              Photo {idx + 1}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          {correctionMode && (
            <button
              type="button"
              onClick={() => setDrawingMode((v) => !v)}
              aria-pressed={drawingMode}
              className={clsx(
                "inline-flex items-center gap-1 rounded border px-2 py-0.5 font-semibold mr-1 transition-colors",
                drawingMode
                  ? "border-accent-amber bg-accent-amber text-white"
                  : "border-accent-amber-border bg-accent-amber-soft text-accent-amber hover:bg-accent-amber hover:text-white"
              )}
            >
              <Plus className="h-3 w-3" />
              {drawingMode ? "Drag on photo…" : "Draw Box"}
            </button>
          )}
          <button
            type="button"
            aria-label="Zoom out photo"
            onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
            className="rounded border border-rule bg-paper p-1 text-ink hover:bg-canvas"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="w-11 text-center font-mono text-[11.5px] font-semibold text-ink tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            aria-label="Zoom in photo"
            onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
            className="rounded border border-rule bg-paper p-1 text-ink hover:bg-canvas"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Reset zoom to fit"
            onClick={() => setZoom(1)}
            className="rounded border border-rule bg-paper p-1 text-ink hover:bg-canvas ml-0.5"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Konva Canvas Container */}
      <div
        ref={containerRef}
        className={clsx(
          "relative w-full overflow-hidden bg-[#1E2530]",
          correctionMode && drawingMode ? "cursor-crosshair" : "cursor-default"
        )}
        style={{ height: stageSize.height }}
      >
        {imgStatus === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center text-[12.5px] text-white/80 bg-[#252D38]">
            Loading inspection photograph…
          </div>
        )}
        {imgStatus === "error" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-[12.5px] text-white/90 bg-[#252D38] p-4 text-center">
            <span className="font-semibold">Unable to load photo</span>
            <span className="text-white/65 text-[11.5px] mt-1">
              Verify the file format (JPG, PNG, WEBP, SVG) in Claim Intake.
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

              const labelText = `${ann.partName} (${color.label} · ${formatConfidence(ann.confidence)})`;
              const estWidth = Math.min(220, Math.max(115, labelText.length * 6.4 + 14));
              const labelY = by > 28 ? by - 24 : by + 4;

              return (
                <Group key={ann.id}>
                  {/* Outer active focus halo for linked item */}
                  {isSelected && (
                    <Rect
                      x={bx - 3}
                      y={by - 3}
                      width={bw + 6}
                      height={bh + 6}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                      dash={[6, 4]}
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
                      const nx = Math.max(0, Math.min(1 - ann.width, (e.target.x() - offsetX) / scaledW));
                      const ny = Math.max(0, Math.min(1 - ann.height, (e.target.y() - offsetY) / scaledH));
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
                        width: Math.max(0.05, Math.min(1, (node.width() * scaleX) / scaledW)),
                        height: Math.max(0.05, Math.min(1, (node.height() * scaleY) / scaledH)),
                      });
                    }}
                  />

                  {/* Status Pill Label */}
                  <Group
                    x={Math.min(stageSize.width - estWidth - 4, Math.max(4, bx))}
                    y={labelY}
                    onClick={() => onSelectAnnotation(ann.id)}
                    onTap={() => onSelectAnnotation(ann.id)}
                  >
                    <Rect
                      width={estWidth}
                      height={21}
                      fill={color.badgeBg}
                      cornerRadius={3}
                      shadowColor="rgba(0,0,0,0.28)"
                      shadowBlur={4}
                      shadowOffsetY={1}
                    />
                    <Text
                      text={labelText}
                      x={7}
                      y={5}
                      fontSize={10.5}
                      fontStyle="bold"
                      fontFamily="IBM Plex Sans, sans-serif"
                      fill="#FFFFFF"
                      width={estWidth - 14}
                      ellipsis={true}
                    />
                  </Group>
                </Group>
              );
            })}

            {/* In-progress drawn box */}
            {draftBox && (
              <Rect
                x={draftBox.x}
                y={draftBox.y}
                width={draftBox.width}
                height={draftBox.height}
                stroke="#B7791F"
                strokeWidth={2}
                dash={[5, 4]}
                fill="rgba(183, 121, 31, 0.2)"
              />
            )}

            <Transformer
              ref={transformerRef}
              rotateEnabled={false}
              borderStroke="#14213D"
              anchorStroke="#14213D"
              anchorFill="#FFFFFF"
              anchorSize={8}
            />
          </Layer>
        </Stage>

        {/* Bottom photo metadata caption */}
        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-2 pointer-events-none">
          <span className="rounded bg-ink/80 px-2 py-0.5 font-mono text-[10px] text-white/95 tabular-nums">
            {activePhoto?.capturedAt}
          </span>
          <span className="rounded bg-ink/80 px-2 py-0.5 text-[10px] text-white/85 hidden sm:inline">
            {activePhoto?.cameraMeta}
          </span>
        </div>
      </div>

      {/* Inline Annotation Inspector / Correction Editor */}
      <div className="border-t border-rule bg-paper px-3 py-2 text-[11.5px]">
        {selectedAnnotation ? (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={clsx(
                    "inline-flex items-center rounded px-1.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-white",
                    selectedAnnotation.severity === "severe"
                      ? "bg-accent-red"
                      : selectedAnnotation.severity === "medium"
                        ? "bg-accent-green"
                        : "bg-accent-amber"
                  )}
                >
                  {selectedAnnotation.severity}
                </span>
                <span className="font-semibold text-ink truncate">
                  {selectedAnnotation.partName}
                </span>
                <span className="text-ink-subtle truncate hidden sm:inline">
                  · {selectedAnnotation.damageType}
                </span>
              </div>
              <span className="font-mono text-[11px] font-semibold text-ink tabular-nums">
                Conf: {formatConfidence(selectedAnnotation.confidence)}
                {selectedAnnotation.confidence < 0.85 && (
                  <span className="ml-1.5 text-accent-amber font-sans">
                    Check manually
                  </span>
                )}
              </span>
            </div>

            {selectedAnnotation.original && (
              <div className="flex items-center gap-1.5 text-[10.5px] text-accent-amber bg-accent-amber-soft border border-accent-amber-border rounded px-2 py-1">
                <RotateCcw className="h-3 w-3 shrink-0" />
                <span>
                  Original preserved: <strong>{selectedAnnotation.original.partName}</strong> ({selectedAnnotation.original.severity})
                </span>
              </div>
            )}

            {correctionMode && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1.5 border-t border-rule">
                <label className="block">
                  <span className="text-[10.5px] font-semibold text-ink-subtle flex items-center gap-1 mb-0.5">
                    <Pencil className="h-2.5 w-2.5" /> Part Name
                  </span>
                  <input
                    type="text"
                    value={selectedAnnotation.partName}
                    onChange={(e) =>
                      onUpdateAnnotation(selectedAnnotation.id, {
                        partName: e.target.value,
                      })
                    }
                    className="w-full rounded border border-rule bg-canvas px-2 py-1 text-[11.5px] text-ink"
                  />
                </label>
                <label className="block">
                  <span className="text-[10.5px] font-semibold text-ink-subtle mb-0.5 block">
                    Damage Type
                  </span>
                  <input
                    type="text"
                    value={selectedAnnotation.damageType}
                    onChange={(e) =>
                      onUpdateAnnotation(selectedAnnotation.id, {
                        damageType: e.target.value,
                      })
                    }
                    className="w-full rounded border border-rule bg-canvas px-2 py-1 text-[11.5px] text-ink"
                  />
                </label>
                <label className="block">
                  <span className="text-[10.5px] font-semibold text-ink-subtle mb-0.5 block">
                    Severity
                  </span>
                  <select
                    value={selectedAnnotation.severity}
                    onChange={(e) =>
                      onUpdateAnnotation(selectedAnnotation.id, {
                        severity: e.target.value as SeverityLevel,
                      })
                    }
                    className="w-full rounded border border-rule bg-canvas px-2 py-1 text-[11.5px] text-ink"
                  >
                    <option value="severe">Severe</option>
                    <option value="medium">Medium</option>
                    <option value="mild">Mild</option>
                  </select>
                </label>
              </div>
            )}
          </div>
        ) : (
          <div className="text-ink-subtle">
            Click a detected bounding box on the photo to inspect part evidence and link it to the invoice.
          </div>
        )}
      </div>
    </div>
  );
}
