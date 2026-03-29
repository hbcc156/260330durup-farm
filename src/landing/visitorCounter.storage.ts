const KEY_DAILY_PREFIX = "durub_daily_";
const KEY_TOTAL = "durub_total";
/** 같은 브라우저 탭 세션에서 첫 방문만 +1 (새로고침은 무시) */
const KEY_SESSION_BUMPED = "durub_session_bumped";

function normalizeFixed4Digits(fixedDigits: string): string {
  const d = fixedDigits.replace(/\D/g, "").slice(0, 4);
  return d.padStart(4, "0");
}

/** 관리자·고객 동일 출처에서 누적·세션 플래그 초기화 */
export function clearDurubVisitorStorage(): void {
  try {
    if (typeof localStorage !== "undefined") {
      for (const k of Object.keys(localStorage)) {
        if (k.startsWith(KEY_DAILY_PREFIX) || k === KEY_TOTAL) {
          localStorage.removeItem(k);
        }
      }
    }
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem(KEY_SESSION_BUMPED);
    }
  } catch {
    /* private mode 등 */
  }
}

/**
 * 표시: [일일 자연수][고정4자리][누적 자연수] (예: 49 + 9338 + 99 → "49933899")
 * 일일: 날짜 키 localStorage (자정이면 새 키로 24h 리셋)
 * 누적: 영구 localStorage
 * 증분: 세션당 1회만 (+1)
 */
export function bumpAndReadVisitorCounterDisplay(fixedDigits: string): string {
  const fixed4 = normalizeFixed4Digits(fixedDigits);
  if (typeof localStorage === "undefined") {
    return `0${fixed4}0`;
  }
  try {
    bumpIfNewVisitorOncePerSession();
    const keyDaily = KEY_DAILY_PREFIX + new Date().toDateString();
    const d = parseInt(localStorage.getItem(keyDaily) ?? "0", 10);
    const t = parseInt(localStorage.getItem(KEY_TOTAL) ?? "0", 10);
    return `${d}${fixed4}${t}`;
  } catch {
    return `0${fixed4}0`;
  }
}

function bumpIfNewVisitorOncePerSession(): void {
  if (typeof localStorage === "undefined") return;
  try {
    if (typeof sessionStorage !== "undefined") {
      if (sessionStorage.getItem(KEY_SESSION_BUMPED)) return;
      sessionStorage.setItem(KEY_SESSION_BUMPED, "1");
    } else {
      return;
    }
  } catch {
    return;
  }
  const keyDaily = KEY_DAILY_PREFIX + new Date().toDateString();
  const d = parseInt(localStorage.getItem(keyDaily) ?? "0", 10) + 1;
  const t = parseInt(localStorage.getItem(KEY_TOTAL) ?? "0", 10) + 1;
  localStorage.setItem(keyDaily, String(d));
  localStorage.setItem(KEY_TOTAL, String(t));
}
