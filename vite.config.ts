import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  /** Tailwind는 postcss.config.mjs 의 @tailwindcss/postcss 로 처리 (Vite 플러그인 대신) */
  plugins: [react()],
  build: {
    /** 일부 Windows 환경에서 번들 후반 단계가 불안정할 때 완화 */
    reportCompressedSize: false,
    rollupOptions: {
      maxParallelFileOps: 1,
    },
  },
  /** 로컬에서 주소 헷갈림 방지: 서버 켜면 브라우저 자동 오픈, LAN 주소도 출력 */
  server: {
    port: 5173,
    strictPort: false,
    open: "/",
    host: true,
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
