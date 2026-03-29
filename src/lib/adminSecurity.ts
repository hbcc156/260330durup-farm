/**
 * 관리자 비밀번호·실패·2시간 잠금 (localStorage 영속)
 * 개발 모드: 모달 비밀번호 "0000" 허용 (저장 비밀번호와 무관)
 */

import { ADMIN_PASSWORD_MIN_LENGTH, validateStrongPassword } from "./passwordPolicy";

export { ADMIN_PASSWORD_MIN_LENGTH };

export const PW_STORAGE_KEY = "seongji_admin_v2_pw";
const FAIL_COUNT_KEY = "seongji_admin_v2_fail_count";
const LOCKOUT_UNTIL_KEY = "seongji_admin_v2_lockout_until";

export const ADMIN_GATE_SESSION_KEY = "seongji_admin_gate_ok";

export const MAX_PASSWORD_FAILURES = 11;
const LOCKOUT_MS = 2 * 60 * 60 * 1000;

/** 개발 단계 모달 비밀번호 */
export const DEV_MODAL_PASSWORD = "0000";

export const LOCKOUT_MESSAGE =
  "2시간 동안 비밀번호 기능이 작동하지 않게 됩니다. 만약 지금 비밀번호 재설정 하시려면 다음 질문에 답하세요.";

export const RECOVERY_QUIZ_QUESTION =
  "아버지본적동네이름,작은누나딸이름,작은누나아들이름,큰누나딸이름,밑에남동생이름초성(한글),남동생딸생년월일6자리,막내동생이름초성(영어)을 붙여서 써주세요";

function readFailCount(): number {
  try {
    const n = Number(localStorage.getItem(FAIL_COUNT_KEY));
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

function writeFailCount(n: number) {
  try {
    localStorage.setItem(FAIL_COUNT_KEY, String(n));
  } catch {
    /* ignore */
  }
}

function getLockoutUntil(): number | null {
  try {
    const raw = localStorage.getItem(LOCKOUT_UNTIL_KEY);
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

function setLockoutUntil(ms: number | null) {
  try {
    if (ms === null) localStorage.removeItem(LOCKOUT_UNTIL_KEY);
    else localStorage.setItem(LOCKOUT_UNTIL_KEY, String(ms));
  } catch {
    /* ignore */
  }
}

function pruneLockout() {
  const u = getLockoutUntil();
  if (u !== null && Date.now() >= u) {
    setLockoutUntil(null);
  }
}

export function getStoredPassword(): string {
  try {
    return localStorage.getItem(PW_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function setStoredPassword(pw: string): boolean {
  try {
    localStorage.setItem(PW_STORAGE_KEY, pw);
    return true;
  } catch {
    return false;
  }
}

export function isPasswordConfigured(): boolean {
  return getStoredPassword().length > 0;
}

export function isDevBypassPassword(pw: string): boolean {
  return import.meta.env.DEV && pw === DEV_MODAL_PASSWORD;
}

/** 로그인/모달용: 개발 0000 또는 저장 비밀번호 일치 */
export function isLoginPasswordValid(pw: string): boolean {
  if (isDevBypassPassword(pw)) return true;
  const stored = getStoredPassword();
  if (!stored) return false;
  return pw === stored;
}

export function getPasswordLockoutRemainingMs(): number {
  pruneLockout();
  const until = getLockoutUntil();
  if (!until) return 0;
  const rem = until - Date.now();
  return rem > 0 ? rem : 0;
}

export function isPasswordFeatureLocked(): boolean {
  return getPasswordLockoutRemainingMs() > 0;
}

/** 비밀번호 오류 1회 기록. 11회 도달 시 2시간 잠금 */
export function recordPasswordFailure(): void {
  if (isPasswordFeatureLocked()) return;
  const n = readFailCount() + 1;
  writeFailCount(n);
  if (n >= MAX_PASSWORD_FAILURES) {
    setLockoutUntil(Date.now() + LOCKOUT_MS);
    writeFailCount(0);
  }
}

export function clearFailuresOnSuccessfulLogin(): void {
  writeFailCount(0);
  pruneLockout();
}

/** 퀴즈 후 재설정 성공 시 잠금·실패 횟수 초기화 */
export function clearLockoutAfterRecoveryReset(): void {
  writeFailCount(0);
  setLockoutUntil(null);
}

export function formatLockoutRemainingShort(): string {
  const ms = getPasswordLockoutRemainingMs();
  if (ms <= 0) return "";
  const m = Math.max(1, Math.ceil(ms / 60000));
  if (m >= 60) {
    const h = Math.floor(m / 60);
    const rest = m % 60;
    return rest ? `약 ${h}시간 ${rest}분` : `약 ${h}시간`;
  }
  return `약 ${m}분`;
}

export { validateStrongPassword };
