import {
  PHOTO_GRID_COLS,
  PHOTO_GRID_ROWS,
  normalizeCells,
  normalizeRowVisible,
} from "../photoGrid.normalize";
import { useSiteContent } from "../SiteContentContext";

export default function HeroPhotoGridSection() {
  const { content } = useSiteContent();
  const pg = content.photoGridSection;
  const galleryHeading = (content.gallerySection.sectionTitle ?? "").trim();
  const rowVisible = normalizeRowVisible(pg.rowVisible);
  const cells = normalizeCells(pg.cells);
  const title = (pg.sectionTitle ?? "").trim();

  const anyVisible = rowVisible.some(Boolean);
  if (!anyVisible) return null;

  const headingBlock = Boolean(galleryHeading || title);

  return (
    <section
      id="gallery"
      className="section-divider bg-[#F9F8F3] py-10 @md:py-14"
      aria-label={galleryHeading || title || "포토 그리드"}
    >
      <div className="mx-auto max-w-6xl px-4 @md:px-6">
        {galleryHeading ? (
          <h2 className="font-serif text-2xl font-bold text-center break-keep text-balance text-[#1B3022] @md:text-3xl">
            {galleryHeading}
          </h2>
        ) : null}
        {title ? (
          <h2
            className={`font-serif text-xl font-bold text-[#1B3022] @md:text-2xl ${galleryHeading ? "mt-4" : ""}`}
          >
            {title}
          </h2>
        ) : null}
        <div
          className={
            headingBlock ? "mt-6 flex flex-col gap-8 @md:gap-10" : "flex flex-col gap-8 @md:gap-10"
          }
        >
          {Array.from({ length: PHOTO_GRID_ROWS }, (_, row) => {
            if (!rowVisible[row]) return null;
            return (
              <div
                key={row}
                className="photo-grid-row"
              >
                {Array.from({ length: PHOTO_GRID_COLS }, (_, col) => {
                  const idx = row * PHOTO_GRID_COLS + col;
                  const cell = cells[idx];
                  const url = cell.imageUrl;
                  return (
                    <figure key={idx} className="m-0 min-w-0">
                      <div className="overflow-hidden rounded-md border border-[rgba(27,48,34,0.12)] bg-[#ebe8df]">
                        {url ? (
                          <img
                            src={url}
                            alt={cell.caption || `갤러리 이미지 ${idx + 1}`}
                            width={800}
                            height={600}
                            loading="lazy"
                            decoding="async"
                            className="aspect-[4/3] h-auto w-full object-cover"
                          />
                        ) : (
                          <div className="flex aspect-[4/3] w-full items-center justify-center px-4 text-center text-sm text-[#3c5243]/70">
                            이미지를 준비 중입니다
                          </div>
                        )}
                      </div>
                      {cell.caption ? (
                        <figcaption className="mt-2 text-center text-xs leading-relaxed text-[#3c5243] @md:text-sm">
                          {cell.caption}
                        </figcaption>
                      ) : null}
                    </figure>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
