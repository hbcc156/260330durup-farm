import { normalizeCookingRowVisible } from "../cookingMethods.normalize";
import { useSiteContent } from "../SiteContentContext";

const ROWS = 6;
const PRETENDARD =
  '"Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif';

export default function CookingMethodsSection() {
  const { content } = useSiteContent();
  const c = content.cookingMethodsSection;
  const rowVisible = normalizeCookingRowVisible(c.rowVisible);
  if (!rowVisible.some(Boolean)) return null;

  const title = (c.sectionTitle ?? "").trim();
  const rows = Array.from({ length: ROWS }, (_, i) => ({
    imageUrl: (c.rows[i]?.imageUrl ?? "").trim(),
    bodyText: c.rows[i]?.bodyText ?? "",
  }));

  return (
    <section
      id="DeliciousRecipesGuide"
      className="section-divider bg-[#F9F8F3] py-10 @md:py-14"
      aria-label={title || "맛있는 조리 방법"}
    >
      <div className="mx-auto max-w-6xl px-4 @md:px-6">
        {title ? (
          <h2 className="font-serif text-2xl font-bold text-center break-keep text-balance text-[#1B3022] @md:text-3xl">
            {title}
          </h2>
        ) : null}
        <div
          className={
            title ? "mt-8 flex flex-col gap-8 @md:gap-10" : "flex flex-col gap-8 @md:gap-10"
          }
        >
          {rows.map((row, i) => {
            if (!rowVisible[i]) return null;
            return (
              <div
                key={i}
                className="grid grid-cols-1 gap-4 @md:grid-cols-2 @md:gap-8 @md:items-stretch"
              >
                <div className="min-w-0 overflow-hidden rounded-lg border border-[rgba(27,48,34,0.12)] bg-[#ebe8df]">
                  {row.imageUrl ? (
                    <img
                      src={row.imageUrl}
                      alt=""
                      width={800}
                      height={600}
                      loading="lazy"
                      decoding="async"
                      className="h-auto w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[4/3] w-full items-center justify-center px-4 text-center text-sm text-[#3c5243]/70">
                      이미지를 준비 중입니다
                    </div>
                  )}
                </div>
                <div
                  className="min-w-0 rounded-xl border border-[rgba(27,48,34,0.1)] bg-white p-4 shadow-sm @md:p-5"
                  style={{ fontFamily: PRETENDARD }}
                >
                  <p className="m-0 whitespace-pre-wrap text-sm font-normal leading-relaxed text-[#1B3022] @md:text-base">
                    {row.bodyText}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
