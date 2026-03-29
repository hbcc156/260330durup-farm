import { useSiteContent } from "./SiteContentContext";
import VisitorCounterFooter from "./VisitorCounterFooter";

export default function SiteFooter() {
  const { content } = useSiteContent();
  return (
    <footer className="border-t border-[rgba(27,48,34,0.1)] bg-[#1B3022] py-8 text-white/80 @md:py-12">
      <div className="mx-auto max-w-6xl px-4 text-center text-xs @md:px-6 @md:text-sm">
        <p>{content.footer.tagline}</p>
        <VisitorCounterFooter />
      </div>
    </footer>
  );
}
