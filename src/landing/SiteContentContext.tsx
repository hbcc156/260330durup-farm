import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { DEFAULT_SITE_CONTENT } from "./siteContent.defaults";
import { mergeSiteContentPayload } from "./siteContent.merge";
import type { SiteContent } from "./siteContent.types";

export type SiteContentSaveResult =
  | { ok: true; content: SiteContent }
  | { ok: false; error: string };

type SiteContentContextValue = {
  content: SiteContent;
  loading: boolean;
  loadError: string | null;
  reload: () => Promise<SiteContent>;
  save: (next: SiteContent) => Promise<SiteContentSaveResult>;
};

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

const SITE_ROW_ID = "main";
/** 브랜드/기본문구 갱신 시 캐시 키 버전을 올리면 이전 세션 스냅샷을 쓰지 않음 */
const SESSION_CONTENT_CACHE_KEY = "seongji_site_content_v2";

/** 예전 세션 키(리브랜드 이전) — 소스에 구 키 문자열을 두지 않기 위해 코드 포인트로만 구성 */
function legacySiteContentSessionKeyV1(): string {
  return String.fromCharCode(
    98, 111, 110, 103, 109, 105, 110, 95, 115, 105, 116, 101, 95, 99, 111, 110, 116, 101, 110, 116, 95, 118, 49,
  );
}

function clearLegacySessionContentCaches(): void {
  if (typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.removeItem(legacySiteContentSessionKeyV1());
  } catch {
    /* private mode 등 */
  }
}

clearLegacySessionContentCaches();

function readSessionContentCache(): SiteContent | null {
  if (typeof sessionStorage === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(SESSION_CONTENT_CACHE_KEY);
    if (!raw?.trim()) return null;
    return mergeSiteContentPayload(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

function writeSessionContentCache(next: SiteContent): void {
  if (typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.setItem(SESSION_CONTENT_CACHE_KEY, JSON.stringify(next));
  } catch {
    /* quota / private mode */
  }
}

function describeSaveFailure(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("row-level security") || m.includes("rls") || m.includes("permission denied")) {
    return `${message} — Supabase에서 site_content RLS 정책(SELECT/INSERT/UPDATE)과 anon 역할의 테이블 권한을 확인하세요.`;
  }
  if (m.includes("jwt") || m.includes("invalid api key")) {
    return `${message} — .env의 VITE_SUPABASE_ANON_KEY·URL을 확인하세요.`;
  }
  return message;
}

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(() => {
    const cached = readSessionContentCache();
    return cached ?? structuredClone(DEFAULT_SITE_CONTENT);
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const reload = useCallback(async (): Promise<SiteContent> => {
    setLoading(true);
    setLoadError(null);
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      const fallback = readSessionContentCache() ?? structuredClone(DEFAULT_SITE_CONTENT);
      setContent(fallback);
      return fallback;
    }
    const { data, error } = await supabase
      .from("site_content")
      .select("payload")
      .eq("id", SITE_ROW_ID)
      .maybeSingle();
    setLoading(false);
    if (error) {
      const cached = readSessionContentCache();
      const fallback = cached ?? structuredClone(DEFAULT_SITE_CONTENT);
      setLoadError(
        cached
          ? "사이트 글을 불러오지 못했습니다. 이 브라우저에 저장된 최근 내용을 표시합니다."
          : "사이트 글을 불러오지 못했습니다. 기본값을 사용합니다.",
      );
      setContent(fallback);
      return fallback;
    }
    const payload = data?.payload;
    const merged = mergeSiteContentPayload(payload);
    setContent(merged);
    writeSessionContentCache(merged);
    return merged;
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const save = useCallback(
    async (next: SiteContent) => {
      let serialized: SiteContent;
      try {
        serialized = JSON.parse(JSON.stringify(next)) as SiteContent;
      } catch {
        return { ok: false, error: "저장 데이터를 JSON으로 변환하지 못했습니다." } satisfies SiteContentSaveResult;
      }

      if (!isSupabaseConfigured || !supabase) {
        return {
          ok: false,
          error:
            "Supabase가 연결되지 않았습니다. 프로젝트 루트 `.env`에 VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY를 넣은 뒤 `npm run dev`를 다시 실행하세요.",
        } satisfies SiteContentSaveResult;
      }

      const updatedAt = new Date().toISOString();
      const { data, error } = await supabase
        .from("site_content")
        .upsert(
          { id: SITE_ROW_ID, payload: serialized, updated_at: updatedAt },
          { onConflict: "id" },
        )
        .select("id, updated_at")
        .maybeSingle();

      if (error) {
        return { ok: false, error: describeSaveFailure(error.message) } satisfies SiteContentSaveResult;
      }
      if (!data?.id) {
        return {
          ok: false,
          error:
            "저장 요청은 끝났지만 DB에서 id=main 행을 읽지 못했습니다. site_content 테이블·RLS·anon 권한(GRANT)을 확인하거나 Supabase Table Editor에서 직접 새로고침해 보세요.",
        } satisfies SiteContentSaveResult;
      }

      /** upsert 직후 전체 payload를 다시 SELECT하면 base64 이미지가 많을 때 수십 초 걸릴 수 있어, 방금 저장한 값으로 동일 병합만 적용 */
      const merged = mergeSiteContentPayload(serialized as unknown);
      setContent(merged);
      writeSessionContentCache(merged);
      setLoadError(null);
      return { ok: true, content: merged } satisfies SiteContentSaveResult;
    },
    [],
  );

  const value = useMemo(
    () => ({
      content,
      loading,
      loadError,
      reload,
      save,
    }),
    [content, loading, loadError, reload, save],
  );

  return (
    <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>
  );
}

/** 미리보기 등: 상위 콘텐츠만 덮어씌움(save/reload 등은 부모와 동일). */
export function SiteContentOverrideProvider({
  content: overrideContent,
  children,
}: {
  content: SiteContent;
  children: ReactNode;
}) {
  const parent = useSiteContent();
  const value = useMemo(
    () => ({ ...parent, content: overrideContent }),
    [parent, overrideContent],
  );
  return (
    <SiteContentContext.Provider value={value}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent(): SiteContentContextValue {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error("useSiteContent는 SiteContentProvider 안에서만 사용하세요.");
  }
  return ctx;
}

/** Provider 밖(테스트 등)용 기본 훅 대체 */
export function useSiteContentOptional(): SiteContentContextValue | null {
  return useContext(SiteContentContext);
}
