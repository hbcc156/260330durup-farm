const LS_KEY = "seongji_admin_site_section_order_v1";

/** 관리자 「글·이미지」패널 최상위 목록 순서 (기본 = 현재 화면 순) */
export const ADMIN_SECTION_IDS = [
  "header-top",
  "header-nav",
  "hero-typo",
  "trust-bar",
  "photo-grid",
  "photo-grid-edit",
  "value-section",
  "products-1-6-images",
  "products-all",
  "ship-all",
  "gallery-slideshow-wrap",
  "cooking-methods-wrap",
  "location-wrap",
  "footer-edit",
  "visitor-counter-edit",
  "payment-info-edit",
] as const;

export type AdminSectionId = (typeof ADMIN_SECTION_IDS)[number];

export function normalizeAdminSectionOrder(raw: string[] | null | undefined): string[] {
  const known = new Set<string>(ADMIN_SECTION_IDS);
  const fromRaw = (raw ?? []).filter((id) => known.has(id));
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of fromRaw) {
    if (!seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  for (const id of ADMIN_SECTION_IDS) {
    if (!seen.has(id)) out.push(id);
  }
  return out;
}

export function loadAdminSectionOrder(): string[] {
  try {
    if (typeof localStorage === "undefined") return [...ADMIN_SECTION_IDS];
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return [...ADMIN_SECTION_IDS];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [...ADMIN_SECTION_IDS];
    return normalizeAdminSectionOrder(parsed.map(String));
  } catch {
    return [...ADMIN_SECTION_IDS];
  }
}

export function saveAdminSectionOrder(order: string[]): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(LS_KEY, JSON.stringify(order));
  } catch {
    /* noop */
  }
}

export function reorderSectionIds(ids: string[], dragId: string, dropId: string): string[] {
  if (dragId === dropId) return ids;
  const from = ids.indexOf(dragId);
  const to = ids.indexOf(dropId);
  if (from < 0 || to < 0) return ids;
  const next = [...ids];
  next.splice(from, 1);
  next.splice(to, 0, dragId);
  return next;
}
