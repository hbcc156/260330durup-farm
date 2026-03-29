import { useEffect, useState } from "react";
import { bumpAndReadVisitorCounterDisplay } from "./visitorCounter.storage";
import { useSiteContent } from "./SiteContentContext";

export default function VisitorCounterFooter() {
  const { content } = useSiteContent();
  const { hideCounter, fixedDigits } = content.visitorCounter;
  const [text, setText] = useState("");

  useEffect(() => {
    if (hideCounter) return;
    setText(bumpAndReadVisitorCounterDisplay(fixedDigits));
  }, [hideCounter, fixedDigits]);

  if (hideCounter) return null;

  return (
    <div className="mt-4 border-t border-white/10 pt-4 text-[10px] text-white/45 @md:text-[11px]">
      <div
        className="font-mono tracking-tight text-white/35 tabular-nums text-right"
        style={{ fontSize: "10pt" }}
        aria-hidden
      >
        {text}
      </div>
    </div>
  );
}
