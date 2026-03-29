import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import AdminEntryModal from "./AdminEntryModal";
import { parseInternalHash, scrollToInternalHash } from "./scrollToHashSection";
import { useSiteContent } from "./SiteContentContext";

const PHONE_ADMIN_LONG_PRESS_MS = 3000;

export default function SiteHeader() {
  const { content } = useSiteContent();
  const [adminEntryOpen, setAdminEntryOpen] = useState(false);
  const [pressProgress, setPressProgress] = useState(0);
  const rafRef = useRef<number | null>(null);
  const phonePressingRef = useRef(false);

  const cancelLongPress = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    phonePressingRef.current = false;
    setPressProgress(0);
  }, []);

  useEffect(() => () => cancelLongPress(), [cancelLongPress]);

  const onPhonePointerDown = (e: PointerEvent<HTMLAnchorElement>) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    cancelLongPress();
    phonePressingRef.current = true;
    const start = performance.now();
    const step = (now: number) => {
      if (!phonePressingRef.current) return;
      const elapsed = now - start;
      const p = Math.min(100, (elapsed / PHONE_ADMIN_LONG_PRESS_MS) * 100);
      setPressProgress(p);
      if (elapsed >= PHONE_ADMIN_LONG_PRESS_MS) {
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        phonePressingRef.current = false;
        setPressProgress(0);
        try {
          if (typeof navigator !== "undefined" && navigator.vibrate) {
            navigator.vibrate(12);
          }
        } catch {
          /* ignore */
        }
        setAdminEntryOpen(true);
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const onPhonePointerEnd = () => {
    phonePressingRef.current = false;
    cancelLongPress();
  };

  const items = content.header.navItems.filter(
    (n) => n.label.trim() && n.href.trim(),
  );
  const telDigits = content.header.headerPhoneTelDigits.replace(/\D/g, "");
  const phoneLabel = content.header.headerPhoneDisplay.trim();

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-[#1B3022] text-white/80 border-b border-[rgba(27,48,34,0.1)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 @md:flex-row @md:items-center @md:justify-between @md:gap-3 @md:px-6 @md:py-4">
        <div className="flex min-w-0 flex-1 flex-col gap-2 @sm:flex-row @sm:items-center @sm:gap-4">
          <span className="font-serif text-base font-bold text-white break-keep @md:text-lg">
            {content.header.brandTitle}
          </span>
          {telDigits && phoneLabel ? (
            <div className="inline-flex min-w-0 max-w-full flex-col">
              <div className="inline-flex w-fit max-w-full flex-col overflow-hidden rounded-md border border-white/10 bg-[#1B3022]">
                <a
                  href={`tel:${telDigits}`}
                  className="inline-flex w-full max-w-full items-center gap-1.5 border-0 bg-[#1B3022] px-3 py-1.5 text-xs font-semibold tracking-tight text-white visited:text-white active:text-white transition-[background-color,transform] duration-200 hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50 @md:text-sm"
                  style={
                    pressProgress > 0
                      ? { transform: `scale(${1 + pressProgress * 0.001})` }
                      : undefined
                  }
                  onPointerDown={onPhonePointerDown}
                  onPointerUp={onPhonePointerEnd}
                  onPointerCancel={onPhonePointerEnd}
                  onPointerLeave={onPhonePointerEnd}
                  onClick={(ev) => {
                    if (ev.ctrlKey) ev.preventDefault();
                  }}
                >
                  <span aria-hidden className="text-red-600">
                    📞
                  </span>
                  <span>{phoneLabel} 전화걸기</span>
                </a>
                <div
                  className="h-[0.2px] w-full overflow-hidden bg-[#1B3022]"
                  aria-hidden
                >
                  <div
                    className="h-[0.2px] bg-[#1B3022] transition-[width] duration-75 ease-linear"
                    style={{ width: `${pressProgress}%` }}
                  />
                </div>
              </div>
              <AdminEntryModal open={adminEntryOpen} onClose={() => setAdminEntryOpen(false)} />
            </div>
          ) : null}
        </div>
        <nav className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium @md:justify-end @md:gap-5 @md:text-sm">
          {items.map((item) => (
            <a
              key={`${item.href}-${item.label}`}
              href={item.href}
              className="text-white/80 transition-colors duration-200 hover:text-white"
              onClick={(e) => {
                const hash = parseInternalHash(item.href);
                if (!hash) return;
                e.preventDefault();
                scrollToInternalHash(hash);
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
