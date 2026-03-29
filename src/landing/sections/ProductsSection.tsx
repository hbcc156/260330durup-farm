import type { ProductItem } from "../landing.types";
import { formatKrw } from "../landing.data";
import { useSiteContent } from "../SiteContentContext";
import type { SiteContent } from "../siteContent.types";

function ProductShelfCard({
  item,
  ps,
}: {
  item: ProductItem;
  ps: SiteContent["productsSection"];
}) {
  return (
    <article className="flex w-[350px] max-w-full flex-col items-stretch text-center">
      <div className="relative mx-auto box-border h-[350px] w-[350px] max-w-full shrink-0">
        {item.isUrgent ? (
          <span className="absolute right-2 top-2 z-[1] rounded-sm bg-[#E67E22] px-2 py-0.5 text-xs font-bold text-white">
            {ps.urgentBadgeText}
          </span>
        ) : null}
        <div className="product-luxury-frame box-border h-full w-full">
          <div className="product-luxury-frame-inner h-full w-full overflow-hidden">
            {item.imageUrl?.trim() ? (
              <img
                src={item.imageUrl.trim()}
                alt={item.name}
                width={350}
                height={350}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-white/50 px-2 text-xs leading-snug text-[#3c5243]">
                이미지 등록
              </div>
            )}
          </div>
        </div>
      </div>
      <h3 className="mt-0.5 font-serif text-base font-bold leading-snug text-[#1B3022] @md:text-lg">
        {item.name}
      </h3>
      <p className="mt-0 line-clamp-2 text-xs text-[#3c5243] @md:text-sm">{item.summary}</p>
      <p className="mt-0 text-base font-bold text-[#1B3022] @md:text-lg">
        {formatKrw(item.priceKrw)}
        <span className="ml-1 text-xs font-normal text-[#3c5243] @md:text-sm">/ {item.unitLabel}</span>
      </p>
    </article>
  );
}

export default function ProductsSection() {
  const { content } = useSiteContent();
  const ps = content.productsSection;
  const items = ps.products.filter((p) => p.name.trim());

  return (
    <section id="products" className="section-divider py-12 @md:py-20">
      <div className="mx-auto max-w-6xl px-4 @md:px-6">
        <h2 className="font-serif text-2xl font-bold break-keep text-balance @md:text-3xl">
          {ps.sectionTitle}
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#3c5243] @md:text-sm">
          {ps.sectionSubtitle}
        </p>
        {items.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 justify-items-center gap-x-6 gap-y-19 @md:grid-cols-2 @xl:grid-cols-3">
            {items.map((item) => (
              <ProductShelfCard key={item.id} item={item} ps={ps} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
