import { useSiteContent } from "../SiteContentContext";

export default function LocationSection() {
  const { content } = useSiteContent();
  const L = content.locationSection;

  return (
    <section id="location" className="section-divider py-12 @md:py-20">
      <div className="mx-auto max-w-6xl px-4 @md:px-6">
        <h2 className="font-serif text-center text-2xl font-bold text-[#1B3022] @md:text-3xl">
          {L.sectionTitle}
        </h2>
        <div className="map-container mt-8">
          <div className="map-item">
            {L.detailMapUrl.trim() ? (
              <img
                src={L.detailMapUrl.trim()}
                alt={L.detailMapAlt || "상세지도"}
                className="map-item-img"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="map-item-placeholder">상세지도 이미지 URL을 관리자에서 등록해 주세요.</div>
            )}
            <p className="map-item-caption">{L.detailCaption}</p>
          </div>
          <div className="map-item">
            {L.aerialMapUrl.trim() ? (
              <img
                src={L.aerialMapUrl.trim()}
                alt={L.aerialMapAlt || "항공지도"}
                className="map-item-img"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="map-item-placeholder">항공지도 이미지 URL을 관리자에서 등록해 주세요.</div>
            )}
            <p className="map-item-caption">{L.aerialCaption}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
