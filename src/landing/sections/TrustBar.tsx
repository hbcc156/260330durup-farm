import { useSiteContent } from "../SiteContentContext";

export default function TrustBar() {
  const { content } = useSiteContent();
  const t = content.trustBar.tickerText.trim();
  if (!t) return null;
  return (
    <section className="section-divider bg-[#F9F8F3] pt-0 pb-3 @md:pb-4">
      <div className="ticker-wrap mx-auto max-w-6xl px-1 @md:px-0">
        <div className="ticker-track text-sm font-semibold leading-relaxed tracking-tight text-[#1B3022]">
          <span>{t}</span>
          <span>{t}</span>
        </div>
      </div>
    </section>
  );
}
