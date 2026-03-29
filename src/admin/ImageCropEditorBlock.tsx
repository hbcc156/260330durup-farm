import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";

const MAX_EXPORT_EDGE = 1600;
const PRODUCT_EXPORT_PX = 350;

export type CropNorm = { l: number; t: number; r: number; b: number };

export type ImageCropEditorPreviewMode = "16-9" | "product-1x1";

export type ImageCropEditorBlockProps = {
  titleLine: string;
  imageUrl: string;
  onImageUrlChange: (url: string) => void;
  lab: CSSProperties;
  inp: CSSProperties;
  accept: string;
  maxBytes: number;
  onError: (msg: string) => void;
  /** 1~6번 상품: 1:1(350×350) 미리보기·정사각 크롭·350px 내보내기 */
  previewMode?: ImageCropEditorPreviewMode;
  showCaption?: boolean;
  caption?: string;
  onCaptionChange?: (caption: string) => void;
  captionLabel?: string;
};

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

function isAllowedImageFile(file: File): boolean {
  const mimeOk = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
  if (mimeOk) return true;
  return /\.(jpe?g|png|webp)$/i.test(file.name);
}

function imageContentRectInContainer(
  cw: number,
  ch: number,
  nw: number,
  nh: number
): { left: number; top: number; w: number; h: number } {
  if (nw <= 0 || nh <= 0 || cw <= 0 || ch <= 0) {
    return { left: 0, top: 0, w: cw, h: ch };
  }
  const ir = nw / nh;
  const cr = cw / ch;
  if (ir > cr) {
    const h = ch;
    const w = h * ir;
    return { left: (cw - w) / 2, top: 0, w, h };
  }
  const w = cw;
  const h = w / ir;
  return { left: 0, top: (ch - h) / 2, w, h };
}

function cropToDataUrl(
  img: HTMLImageElement,
  c: CropNorm,
  exportSize?: { w: number; h: number }
): string {
  try {
    const sx = Math.round(c.l * img.naturalWidth);
    const sy = Math.round(c.t * img.naturalHeight);
    const sw = Math.max(1, Math.round((c.r - c.l) * img.naturalWidth));
    const sh = Math.max(1, Math.round((c.b - c.t) * img.naturalHeight));
    let dw: number;
    let dh: number;
    if (exportSize) {
      dw = exportSize.w;
      dh = exportSize.h;
    } else {
      const scale = Math.min(1, MAX_EXPORT_EDGE / sw, MAX_EXPORT_EDGE / sh);
      dw = Math.max(1, Math.round(sw * scale));
      dh = Math.max(1, Math.round(sh * scale));
    }
    const canvas = document.createElement("canvas");
    canvas.width = dw;
    canvas.height = dh;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
    const mime = img.src.startsWith("data:image/png") ? "image/png" : "image/jpeg";
    return mime === "image/png" ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.88);
  } catch {
    return "";
  }
}

type Corner = "tl" | "tr" | "bl" | "br";

function maxCenterSquareCropNorm(cw: number, ch: number): CropNorm {
  const side = Math.min(cw, ch);
  const wNorm = side / cw;
  const hNorm = side / ch;
  const l = (1 - wNorm) / 2;
  const t = (1 - hNorm) / 2;
  return { l, t, r: l + wNorm, b: t + hNorm };
}

/** 크롭 사각형을 통째로 이동(크기 유지). 정규화 좌표 기준. */
function panCrop(start: CropNorm, dnx: number, dny: number): CropNorm {
  const w = start.r - start.l;
  const h = start.b - start.t;
  const l = clamp(start.l + dnx, 0, 1 - w);
  const t = clamp(start.t + dny, 0, 1 - h);
  return { l, t, r: l + w, b: t + h };
}

function squareCropFromCorner(
  corner: Corner,
  prev: CropNorm,
  p: { nx: number; ny: number },
  cw: number,
  ch: number,
  minSpan: number
): CropNorm {
  const { l, t, r, b } = prev;
  if (corner === "br") {
    let nr = clamp(p.nx, l + minSpan, 1);
    let nb = clamp(p.ny, t + minSpan, 1);
    const s = Math.min((nr - l) * cw, (nb - t) * ch);
    nr = l + s / cw;
    nb = t + s / ch;
    return { l, t, r: nr, b: nb };
  }
  if (corner === "tl") {
    let nl = clamp(p.nx, 0, r - minSpan);
    let nt = clamp(p.ny, 0, b - minSpan);
    const s = Math.min((r - nl) * cw, (b - nt) * ch);
    nl = r - s / cw;
    nt = b - s / ch;
    nl = clamp(nl, 0, r - minSpan);
    nt = clamp(nt, 0, b - minSpan);
    const s2 = Math.min((r - nl) * cw, (b - nt) * ch);
    return { l: r - s2 / cw, t: b - s2 / ch, r, b };
  }
  if (corner === "tr") {
    let nr = clamp(p.nx, l + minSpan, 1);
    let nt = clamp(p.ny, 0, b - minSpan);
    const s = Math.min((nr - l) * cw, (b - nt) * ch);
    nr = l + s / cw;
    nt = b - s / ch;
    return { l, t: nt, r: nr, b };
  }
  let nl = clamp(p.nx, 0, r - minSpan);
  let nb = clamp(p.ny, t + minSpan, 1);
  const s = Math.min((r - nl) * cw, (nb - t) * ch);
  nl = r - s / cw;
  nb = t + s / ch;
  return { l: nl, t, r, b: nb };
}

export default function ImageCropEditorBlock({
  titleLine,
  imageUrl,
  onImageUrlChange,
  lab,
  inp,
  accept,
  maxBytes,
  onError,
  previewMode = "16-9",
  showCaption = true,
  caption = "",
  onCaptionChange,
  captionLabel = "설명 (고객 화면 캡션)",
}: ImageCropEditorBlockProps) {
  const [fileLabel, setFileLabel] = useState<string | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState<CropNorm>({ l: 0, t: 0, r: 1, b: 1 });
  const cropRef = useRef<CropNorm>(crop);
  cropRef.current = crop;
  const [contentRect, setContentRect] = useState({ left: 0, top: 0, w: 1, h: 1 });
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const dragRef = useRef<{
    corner: Corner | null;
    pan: { startNorm: { nx: number; ny: number }; startCrop: CropNorm } | null;
  }>({ corner: null, pan: null });
  const objectUrlRef = useRef<string | null>(null);

  const revokeObject = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  const updateContentRect = useCallback(() => {
    const el = containerRef.current;
    const img = imgRef.current;
    if (!el || !img?.naturalWidth) return;
    const cr = el.getBoundingClientRect();
    const ic = imageContentRectInContainer(cr.width, cr.height, img.naturalWidth, img.naturalHeight);
    setContentRect(ic);
  }, []);

  useLayoutEffect(() => {
    updateContentRect();
  }, [src, updateContentRect]);

  useEffect(() => {
    const ro = new ResizeObserver(() => updateContentRect());
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [updateContentRect, src]);

  useEffect(() => {
    return () => revokeObject();
  }, []);

  const applyCropNow = useCallback(
    (c: CropNorm) => {
      const img = imgRef.current;
      if (!img?.naturalWidth) return;
      const out =
        previewMode === "product-1x1"
          ? cropToDataUrl(img, c, { w: PRODUCT_EXPORT_PX, h: PRODUCT_EXPORT_PX })
          : cropToDataUrl(img, c);
      if (!out) return;
      onImageUrlChange(out);
    },
    [onImageUrlChange, previewMode]
  );

  const onImgLoad = () => {
    const img = imgRef.current;
    const el = containerRef.current;
    updateContentRect();
    let full: CropNorm;
    if (previewMode === "product-1x1" && img?.naturalWidth && el) {
      const cr = el.getBoundingClientRect();
      const ic = imageContentRectInContainer(cr.width, cr.height, img.naturalWidth, img.naturalHeight);
      setContentRect(ic);
      full = maxCenterSquareCropNorm(ic.w, ic.h);
    } else {
      full = { l: 0, t: 0, r: 1, b: 1 };
    }
    setCrop(full);
    cropRef.current = full;
    requestAnimationFrame(() => {
      const img2 = imgRef.current;
      if (img2?.naturalWidth) applyCropNow(full);
    });
  };

  useEffect(() => {
    const u = imageUrl?.trim();
    if (!u) {
      if (!fileLabel && !objectUrlRef.current) setSrc(null);
      return;
    }
    if (fileLabel) return;
    if (objectUrlRef.current) return;
    setSrc(u);
  }, [imageUrl, fileLabel]);

  const minSpan = 0.04;

  const clientToNorm = useCallback(
    (clientX: number, clientY: number): { nx: number; ny: number } | null => {
      const el = containerRef.current;
      const img = imgRef.current;
      if (!el || !img?.naturalWidth || contentRect.w < 1e-6 || contentRect.h < 1e-6) return null;
      const box = el.getBoundingClientRect();
      const relX = clientX - box.left - contentRect.left;
      const relY = clientY - box.top - contentRect.top;
      const nx = clamp(relX / contentRect.w, 0, 1);
      const ny = clamp(relY / contentRect.h, 0, 1);
      return { nx, ny };
    },
    [contentRect]
  );

  const onCornerPointerDown = (corner: Corner) => (e: ReactPointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragRef.current.pan = null;
    dragRef.current.corner = corner;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onCrosshairPointerDown = (e: ReactPointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const p = clientToNorm(e.clientX, e.clientY);
    if (!p) return;
    dragRef.current.corner = null;
    dragRef.current.pan = {
      startNorm: p,
      startCrop: { ...cropRef.current },
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onCrosshairPointerMove = (e: ReactPointerEvent) => {
    const pan = dragRef.current.pan;
    if (!pan) return;
    const p = clientToNorm(e.clientX, e.clientY);
    if (!p) return;
    const dnx = p.nx - pan.startNorm.nx;
    const dny = p.ny - pan.startNorm.ny;
    const next = panCrop(pan.startCrop, dnx, dny);
    cropRef.current = next;
    setCrop(next);
  };

  const onCrosshairPointerUp = (e: ReactPointerEvent) => {
    if (dragRef.current.pan) {
      dragRef.current.pan = null;
      applyCropNow(cropRef.current);
    }
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
  };

  const onCornerPointerMove = (e: ReactPointerEvent) => {
    const corner = dragRef.current.corner;
    if (!corner) return;
    const p = clientToNorm(e.clientX, e.clientY);
    if (!p) return;
    const cw = contentRect.w;
    const ch = contentRect.h;
    setCrop((prev) => {
      let next: CropNorm;
      if (previewMode === "product-1x1" && cw > 1e-6 && ch > 1e-6) {
        next = squareCropFromCorner(corner, prev, p, cw, ch, minSpan);
      } else {
        let { l, t, r, b } = prev;
        if (corner === "tl") {
          l = clamp(p.nx, 0, r - minSpan);
          t = clamp(p.ny, 0, b - minSpan);
        } else if (corner === "tr") {
          r = clamp(p.nx, l + minSpan, 1);
          t = clamp(p.ny, 0, b - minSpan);
        } else if (corner === "bl") {
          l = clamp(p.nx, 0, r - minSpan);
          b = clamp(p.ny, t + minSpan, 1);
        } else {
          r = clamp(p.nx, l + minSpan, 1);
          b = clamp(p.ny, t + minSpan, 1);
        }
        next = { l, t, r, b };
      }
      cropRef.current = next;
      return next;
    });
  };

  const onCornerPointerUp = (e: ReactPointerEvent) => {
    if (dragRef.current.corner) {
      dragRef.current.corner = null;
      applyCropNow(cropRef.current);
    }
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
  };

  const onFile = (file: File | null) => {
    if (!file) return;
    if (!isAllowedImageFile(file)) {
      onError("JPG, PNG, WEBP 이미지만 넣을 수 있습니다.");
      return;
    }
    if (file.size > maxBytes) {
      onError("이미지는 약 900KB 이하만 업로드해 주세요. URL로 큰 파일을 연결하는 편이 안전합니다.");
      return;
    }
    revokeObject();
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setFileLabel(file.name);
    setSrc(url);
  };

  const isDataSaved = imageUrl.trim().startsWith("data:");
  const urlFieldValue =
    fileLabel ?? (isDataSaved ? "※ 저장된 이미지(크롭 적용됨)" : imageUrl);

  const onUrlChange = (raw: string) => {
    setFileLabel(null);
    revokeObject();
    const next = raw.trim();
    setSrc(next || null);
    onImageUrlChange(next);
    const full: CropNorm = { l: 0, t: 0, r: 1, b: 1 };
    setCrop(full);
    cropRef.current = full;
  };

  const overlayL = contentRect.left + crop.l * contentRect.w;
  const overlayT = contentRect.top + crop.t * contentRect.h;
  const overlayW = (crop.r - crop.l) * contentRect.w;
  const overlayH = (crop.b - crop.t) * contentRect.h;

  const handleStyle: CSSProperties = {
    position: "absolute",
    width: 14,
    height: 14,
    marginLeft: -7,
    marginTop: -7,
    borderRadius: 2,
    background: "#fff",
    border: "2px solid #2563eb",
    boxSizing: "border-box",
    zIndex: 3,
    touchAction: "none",
  };

  const crosshairCenterX = overlayL + overlayW / 2;
  const crosshairCenterY = overlayT + overlayH / 2;

  return (
    <div
      style={{
        padding: "0.75rem",
        border: "1px dashed rgba(27,48,34,0.15)",
        borderRadius: "6px",
      }}
    >
      <span style={{ fontSize: "0.75rem", color: "#3c5243" }}>{titleLine}</span>
      <label style={lab}>이미지 URL</label>
      <input
        style={inp}
        value={urlFieldValue}
        readOnly={!!fileLabel || isDataSaved}
        title={
          fileLabel
            ? "다른 파일을 선택하면 이 이미지로 바뀝니다."
            : isDataSaved
              ? "저장된 이미지입니다. 아래에서 새 파일을 선택하면 이전 이미지가 교체됩니다."
              : undefined
        }
        onChange={(e) => onUrlChange(e.target.value)}
        placeholder="https://… 또는 파일 업로드 시 파일명이 표시됩니다"
      />
      <label style={lab}>이미지 넣기 (JPG·PNG·WEBP)</label>
      <input
        type="file"
        accept={accept}
        style={{ ...inp, padding: "0.35rem" }}
        onChange={(e) => {
          onFile(e.target.files?.[0] ?? null);
          e.target.value = "";
        }}
      />
      {src ? (
        <>
          <div
            ref={containerRef}
            style={{
              position: "relative",
              width: "100%",
              maxWidth: previewMode === "product-1x1" ? PRODUCT_EXPORT_PX : 560,
              aspectRatio: previewMode === "product-1x1" ? "1 / 1" : "16 / 9",
              marginTop: "0.5rem",
              background: "#0f172a",
              borderRadius: 8,
              overflow: "hidden",
            }}
          >
            <img
              ref={imgRef}
              src={src}
              alt=""
              crossOrigin={src.startsWith("http") ? "anonymous" : undefined}
              onLoad={onImgLoad}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "contain",
                display: "block",
                pointerEvents: "none",
                userSelect: "none",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: overlayL,
                top: overlayT,
                width: overlayW,
                height: overlayH,
                boxShadow: "0 0 0 9999px rgba(0,0,0,0.45)",
                border: "2px solid rgba(255,255,255,0.95)",
                boxSizing: "border-box",
                pointerEvents: "none",
              }}
            />
            <div
              role="button"
              tabIndex={0}
              aria-label="크롭 영역 이동 (십자를 드래그)"
              title="십자를 드래그해 상하좌우로 이동"
              style={{
                position: "absolute",
                left: crosshairCenterX,
                top: crosshairCenterY,
                width: 28,
                height: 28,
                marginLeft: -14,
                marginTop: -14,
                zIndex: 4,
                cursor: "move",
                touchAction: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              onPointerDown={onCrosshairPointerDown}
              onPointerMove={onCrosshairPointerMove}
              onPointerUp={onCrosshairPointerUp}
              onPointerCancel={onCrosshairPointerUp}
            >
              <span
                aria-hidden
                style={{
                  position: "relative",
                  width: 22,
                  height: 22,
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: 2,
                    bottom: 2,
                    width: 2,
                    marginLeft: -1,
                    background: "rgba(255,255,255,0.95)",
                    boxShadow: "0 0 0 1px rgba(37,99,235,0.9)",
                    borderRadius: 1,
                  }}
                />
                <span
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: 2,
                    right: 2,
                    height: 2,
                    marginTop: -1,
                    background: "rgba(255,255,255,0.95)",
                    boxShadow: "0 0 0 1px rgba(37,99,235,0.9)",
                    borderRadius: 1,
                  }}
                />
              </span>
            </div>
            {(["tl", "tr", "bl", "br"] as const).map((corner) => {
              const left =
                corner === "tl" || corner === "bl" ? overlayL : overlayL + overlayW;
              const top =
                corner === "tl" || corner === "tr" ? overlayT : overlayT + overlayH;
              return (
                <div
                  key={corner}
                  role="slider"
                  aria-label={`자르기 모서리 ${corner}`}
                  tabIndex={0}
                  style={{
                    ...handleStyle,
                    left,
                    top,
                    cursor:
                      corner === "tl" || corner === "br" ? "nwse-resize" : "nesw-resize",
                  }}
                  onPointerDown={onCornerPointerDown(corner)}
                  onPointerMove={onCornerPointerMove}
                  onPointerUp={onCornerPointerUp}
                  onPointerCancel={onCornerPointerUp}
                />
              );
            })}
          </div>
          <p style={{ fontSize: "0.78rem", color: "#64748b", marginTop: "0.35rem" }}>
            {previewMode === "product-1x1"
              ? "흰색 정사각(1:1) 안만 350×350px로 저장됩니다. 모서리로 크기, 가운데 십자로 위치를 조절한 뒤 손을 떼면 반영됩니다."
              : "흰색 테두리 안이 저장되는 영역입니다. 모서리로 크기, 가운데 십자로 위치를 조절한 뒤 손을 떼면 반영됩니다."}
          </p>
        </>
      ) : null}
      {showCaption && onCaptionChange ? (
        <>
          <label style={lab}>{captionLabel}</label>
          <input
            style={inp}
            value={caption}
            onChange={(e) => onCaptionChange(e.target.value)}
            placeholder="한 줄 설명"
          />
        </>
      ) : null}
    </div>
  );
}
