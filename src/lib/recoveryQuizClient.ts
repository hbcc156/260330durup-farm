/**
 * 복구 퀴즈 검증 — Supabase Edge Function(서버에 정답 해시만 저장).
 * 미배포 시: 개발용으로 VITE_RECOVERY_QUIZ_ANSWER_SHA256(클라이언트)로만 비교 가능(운영 부적합).
 */

import { supabase, isSupabaseConfigured } from "./supabase";

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** 503 등 non-2xx 시 본문은 `data`가 아니라 `FunctionsHttpError.context`(Response)에만 올 수 있음 */
async function readFunctionsHttpErrorJson(
  err: unknown,
): Promise<{ ok?: boolean; error?: string } | null> {
  if (!err || typeof err !== "object") return null;
  const e = err as { name?: string; context?: unknown };
  if (e.name !== "FunctionsHttpError" || !(e.context instanceof Response)) return null;
  const ct = e.context.headers.get("Content-Type") ?? "";
  if (!ct.includes("application/json")) return null;
  try {
    return (await e.context.json()) as { ok?: boolean; error?: string };
  } catch {
    return null;
  }
}

export type RecoveryQuizErrorCode =
  | "supabase_not_configured"
  | "recovery_secret_missing"
  | "wrong_answer"
  | "unexpected_response"
  | "invoke_error";

export async function verifyRecoveryQuizAnswer(answer: string): Promise<{
  ok: boolean;
  error?: RecoveryQuizErrorCode;
  detail?: string;
}> {
  const trimmed = answer.trim();

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.functions.invoke<{ ok?: boolean; error?: string }>(
      "verify-admin-recovery",
      {
        body: { answer: trimmed },
      },
    );
    const payload = data && typeof data === "object" ? data : null;

    if (error) {
      const fromBody = payload?.error === "not_configured" ? payload : await readFunctionsHttpErrorJson(error);
      if (fromBody?.error === "not_configured") {
        return { ok: false, error: "recovery_secret_missing" };
      }
      return {
        ok: false,
        error: "invoke_error",
        detail: typeof error === "object" && error !== null && "message" in error
          ? String((error as Error).message)
          : String(error),
      };
    }

    if (payload && "ok" in payload) {
      if (payload.ok) {
        return { ok: true };
      }
      return { ok: false, error: "wrong_answer" };
    }
    return { ok: false, error: "unexpected_response" };
  }

  const expectedHex = (import.meta.env.VITE_RECOVERY_QUIZ_ANSWER_SHA256 as string | undefined)?.trim().toLowerCase();
  if (import.meta.env.DEV && expectedHex) {
    const got = await sha256Hex(trimmed);
    return got === expectedHex ? { ok: true } : { ok: false, error: "wrong_answer" };
  }

  return { ok: false, error: "supabase_not_configured" };
}

export function recoveryQuizErrorMessage(res: {
  ok: boolean;
  error?: RecoveryQuizErrorCode;
  detail?: string;
}): string {
  if (res.ok || !res.error) return "";
  switch (res.error) {
    case "supabase_not_configured":
      return "복구 검증을 위해 Supabase 연동 및 Edge Function 배포가 필요합니다.";
    case "recovery_secret_missing":
      return "서버에 복구 정답이 설정되지 않았습니다. RECOVERY_QUIZ_ANSWER_SHA256 시크릿을 확인해 주세요.";
    case "wrong_answer":
      return "정답이 일치하지 않습니다.";
    case "invoke_error":
      return res.detail?.trim()
        ? `검증 요청에 실패했습니다. (${res.detail})`
        : "네트워크 또는 서버 오류로 검증에 실패했습니다.";
    case "unexpected_response":
    default:
      return "검증 응답을 처리할 수 없습니다.";
  }
}
