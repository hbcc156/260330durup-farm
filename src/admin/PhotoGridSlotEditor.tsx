import { PHOTO_GRID_COLS } from "../landing/photoGrid.normalize";
import type { PhotoGridCell } from "../landing/siteContent.types";
import ImageCropEditorBlock from "./ImageCropEditorBlock";
import type { CSSProperties } from "react";

type Props = {
  slotIndex: number;
  cell: PhotoGridCell;
  lab: CSSProperties;
  inp: CSSProperties;
  accept: string;
  maxBytes: number;
  onPatch: (patch: Partial<PhotoGridCell>) => void;
  onError: (msg: string) => void;
};

export default function PhotoGridSlotEditor({
  slotIndex,
  cell,
  lab,
  inp,
  accept,
  maxBytes,
  onPatch,
  onError,
}: Props) {
  const row = Math.floor(slotIndex / PHOTO_GRID_COLS) + 1;
  const col = (slotIndex % PHOTO_GRID_COLS) + 1;
  return (
    <ImageCropEditorBlock
      titleLine={`슬롯 ${slotIndex + 1} (${row}행 ${col}번) — 16:9 미리보기·모서리로 영역 조정`}
      imageUrl={cell.imageUrl}
      onImageUrlChange={(url) => onPatch({ imageUrl: url })}
      lab={lab}
      inp={inp}
      accept={accept}
      maxBytes={maxBytes}
      onError={onError}
      showCaption
      caption={cell.caption}
      onCaptionChange={(c) => onPatch({ caption: c })}
    />
  );
}
