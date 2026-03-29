import { createContext, useContext, type ReactNode } from "react";

/** 관리자 미리보기 전용. 'off'이면 실제 사이트와 동일(뷰포트 기준 반응형). */
export type LandingPreviewMode = "off" | "pc" | "mobile";

const LandingPreviewContext = createContext<LandingPreviewMode>("off");

export function LandingPreviewProvider({
  mode,
  children,
}: {
  mode: LandingPreviewMode;
  children: ReactNode;
}) {
  return (
    <LandingPreviewContext.Provider value={mode}>
      {children}
    </LandingPreviewContext.Provider>
  );
}

export function useLandingPreviewMode(): LandingPreviewMode {
  return useContext(LandingPreviewContext);
}
