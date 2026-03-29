import type { PhotoGridCell, PhotoGridSectionConfig } from "./siteContent.types";

export const PHOTO_GRID_ROWS = 10;
export const PHOTO_GRID_COLS = 2;
export const PHOTO_GRID_SLOTS = PHOTO_GRID_ROWS * PHOTO_GRID_COLS;

export function normalizeRowVisible(raw: boolean[] | undefined): boolean[] {
  const next = Array.from({ length: PHOTO_GRID_ROWS }, () => true);
  if (!raw?.length) return next;
  for (let i = 0; i < PHOTO_GRID_ROWS; i++) next[i] = raw[i] !== false;
  return next;
}

export function normalizeCells(raw: PhotoGridCell[] | undefined): PhotoGridCell[] {
  return Array.from({ length: PHOTO_GRID_SLOTS }, (_, i) => ({
    imageUrl: (raw?.[i]?.imageUrl ?? "").trim(),
    caption: (raw?.[i]?.caption ?? "").trim(),
  }));
}

export function normalizePhotoGridSection(raw: PhotoGridSectionConfig | undefined): PhotoGridSectionConfig {
  return {
    sectionTitle: (raw?.sectionTitle ?? "").trim(),
    rowVisible: normalizeRowVisible(raw?.rowVisible),
    cells: normalizeCells(raw?.cells),
  };
}
