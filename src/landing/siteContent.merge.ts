import { normalizeCookingBodyText, normalizeCookingRowVisible } from "./cookingMethods.normalize";
import { DEFAULT_SITE_CONTENT } from "./siteContent.defaults";
import { normalizeCells, normalizeRowVisible } from "./photoGrid.normalize";
import type { SiteContent } from "./siteContent.types";

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function normalizeTrustBar(site: SiteContent): void {
  const tb = site.trustBar as unknown as Record<string, unknown>;
  const text = typeof tb.tickerText === "string" ? tb.tickerText.trim() : "";
  if (text) {
    site.trustBar = { tickerText: text };
    return;
  }
  if (Array.isArray(tb.tickerItems)) {
    const items = (tb.tickerItems as unknown[]).map((s) => String(s).trim()).filter(Boolean);
    site.trustBar = {
      tickerText: items.length
        ? items.join(" · ")
        : DEFAULT_SITE_CONTENT.trustBar.tickerText,
    };
    return;
  }
  site.trustBar = { tickerText: DEFAULT_SITE_CONTENT.trustBar.tickerText };
}

function normalizePhotoGrid(site: SiteContent): void {
  const pg = site.photoGridSection;
  site.photoGridSection = {
    sectionTitle: (pg.sectionTitle ?? "").trim(),
    rowVisible: normalizeRowVisible(pg.rowVisible),
    cells: normalizeCells(pg.cells),
  };
}

function normalizeGallerySection(site: SiteContent): void {
  const g = site.gallerySection;
  const visible = typeof g.visible === "boolean" ? g.visible : true;
  site.gallerySection = { ...g, visible };
}

function normalizeCookingMethods(site: SiteContent): void {
  const c = site.cookingMethodsSection;
  const legacy = c as unknown as { sectionVisible?: boolean };
  const rows = Array.from({ length: 6 }, (_, i) => ({
    imageUrl: (c.rows?.[i]?.imageUrl ?? "").trim(),
    bodyText: normalizeCookingBodyText(c.rows?.[i]),
  }));
  let rowVisible: boolean[];
  if (Array.isArray(c.rowVisible) && c.rowVisible.length > 0) {
    rowVisible = normalizeCookingRowVisible(c.rowVisible);
  } else if (legacy.sectionVisible === false) {
    rowVisible = Array.from({ length: 6 }, () => false);
  } else {
    rowVisible = normalizeCookingRowVisible(undefined);
  }
  const defTitle = DEFAULT_SITE_CONTENT.cookingMethodsSection.sectionTitle;
  site.cookingMethodsSection = {
    rowVisible,
    sectionTitle: ((c.sectionTitle ?? defTitle).trim() || defTitle),
    rows,
  };
}

/** API에서 받은 JSON을 기본값과 깊게 합칩니다. 배열은 통째로 교체합니다. */
export function mergeSiteContentPayload(raw: unknown): SiteContent {
  const base = structuredClone(DEFAULT_SITE_CONTENT);
  if (!isPlainObject(raw)) return base;
  mergeDeep(base as unknown as Record<string, unknown>, raw);
  normalizeTrustBar(base);
  normalizePhotoGrid(base);
  normalizeGallerySection(base);
  normalizeCookingMethods(base);
  return base;
}

function mergeDeep(target: Record<string, unknown>, source: Record<string, unknown>): void {
  for (const key of Object.keys(source)) {
    const sv = source[key];
    if (sv === undefined) continue;
    const tv = target[key];
    if (Array.isArray(sv)) {
      target[key] = sv;
    } else if (isPlainObject(sv) && isPlainObject(tv)) {
      mergeDeep(tv, sv);
    } else if (typeof sv === "string" || typeof sv === "number" || typeof sv === "boolean") {
      target[key] = sv;
    }
  }
}
