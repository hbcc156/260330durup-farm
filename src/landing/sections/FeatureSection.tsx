import { useSiteContent } from "../SiteContentContext";

export default function FeatureSection() {
  const { content } = useSiteContent();
  const cards = content.valueSection.cards.filter((c) => c.title.trim());
  return (
    <section id="feature" className="section-divider py-12 @md:py-20">
      <div className="mx-auto max-w-6xl px-4 @md:px-6">
        <h2 className="font-serif text-2xl font-bold break-keep text-balance @md:text-3xl">
          {content.valueSection.sectionTitle}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-5 @md:mt-8 @md:grid-cols-3 @md:gap-6">
          {cards.map((feature) => (
            <article
              key={feature.title}
              className="ui-hover rounded-md border border-[rgba(27,48,34,0.1)] bg-white p-5 @md:p-7"
              style={{ boxShadow: "0 10px 30px rgba(0,0,0,0.05)" }}
            >
              <h3 className="font-serif text-xl font-bold">{feature.title}</h3>
              <p className="mt-3 text-sm text-[#3c5243]">{feature.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
