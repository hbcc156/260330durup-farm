/**
 * 정적 이미지는 `public/images/` 에만 두고, 브라우저에서는 `/images/파일명` 으로 접근합니다.
 * (Vite: public 하위가 루트 URL에 매핑됨)
 */
export const SITE_IMAGES_DIR = "/images" as const;

export function siteImageUrl(fileName: string): string {
  const name = fileName.trim().replace(/^\/+/, "");
  return `${SITE_IMAGES_DIR}/${name}`;
}
