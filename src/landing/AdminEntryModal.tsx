import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  ADMIN_GATE_SESSION_KEY,
  ADMIN_PASSWORD_MIN_LENGTH,
  clearFailuresOnSuccessfulLogin,
  clearLockoutAfterRecoveryReset,
  DEV_MODAL_PASSWORD,
  isLoginPasswordValid,
  isPasswordConfigured,
  isPasswordFeatureLocked,
  LOCKOUT_MESSAGE,
  MAX_PASSWORD_FAILURES,
  RECOVERY_QUIZ_QUESTION,
  recordPasswordFailure,
  setStoredPassword,
  validateStrongPassword,
} from "../lib/adminSecurity";
import { recoveryQuizErrorMessage, verifyRecoveryQuizAnswer } from "../lib/recoveryQuizClient";

type Phase = "setup" | "login" | "locked_quiz" | "reset_pw";

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function AdminEntryModal({ open, onClose }: Props) {
  const titleId = useId();
  const setupFirstRef = useRef<HTMLInputElement>(null);
  const pwRef = useRef<HTMLInputElement>(null);
  const quizRef = useRef<HTMLTextAreaElement>(null);
  const resetFirstRef = useRef<HTMLInputElement>(null);

  const [phase, setPhase] = useState<Phase>("login");
  const [setupPw, setSetupPw] = useState("");
  const [setupPw2, setSetupPw2] = useState("");
  const [loginPw, setLoginPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [newPw2, setNewPw2] = useState("");
  const [quizAns, setQuizAns] = useState("");
  const [error, setError] = useState("");
  const [quizLoading, setQuizLoading] = useState(false);
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    if (!open) {
      setPhase("login");
      setSetupPw("");
      setSetupPw2("");
      setLoginPw("");
      setNewPw("");
      setNewPw2("");
      setQuizAns("");
      setError("");
      setQuizLoading(false);
      return;
    }
    if (!isPasswordConfigured() && !import.meta.env.DEV) {
      setPhase("setup");
    } else if (isPasswordFeatureLocked()) {
      setPhase("locked_quiz");
    } else {
      setPhase("login");
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      if (phase === "setup") setupFirstRef.current?.focus();
      else if (phase === "login") pwRef.current?.focus();
      else if (phase === "locked_quiz") quizRef.current?.focus();
      else if (phase === "reset_pw") resetFirstRef.current?.focus();
    }, 50);
    return () => window.clearTimeout(t);
  }, [open, phase]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const goAdmin = () => {
    clearFailuresOnSuccessfulLogin();
    try {
      sessionStorage.setItem(ADMIN_GATE_SESSION_KEY, "1");
    } catch {
      setError("브라우저가 저장소를 사용할 수 없습니다. 비공개 창을 끄거나 일반 창에서 다시 시도해 주세요.");
      return;
    }
    window.location.assign("/admin");
  };

  const handleSetup = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (setupPw !== setupPw2) {
      setError("비밀번호 확인이 일치하지 않습니다.");
      return;
    }
    const v = validateStrongPassword(setupPw);
    if (!v.ok) {
      setError(v.message);
      return;
    }
    if (!setStoredPassword(setupPw.trim())) {
      setError("저장에 실패했습니다.");
      return;
    }
    clearFailuresOnSuccessfulLogin();
    goAdmin();
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (isPasswordFeatureLocked()) {
      setPhase("locked_quiz");
      setError(LOCKOUT_MESSAGE);
      return;
    }
    if (isLoginPasswordValid(loginPw)) {
      clearFailuresOnSuccessfulLogin();
      goAdmin();
      return;
    }
    recordPasswordFailure();
    setLoginPw("");
    if (isPasswordFeatureLocked()) {
      setPhase("locked_quiz");
      setError(LOCKOUT_MESSAGE);
    } else {
      setError(`비밀번호가 올바르지 않습니다. (${MAX_PASSWORD_FAILURES}회 실패 시 2시간 잠금)`);
    }
  };

  const handleQuiz = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setQuizLoading(true);
    try {
      const res = await verifyRecoveryQuizAnswer(quizAns);
      if (!openRef.current) return;
      if (!res.ok) {
        setError(recoveryQuizErrorMessage(res));
        return;
      }
      setPhase("reset_pw");
      setQuizAns("");
    } finally {
      setQuizLoading(false);
    }
  };

  const handleResetPw = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (newPw !== newPw2) {
      setError("새 비밀번호 확인이 일치하지 않습니다.");
      return;
    }
    const v = validateStrongPassword(newPw);
    if (!v.ok) {
      setError(v.message);
      return;
    }
    if (!setStoredPassword(newPw.trim())) {
      setError("저장에 실패했습니다.");
      return;
    }
    clearLockoutAfterRecoveryReset();
    goAdmin();
  };

  const locked = isPasswordFeatureLocked();

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-md rounded-xl border border-[rgba(27,48,34,0.15)] bg-[#F9F8F3] p-5 shadow-xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h2 id={titleId} className="mb-1 text-lg font-bold text-[#1B3022]">
          {phase === "setup"
            ? "관리자 비밀번호 초기 설정"
            : phase === "reset_pw"
              ? "새 비밀번호 설정"
              : "관리자 로그인"}
        </h2>

        {phase === "setup" && (
          <>
            <p className="mb-3 text-sm text-[#1B3022]/80">
              숫자·영문·특수문자를 포함해 {ADMIN_PASSWORD_MIN_LENGTH}자 이상으로 설정하세요.
            </p>
            <form onSubmit={handleSetup}>
              <input
                ref={setupFirstRef}
                type="password"
                value={setupPw}
                onChange={(e) => setSetupPw(e.target.value)}
                placeholder="새 비밀번호"
                className="mb-2 w-full rounded-md border border-[rgba(27,48,34,0.2)] bg-white px-3 py-2.5 text-base text-[#1B3022] outline-none focus-visible:ring-2 focus-visible:ring-[#1B3022]/30"
              />
              <input
                type="password"
                value={setupPw2}
                onChange={(e) => setSetupPw2(e.target.value)}
                placeholder="새 비밀번호 확인"
                className="mb-2 w-full rounded-md border border-[rgba(27,48,34,0.2)] bg-white px-3 py-2.5 text-base text-[#1B3022] outline-none focus-visible:ring-2 focus-visible:ring-[#1B3022]/30"
              />
              {error && (
                <p className="mb-2 text-sm text-red-600" role="alert">
                  {error}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  className="flex-1 rounded-md border border-[rgba(27,48,34,0.25)] bg-white py-2.5 text-sm font-semibold text-[#1B3022]"
                  onClick={onClose}
                >
                  취소
                </button>
                <button type="submit" className="flex-1 rounded-md bg-[#1B3022] py-2.5 text-sm font-semibold text-white">
                  저장 후 로그인
                </button>
              </div>
            </form>
          </>
        )}

        {phase === "login" && (
          <>
            <p className="mb-3 text-sm text-[#1B3022]/80">
              {import.meta.env.DEV
                ? `개발 모드: 이 화면에서 비밀번호 "${DEV_MODAL_PASSWORD}" 로도 로그인할 수 있습니다.`
                : `비밀번호는 숫자·영문·특수문자 포함 ${ADMIN_PASSWORD_MIN_LENGTH}자 이상으로 설정했습니다.`}
            </p>
            <form onSubmit={handleLogin}>
              <input
                ref={pwRef}
                type="password"
                value={loginPw}
                onChange={(e) => setLoginPw(e.target.value)}
                placeholder="비밀번호"
                autoComplete="current-password"
                disabled={locked}
                className="mb-2 w-full rounded-md border border-[rgba(27,48,34,0.2)] bg-white px-3 py-2.5 text-base text-[#1B3022] outline-none focus-visible:ring-2 focus-visible:ring-[#1B3022]/30 disabled:opacity-50"
              />
              {error && (
                <p className="mb-2 text-sm text-red-600" role="alert">
                  {error}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  className="flex-1 rounded-md border border-[rgba(27,48,34,0.25)] bg-white py-2.5 text-sm font-semibold text-[#1B3022]"
                  onClick={onClose}
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-md bg-[#1B3022] py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                  disabled={locked}
                >
                  확인
                </button>
              </div>
            </form>
          </>
        )}

        {phase === "locked_quiz" && (
          <>
            <p className="mb-3 text-sm font-medium text-[#8b2e2e]" role="alert">
              {LOCKOUT_MESSAGE}
            </p>
            <p className="mb-2 text-xs leading-relaxed text-[#1B3022]/85">{RECOVERY_QUIZ_QUESTION}</p>
            <form onSubmit={(e) => void handleQuiz(e)}>
              <textarea
                ref={quizRef}
                value={quizAns}
                onChange={(e) => setQuizAns(e.target.value)}
                rows={3}
                className="mb-2 w-full rounded-md border border-[rgba(27,48,34,0.2)] bg-white px-3 py-2 text-sm text-[#1B3022] outline-none focus-visible:ring-2 focus-visible:ring-[#1B3022]/30"
                placeholder="정답을 붙여 입력"
              />
              {error && (
                <p className="mb-2 text-sm text-red-600" role="alert">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={quizLoading}
                className="w-full rounded-md bg-[#1B3022] py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {quizLoading ? "확인 중…" : "정답 제출"}
              </button>
            </form>
          </>
        )}

        {phase === "reset_pw" && (
          <>
            <p className="mb-3 text-sm text-[#1B3022]/80">
              숫자·영문·특수문자 포함 {ADMIN_PASSWORD_MIN_LENGTH}자 이상
            </p>
            <form onSubmit={handleResetPw}>
              <input
                ref={resetFirstRef}
                type="password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder="새 비밀번호"
                className="mb-2 w-full rounded-md border border-[rgba(27,48,34,0.2)] bg-white px-3 py-2.5 text-base text-[#1B3022] outline-none focus-visible:ring-2 focus-visible:ring-[#1B3022]/30"
              />
              <input
                type="password"
                value={newPw2}
                onChange={(e) => setNewPw2(e.target.value)}
                placeholder="새 비밀번호 확인"
                className="mb-2 w-full rounded-md border border-[rgba(27,48,34,0.2)] bg-white px-3 py-2.5 text-base text-[#1B3022] outline-none focus-visible:ring-2 focus-visible:ring-[#1B3022]/30"
              />
              {error && (
                <p className="mb-2 text-sm text-red-600" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="w-full rounded-md bg-[#1B3022] py-2.5 text-sm font-semibold text-white">
                새 비밀번호 저장 후 로그인
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
