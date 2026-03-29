import { DEFAULT_SITE_CONTENT } from "../siteContent.defaults";
import type { SiteContent } from "../siteContent.types";
import { useSiteContent } from "../SiteContentContext";

type HeroTypoKey = keyof Pick<
  SiteContent["hero"],
  | "headlineFontFamily"
  | "headlineFontSize"
  | "headlineColor"
  | "subheadlineFontFamily"
  | "subheadlineFontSize"
  | "subheadlineColor"
>;

function pickHeroTypo(hero: SiteContent["hero"], key: HeroTypoKey): string {
  const raw = String(hero[key] ?? "").trim();
  const fallback = String(DEFAULT_SITE_CONTENT.hero[key] ?? "").trim();
  return raw || fallback;
}

export default function HeroSection() {
  const { content } = useSiteContent();
  const h = content.hero;
  const headlineStyle = {
    fontFamily: pickHeroTypo(h, "headlineFontFamily"),
    fontSize: pickHeroTypo(h, "headlineFontSize"),
    color: pickHeroTypo(h, "headlineColor"),
  };
  const subStyle = {
    fontFamily: pickHeroTypo(h, "subheadlineFontFamily"),
    fontSize: pickHeroTypo(h, "subheadlineFontSize"),
    color: pickHeroTypo(h, "subheadlineColor"),
  };
  return (
    <section
      id="hero"
      className="relative flex min-h-screen items-center justify-center overflow-hidden section-divider"
    >
      <img
        src={h.backgroundImageUrl}
        alt={h.backgroundImageAlt}
        width={1800}
        height={1200}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="hero-overlay absolute inset-0" />
      <div className="relative mx-auto max-w-4xl px-4 py-16 text-center @md:px-6 @md:py-28">
        <h1
          className="font-bold leading-snug break-keep text-balance"
          style={headlineStyle}
        >
          {h.headline}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl leading-relaxed @md:mt-6" style={subStyle}>
          {h.subheadline}
        </p>
      </div>
    </section>
  );
}
