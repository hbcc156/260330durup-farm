/** 고정 헤더(약 5.5rem) 보정 — scroll-margin 미적용 환경 대비 */
function headerOffsetPx(): number {
  if (typeof window === "undefined") return 88;
  const fs = parseFloat(getComputedStyle(document.documentElement).fontSize || "16");
  return Math.round(5.5 * fs);
}

/** tel / http(s) / mailto / 경로(/admin)는 제외. 내부 앵커면 `#id` */
export function parseInternalHash(href: string): string | null {
  const t = href.trim().replace(/^\uFEFF/, "");
  if (!t || t === "#") return null;
  if (/^(https?:|mailto:|tel:)/i.test(t)) return null;
  if (t.startsWith("/") && t !== "/") return null;
  if (t.startsWith("#")) {
    const id = t.slice(1).split(/[?&]/)[0].trim();
    return id ? `#${id}` : null;
  }
  if (/^[\w.-]+$/.test(t)) return `#${t}`;
  return null;
}

function scrollWindowToEl(el: Element): void {
  const y = el.getBoundingClientRect().top + window.scrollY - headerOffsetPx();
  const top = Math.max(0, y);
  const se = document.scrollingElement ?? document.documentElement;
  se.scrollTo({ top, left: 0, behavior: "auto" });
}

function applyHashUrl(hashHref: string): void {
  try {
    const { pathname, search } = window.location;
    window.history.replaceState(null, "", `${pathname}${search}${hashHref}`);
  } catch {
    /* ignore */
  }
}

/** `#id`로 스크롤 — scrollIntoView + window.scrollTo 이중 적용, 요소 늦게 붙는 경우 재시도 */
export function scrollToInternalHash(hashHref: string): void {
  let id: string;
  try {
    id = decodeURIComponent(hashHref.slice(1)).trim();
  } catch {
    id = hashHref.slice(1).trim();
  }
  if (!id) return;

  const once = (): boolean => {
    const el = document.getElementById(id);
    if (!el) return false;
    scrollWindowToEl(el);
    applyHashUrl(hashHref);
    return true;
  };

  if (once()) return;
  requestAnimationFrame(() => {
    if (once()) return;
    requestAnimationFrame(() => {
      once();
    });
  });
  window.setTimeout(() => {
    once();
  }, 0);
  window.setTimeout(() => {
    once();
  }, 100);
}
