/** Windows에서 @tailwindcss/vite 플러그인만 쓸 때 빌드가 끊기는 경우를 피하기 위해 PostCSS 경로 사용 */
export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
