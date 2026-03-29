import { useCallback, useEffect, useRef, useState, type HTMLAttributes } from "react";
import AdminSiteContentPanel from "./AdminSiteContentPanel";
import AdminEntryModal from "../landing/AdminEntryModal";
import { LandingPreviewProvider } from "../landing/LandingPreviewContext";
import PremiumLandingPage from "../landing/PremiumLandingPage";
import {
  SiteContentOverrideProvider,
  useSiteContent,
} from "../landing/SiteContentContext";
import type { SiteContent } from "../landing/siteContent.types";
import {
  ADMIN_GATE_SESSION_KEY,
  ADMIN_PASSWORD_MIN_LENGTH,
  clearFailuresOnSuccessfulLogin,
  getStoredPassword,
  MAX_PASSWORD_FAILURES,
  setStoredPassword,
  validateStrongPassword,
} from "../lib/adminSecurity";
import { isSupabaseConfigured } from "../lib/supabase";

const inputStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  padding: "0.6rem 0.875rem",
  border: "1px solid rgba(27,48,34,0.2)",
  borderRadius: "6px",
  fontSize: "0.9rem",
  boxSizing: "border-box",
  marginTop: "0.3rem",
};

const btnBase: React.CSSProperties = {
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "0.875rem",
  fontWeight: 600,
  padding: "0.4rem 1rem",
};

type AdminView = "글이미지" | "미리보기" | "계정";

const fontSansAdmin =
  '"Pretendard", system-ui, -apple-system, "Segoe UI", sans-serif';

const inSiteFlow = (v: AdminView): boolean => v === "글이미지" || v === "미리보기";

const navBtn = (active: boolean): React.CSSProperties => ({
  ...btnBase,
  flex: "0 0 auto",
  minHeight: 38,
  whiteSpace: "nowrap",
  fontWeight: 700,
  background: active ? "rgba(255,255,255,0.42)" : "rgba(255,255,255,0.14)",
  color: "#fff",
  boxShadow: active ? "inset 0 0 0 2px rgba(255,255,255,0.9)" : "none",
});

export default function AdminPage() {
  const { content, loading: siteContentLoading } = useSiteContent();
  const [siteDraft, setSiteDraft] = useState<SiteContent | null>(null);
  const wasSiteTab = useRef(false);
  const [previewDevice, setPreviewDevice] = useState<"pc" | "mobile">("pc");

  const [authed, setAuthed] = useState(false);

  const [pwCurrent, setPwCurrent] = useState("");
  const [pwNew, setPwNew] = useState("");
  const [pwConfirm, setPwConfirm] = useState("");
  const [pwChangeError, setPwChangeError] = useState("");
  const [pwChangeSuccess, setPwChangeSuccess] = useState(false);

  const [adminView, setAdminView] = useState<AdminView>("글이미지");

  const setSiteDraftPatched = useCallback(
    (action: React.SetStateAction<SiteContent>) => {
      setSiteDraft((prev) => {
        const base = prev ?? structuredClone(content);
        return typeof action === "function"
          ? (action as (b: SiteContent) => SiteContent)(base)
          : action;
      });
    },
    [content],
  );

  const siteFlowActive = inSiteFlow(adminView);

  useEffect(() => {
    if (!authed) {
      wasSiteTab.current = false;
      return;
    }
    if (siteFlowActive && !wasSiteTab.current) {
      setSiteDraft(structuredClone(content));
    }
    wasSiteTab.current = siteFlowActive;
  }, [authed, siteFlowActive, content]);

  const prevSiteContentLoading = useRef(siteContentLoading);
  useEffect(() => {
    if (!authed || !siteFlowActive) {
      prevSiteContentLoading.current = siteContentLoading;
      return;
    }
    if (prevSiteContentLoading.current && !siteContentLoading) {
      setSiteDraft(structuredClone(content));
    }
    prevSiteContentLoading.current = siteContentLoading;
  }, [authed, siteFlowActive, siteContentLoading, content]);

  const pwTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPwTimer = () => {
    if (pwTimerRef.current !== null) {
      clearTimeout(pwTimerRef.current);
      pwTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearPwTimer();
  }, []);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(ADMIN_GATE_SESSION_KEY) === "1") {
        sessionStorage.removeItem(ADMIN_GATE_SESSION_KEY);
        clearFailuresOnSuccessfulLogin();
        setAuthed(true);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const handleLogout = () => {
    clearPwTimer();
    wasSiteTab.current = false;
    setSiteDraft(null);
    setAdminView("글이미지");
    setAuthed(false);
    setPwCurrent("");
    setPwNew("");
    setPwConfirm("");
    setPwChangeError("");
    setPwChangeSuccess(false);
  };

  const handlePwChange = (e: React.FormEvent) => {
    e.preventDefault();
    setPwChangeError("");
    setPwChangeSuccess(false);
    if (pwCurrent !== getStoredPassword()) {
      setPwChangeError("현재 비밀번호가 올바르지 않습니다.");
      return;
    }
    const trimmedNew = pwNew.trim();
    const trimmedConfirm = pwConfirm.trim();
    const v = validateStrongPassword(trimmedNew);
    if (!v.ok) {
      setPwChangeError(v.message);
      return;
    }
    if (trimmedNew !== trimmedConfirm) {
      setPwChangeError("새 비밀번호가 일치하지 않습니다.");
      return;
    }
    const saved = setStoredPassword(trimmedNew);
    if (!saved) {
      setPwChangeError("저장에 실패했습니다. 브라우저 설정을 확인해주세요.");
      return;
    }
    setPwChangeSuccess(true);
    setPwCurrent("");
    setPwNew("");
    setPwConfirm("");
    clearPwTimer();
    pwTimerRef.current = setTimeout(() => {
      setPwChangeSuccess(false);
      setAdminView("글이미지");
      pwTimerRef.current = null;
    }, 2000);
  };

  const previewContent: SiteContent =
    adminView === "미리보기" ? (siteDraft ?? content) : content;

  const goHome = () => {
    window.location.assign("/");
  };

  const openPreview = () => {
    clearPwTimer();
    setAdminView("미리보기");
  };

  const openPassword = () => {
    clearPwTimer();
    setPwChangeError("");
    setPwChangeSuccess(false);
    setAdminView("계정");
  };

  const goLocationSection = () => {
    clearPwTimer();
    setAdminView("글이미지");
    window.setTimeout(() => {
      document.getElementById("admin-sec-location")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  };

  if (!authed) {
    return <AdminEntryModal open onClose={() => window.location.assign("/")} />;
  }

  return (
    <div style={{ minHeight: "100vh", background: "#F9F8F3" }}>
      <header
        style={{
          background: "#1B3022",
          color: "#fff",
          padding: "0.75rem 1.25rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <span
          style={{
            fontFamily: fontSansAdmin,
            fontWeight: 700,
            fontSize: "1.05rem",
            flex: "0 1 auto",
            minWidth: 0,
            maxWidth: "14rem",
            lineHeight: 1.3,
          }}
        >
          관리자페이지
        </span>
        <nav
          aria-label="관리자페이지 주 메뉴"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: "0.45rem",
            flex: "0 1 auto",
            minWidth: 0,
            marginLeft: "auto",
            overflowX: "auto",
            paddingBottom: 2,
            scrollbarWidth: "thin",
          }}
        >
          <button type="button" onClick={() => void goHome()} style={navBtn(false)}>
            🏠 홈
          </button>
          <button
            type="button"
            onClick={() => {
              clearPwTimer();
              setAdminView("글이미지");
            }}
            style={navBtn(adminView === "글이미지")}
          >
            📝 글.이미지 수정
          </button>
          <button type="button" onClick={() => void openPreview()} style={navBtn(adminView === "미리보기")}>
            👁️ 수정 후 미리보기
          </button>
          <button type="button" onClick={() => void goLocationSection()} style={navBtn(false)}>
            📍 오시는길
          </button>
          <button type="button" onClick={() => void openPassword()} style={navBtn(adminView === "계정")}>
            🔐 계정·비밀번호
          </button>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              ...btnBase,
              flex: "0 0 auto",
              minHeight: 38,
              whiteSpace: "nowrap",
              marginLeft: "0.25rem",
              paddingLeft: "0.65rem",
              borderLeft: "1px solid rgba(255,255,255,0.22)",
              borderRadius: "6px",
              background: "transparent",
              color: "rgba(255,255,255,0.65)",
              fontWeight: 600,
            }}
          >
            🚪 로그아웃
          </button>
        </nav>
      </header>

      {adminView === "계정" ? (
        <div style={{ background: "#fff", borderBottom: "1px solid rgba(27,48,34,0.1)" }}>
          <div
            style={{
              maxWidth: "520px",
              margin: "0 auto",
              padding: "1.5rem 1.5rem 0",
              fontSize: "0.85rem",
              lineHeight: 1.6,
              color: "#2a3d32",
            }}
          >
            <p style={{ fontWeight: 700, color: "#1B3022", marginBottom: "0.5rem" }}>비밀번호 정책</p>
            <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
              <li>
                숫자·영문·특수문자 포함 <strong>{ADMIN_PASSWORD_MIN_LENGTH}자 이상</strong>
              </li>
              <li>
                비밀번호 <strong>{MAX_PASSWORD_FAILURES}회</strong> 실패 시 <strong>2시간</strong> 잠금
              </li>
              <li>잠금 후 재설정은 헤더 전화(Ctrl+3초) 모달에서 복구 퀴즈로 진행합니다.</li>
            </ul>
          </div>
          <form
            onSubmit={handlePwChange}
            style={{ maxWidth: "520px", margin: "0 auto", padding: "1rem 1.5rem 1.5rem" }}
          >
            <p style={{ fontWeight: 700, color: "#1B3022", marginBottom: "1rem" }}>비밀번호 변경</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <div>
                <label htmlFor="pw-current" style={{ fontSize: "0.8rem", color: "#3c5243" }}>
                  현재 비밀번호
                </label>
                <input
                  id="pw-current"
                  type="password"
                  value={pwCurrent}
                  onChange={(e) => setPwCurrent(e.target.value)}
                  placeholder="현재 비밀번호"
                  style={inputStyle}
                  autoFocus
                />
              </div>
              <div>
                <label htmlFor="pw-new" style={{ fontSize: "0.8rem", color: "#3c5243" }}>
                  새 비밀번호 (숫자·영문·특수문자, {ADMIN_PASSWORD_MIN_LENGTH}자 이상)
                </label>
                <input
                  id="pw-new"
                  type="password"
                  value={pwNew}
                  onChange={(e) => setPwNew(e.target.value)}
                  placeholder="새 비밀번호"
                  style={inputStyle}
                />
              </div>
              <div>
                <label htmlFor="pw-confirm" style={{ fontSize: "0.8rem", color: "#3c5243" }}>
                  새 비밀번호 확인
                </label>
                <input
                  id="pw-confirm"
                  type="password"
                  value={pwConfirm}
                  onChange={(e) => setPwConfirm(e.target.value)}
                  placeholder="새 비밀번호 재입력"
                  style={inputStyle}
                />
              </div>
            </div>
            {pwChangeError && (
              <p role="alert" style={{ color: "#e74c3c", fontSize: "0.85rem", marginTop: "0.75rem" }}>
                {pwChangeError}
              </p>
            )}
            {pwChangeSuccess && (
              <p role="status" style={{ color: "#27ae60", fontSize: "0.85rem", marginTop: "0.75rem", fontWeight: 600 }}>
                ✓ 비밀번호가 변경되었습니다.
              </p>
            )}
            <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
              <button type="submit" style={{ ...btnBase, background: "#1B3022", color: "#fff", padding: "0.6rem 1.25rem" }}>
                변경 저장
              </button>
              <button
                type="button"
                onClick={() => {
                  clearPwTimer();
                  setAdminView("글이미지");
                }}
                style={{ ...btnBase, background: "#e7e4da", color: "#3c5243", padding: "0.6rem 1.25rem" }}
              >
                취소
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <main
        style={{
          maxWidth: adminView === "미리보기" ? "1400px" : "1200px",
          margin: "0 auto",
          padding: "2rem 1.5rem",
        }}
      >
        <section
          aria-label="관리자 안내 요약"
          style={{
            marginBottom: "1.25rem",
            padding: "0.85rem 1rem",
            borderRadius: "8px",
            background: "#eef4ef",
            border: "1px solid rgba(27,48,34,0.12)",
            fontSize: "0.88rem",
            lineHeight: 1.55,
            color: "#2a3d32",
          }}
        >
          <strong>관리자 안내:</strong> 비밀번호는 숫자·영문·특수문자 포함{" "}
          <strong>{ADMIN_PASSWORD_MIN_LENGTH}자 이상</strong>입니다. <strong>{MAX_PASSWORD_FAILURES}회</strong>{" "}
          실패 시 <strong>2시간</strong> 잠금 후, 홈 헤더 전화번호를 <strong>Ctrl+3초</strong> 길게 눌러 복구
          퀴즈를 진행할 수 있습니다. 자세한 내용은 「계정·비밀번호」를 참고하세요.
        </section>
        {!isSupabaseConfigured ? (
          <div
            role="status"
            style={{
              marginBottom: "1.25rem",
              padding: "0.85rem 1rem",
              borderRadius: "8px",
              background: "#fff8e6",
              border: "1px solid rgba(230, 126, 34, 0.35)",
              color: "#5c4a2a",
              fontSize: "0.88rem",
              lineHeight: 1.5,
            }}
          >
            <strong>로컬 미리보기 모드:</strong> `.env`에 Supabase URL/키가 없어 화면만 뜹니다. 관리자에서
            「수정 후 저장」은 DB가 없으면 실패합니다. 배포·저장을 쓰려면 `VITE_SUPABASE_URL`,
            `VITE_SUPABASE_ANON_KEY`를 넣고 개발 서버를 다시 켜 주세요.
          </div>
        ) : null}
        {adminView === "글이미지" ? (
          <AdminSiteContentPanel
            isActive
            draft={siteDraft ?? content}
            setDraft={setSiteDraftPatched}
          />
        ) : null}

        {adminView === "미리보기" ? (
          <>
            <h2
              style={{
                fontFamily: fontSansAdmin,
                fontSize: "1.5rem",
                fontWeight: 700,
                color: "#1B3022",
                marginBottom: "0.5rem",
              }}
            >
              수정 후 미리보기
            </h2>
            <p style={{ color: "#3c5243", fontSize: "0.9rem", marginBottom: "1.25rem" }}>
              「글·이미지 수정」에서 편집한 초안이 반영됩니다. 저장 후 F5로 고객 페이지에서도 확인하세요.
            </p>
            <section
              style={{
                background: "#e8e4d9",
                padding: "0.75rem 1.25rem 1.25rem",
                borderRadius: "10px",
                border: "1px solid rgba(27,48,34,0.1)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "0.5rem" }}>
                <span style={{ fontWeight: 700, color: "#1B3022", fontSize: "0.9rem" }}>메인 페이지</span>
                <div style={{ display: "flex", gap: "0.35rem" }}>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("pc")}
                    style={{
                      ...btnBase,
                      background: previewDevice === "pc" ? "#1B3022" : "rgba(27,48,34,0.12)",
                      color: previewDevice === "pc" ? "#fff" : "#1B3022",
                    }}
                  >
                    PC
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("mobile")}
                    style={{
                      ...btnBase,
                      background: previewDevice === "mobile" ? "#1B3022" : "rgba(27,48,34,0.12)",
                      color: previewDevice === "mobile" ? "#fff" : "#1B3022",
                    }}
                  >
                    모바일
                  </button>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  overflowX: "auto",
                  paddingBottom: "0.5rem",
                }}
              >
                <div
                  style={{
                    width: previewDevice === "mobile" ? 390 : 1200,
                    maxWidth: "100%",
                    borderRadius: 10,
                    border: "1px solid rgba(27,48,34,0.2)",
                    overflow: "auto",
                    maxHeight: "min(72vh, 920px)",
                    background: "#F9F8F3",
                    transform: "translateZ(0)",
                    isolation: "isolate",
                  }}
                >
                  <LandingPreviewProvider mode={previewDevice === "mobile" ? "mobile" : "pc"}>
                    <SiteContentOverrideProvider content={previewContent}>
                      {/* inert: 클릭·포커스·링크·전화 등 모든 상호작용 차단 (스크롤은 바깥 overflow 컨테이너에서 처리) */}
                      <div
                        {...({ inert: "" } as HTMLAttributes<HTMLDivElement>)}
                        className="cursor-default select-none"
                      >
                        <PremiumLandingPage />
                      </div>
                    </SiteContentOverrideProvider>
                  </LandingPreviewProvider>
                </div>
              </div>
            </section>
          </>
        ) : null}

        {adminView === "계정" ? (
          <p style={{ color: "#3c5243", fontSize: "0.95rem", padding: "2rem 0", textAlign: "center" }}>
            위쪽에서 비밀번호를 변경하거나 다른 메뉴를 선택하세요.
          </p>
        ) : null}
      </main>
    </div>
  );
}
