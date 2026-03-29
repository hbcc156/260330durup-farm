export const COOKING_METHOD_ROW_COUNT = 6;

/** 1~6행 공개 여부 (기본 true) */
export function normalizeCookingRowVisible(raw: boolean[] | undefined): boolean[] {
  return Array.from({ length: COOKING_METHOD_ROW_COUNT }, (_, i) => raw?.[i] !== false);
}

type LegacySegment = { text?: string };

/** segments·예전 필드 → 단일 본문 (저장 데이터 호환) */
export function normalizeCookingBodyText(row: unknown): string {
  const r = row as
    | Partial<{ segments: LegacySegment[]; bodyText?: string }>
    | null
    | undefined;
  if (Array.isArray(r?.segments) && r.segments.length > 0) {
    return r.segments.map((s) => String(s?.text ?? "")).join("\n");
  }
  return String(r?.bodyText ?? "").replace(/\r\n/g, "\n");
}
