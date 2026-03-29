import type { CSSProperties } from "react";
import type { CookingMethodRow } from "../landing/siteContent.types";

const COOKING_IMAGE_ACCEPT =
  "image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif";

function isCookingImageFile(f: File): boolean {
  const mimeOk = ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(f.type);
  if (mimeOk) return true;
  return /\.(jpe?g|png|webp|gif)$/i.test(f.name);
}

type Props = {
  row: CookingMethodRow;
  lab: CSSProperties;
  inp: CSSProperties;
  ta: CSSProperties;
  maxBytes: number;
  onPatch: (patch: Partial<CookingMethodRow>) => void;
  onError: (msg: string) => void;
};

export default function CookingMethodRowEditor({
  row,
  lab,
  inp,
  ta,
  maxBytes,
  onPatch,
  onError,
}: Props) {
  const onFile = (file: File | null) => {
    if (!file) return;
    if (!isCookingImageFile(file)) {
      onError("PNG, JPG, WebP, GIF 이미지만 넣을 수 있습니다.");
      return;
    }
    if (file.size > maxBytes) {
      onError("이미지는 약 900KB 이하만 업로드해 주세요.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const u = typeof reader.result === "string" ? reader.result : "";
      if (u) onPatch({ imageUrl: u });
    };
    reader.readAsDataURL(file);
  };

  return (
    <>
      <label style={lab}>이미지 URL</label>
      <input
        style={inp}
        value={row.imageUrl}
        onChange={(e) => onPatch({ imageUrl: e.target.value })}
        placeholder="https://… 또는 아래에서 업로드"
      />
      <label style={lab}>이미지·GIF 넣기 (PNG, JPG, WebP, GIF)</label>
      <input
        type="file"
        accept={COOKING_IMAGE_ACCEPT}
        style={{ ...inp, padding: "0.35rem" }}
        onChange={(e) => {
          onFile(e.target.files?.[0] ?? null);
          e.target.value = "";
        }}
      />
      {row.imageUrl.trim() ? (
        <div
          style={{
            marginTop: "0.5rem",
            maxWidth: "100%",
            overflow: "hidden",
            borderRadius: 8,
            border: "1px solid rgba(27,48,34,0.12)",
          }}
        >
          <img
            src={row.imageUrl}
            alt=""
            style={{ display: "block", width: "100%", height: "auto", maxHeight: 280, objectFit: "contain" }}
          />
        </div>
      ) : null}
      <label style={lab}>조리방법</label>
      <textarea
        rows={14}
        spellCheck={false}
        style={{
          ...ta,
          fontFamily: '"Pretendard Variable", Pretendard, system-ui, sans-serif',
          minHeight: "11rem",
          lineHeight: 1.65,
          resize: "vertical",
          whiteSpace: "pre-wrap",
          overflowWrap: "break-word",
        }}
        value={row.bodyText}
        onChange={(e) => onPatch({ bodyText: e.target.value })}
      />
    </>
  );
}
