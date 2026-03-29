정적 이미지(웹에서 /images/… 로 제공)는 이 폴더(public/images)에만 두세요.

바탕화면 「성지두릅농장」폴더에서 사이트 기본에 맞는 파일을 한 번에 복사하려면 프로젝트 루트에서:
  npm run sync-images

수동 배치 시: 히어로·갤러리·배송·지도 파일명은 src/landing/siteContent.defaults.ts 와 동일해야 합니다.
오시는 길 URL 예: /images/지도.webp, /images/항공지도.webp

외부 URL(https://…)나 관리자 업로드(data:…)는 이 폴더 없이도 동작합니다.
