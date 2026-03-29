import { useCallback, useEffect, useState } from "react";
import type { GallerySlide } from "../siteContent.types";
import { useLandingPreviewMode } from "../LandingPreviewContext";
import { useSiteContent } from "../SiteContentContext";

const SLIDE_MS = 5200;

function useSlideshow(length: number, paused: boolean): [number, (n: number) => void] {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    setIdx((i) => (length === 0 ? 0 : Math.min(i, length - 1)));
  }, [length]);
  useEffect(() => {
    if (length <= 1 || paused) return;
    const t = window.setInterval(() => {
      setIdx((i) => (i + 1) % length);
    }, SLIDE_MS);
    return () => window.clearInterval(t);
  }, [length, paused]);
  const go = useCallback(
    (n: number) => {
      if (length === 0) return;
      setIdx(((n % length) + length) % length);
    },
    [length],
  );
  return [idx, go];
}

function SlideshowColumn({
  slides,
  label,
}: {
  slides: readonly GallerySlide[];
  label: string;
}) {
  const previewMode = useLandingPreviewMode();
  const freezeSlideshow = previewMode !== "off";
  const valid = slides.filter((s) => s.url.trim());
  const [paused, setPaused] = useState(false);
  const [idx, go] = useSlideshow(valid.length, paused || freezeSlideshow);
  if (valid.length === 0) {
    return (
      <div
        className="gallery-slideshow-empty flex min-h-[220px] items-center justify-center rounded-xl border border-dashed border-[rgba(27,48,34,0.15)] bg-white/60 text-sm text-[#3c5243] @md:min-h-[320px]"
        aria-label={label}
      >
        등록된 이미지가 없습니다.
      </div>
    );
  }
  return (
    <div
      className="gallery-slideshow group relative overflow-hidden rounded-xl border border-[rgba(27,48,34,0.1)] bg-[#1b3022] shadow-[0_12px_40px_rgba(0,0,0,0.12)]"
      onMouseEnter={freezeSlideshow ? undefined : () => setPaused(true)}
      onMouseLeave={freezeSlideshow ? undefined : () => setPaused(false)}
      aria-roledescription="carousel"
      aria-label={label}
    >
      <div className="relative aspect-[4/3] w-full @md:aspect-[16/10]">
        {valid.map((s, i) => (
          <img
            key={`${s.url}-${i}`}
            src={s.url}
            alt={s.alt || `슬라이드 ${i + 1}`}
            width={1200}
            height={750}
            loading={i === idx ? "eager" : "lazy"}
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
              i === idx ? "opacity-100 z-[1]" : "opacity-0 z-0"
            }`}
          />
        ))}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-24 bg-gradient-to-t from-black/55 to-transparent" />
        <button
          type="button"
          aria-label="이전 이미지"
          className="gallery-nav-btn absolute left-2 top-1/2 z-[3] -translate-y-1/2 rounded-full bg-white/90 px-2 py-2 text-[#1B3022] opacity-0 shadow transition-opacity group-hover:opacity-100 @md:px-3"
          onClick={() => go(idx - 1)}
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="다음 이미지"
          className="gallery-nav-btn absolute right-2 top-1/2 z-[3] -translate-y-1/2 rounded-full bg-white/90 px-2 py-2 text-[#1B3022] opacity-0 shadow transition-opacity group-hover:opacity-100 @md:px-3"
          onClick={() => go(idx + 1)}
        >
          ›
        </button>
      </div>
      <div className="absolute bottom-3 left-0 right-0 z-[3] flex justify-center gap-1.5">
        {valid.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`${i + 1}번째 이미지로 이동`}
            aria-current={i === idx}
            className={`h-1.5 rounded-full transition-all ${
              i === idx ? "w-6 bg-white" : "w-1.5 bg-white/45 hover:bg-white/70"
            }`}
            onClick={() => go(i)}
          />
        ))}
      </div>
    </div>
  );
}

export default function GallerySection() {
  const { content } = useSiteContent();
  const g = content.gallerySection;
  if (g.visible === false) return null;
  return (
    <section id="gallery-slideshow" className="section-divider py-12 @md:py-20">
      <div className="mx-auto max-w-6xl px-4 @md:px-6">
        <div className="grid grid-cols-1 gap-6 @lg:grid-cols-2 @lg:gap-8">
          <SlideshowColumn slides={g.left.images} label="갤러리 왼쪽" />
          <SlideshowColumn slides={g.right.images} label="갤러리 오른쪽" />
        </div>
      </div>
    </section>
  );
}
