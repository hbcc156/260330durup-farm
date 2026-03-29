import { useSiteContent } from "../SiteContentContext";

export default function ShippingSection() {
  const { content } = useSiteContent();
  const s = content.shippingSection;
  const hasImg = Boolean(s.imageUrl.trim());
  return (
    <section id="shipping" className="section-divider py-12 @md:py-20">
      <div className="mx-auto max-w-6xl px-4 @md:px-6">
        <h2 className="font-serif text-2xl font-bold text-center break-keep text-balance @md:text-3xl">
          {s.sectionTitle}
        </h2>
        <div className="mt-8 flex flex-col gap-8 @lg:flex-row @lg:items-stretch">
          <div className="flex-1 @lg:max-w-md">
            {hasImg ? (
              <div className="overflow-hidden rounded-xl border border-[rgba(27,48,34,0.1)] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.06)]">
                <img
                  src={s.imageUrl}
                  alt={s.imageAlt || "배송 차량"}
                  width={800}
                  height={520}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex min-h-[200px] items-center justify-center rounded-xl border border-dashed border-[rgba(27,48,34,0.15)] bg-white/70 text-sm text-[#3c5243]">
                관리자에서 배송 차량 이미지 URL을 등록해 주세요.
              </div>
            )}
          </div>
          <div className="flex-1 rounded-xl border border-[rgba(27,48,34,0.08)] bg-white p-6 shadow-[0_8px_28px_rgba(0,0,0,0.04)] @md:p-8">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#1B3022] @md:text-base">
              {s.body || "배송 안내 문구를 관리자 페이지에서 입력할 수 있습니다."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
