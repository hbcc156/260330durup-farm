import { useSiteContent } from "./SiteContentContext";

const fontPretendard =
  '"Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif';

export default function BankDepositFloating() {
  const { content } = useSiteContent();
  const pi = content.paymentInfo;
  const bank = pi.bankName?.trim() ?? "";
  const num = pi.accountNumber?.trim() ?? "";
  const holder = pi.accountHolder?.trim() ?? "";
  if (!bank && !num && !holder) return null;

  const aria = [bank, num, holder].filter(Boolean).join(" ");

  return (
    <aside
      aria-label={aria || "입금 정보"}
      className="pointer-events-auto fixed z-[35] max-w-[min(13.5rem,calc(100vw-1.5rem))] rounded-md border border-white/10 bg-[#1B3022] px-1.5 py-1 text-white shadow-[0_6px_22px_rgba(27,48,34,0.28)]"
      style={{
        left: "max(0.75rem, env(safe-area-inset-left, 0px))",
        bottom: "max(0.75rem, env(safe-area-inset-bottom, 0px))",
        fontFamily: fontPretendard,
      }}
    >
      <div className="flex flex-col gap-0 text-[0.99rem] font-medium leading-[1.1] tracking-tight text-white/93">
        {bank ? <span className="block">{bank}</span> : null}
        {num ? (
          <span className="block break-all tabular-nums">{num}</span>
        ) : null}
        {holder ? <span className="block">{holder}</span> : null}
      </div>
    </aside>
  );
}
