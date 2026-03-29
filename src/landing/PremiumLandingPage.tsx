import { useLayoutEffect } from "react";
import "./premium-landing.css";
import { useLandingPreviewMode } from "./LandingPreviewContext";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import FeatureSection from "./sections/FeatureSection";
import CookingMethodsSection from "./sections/CookingMethodsSection";
import GallerySection from "./sections/GallerySection";
import HeroSection from "./sections/HeroSection";
import HeroPhotoGridSection from "./sections/HeroPhotoGridSection";
import BankDepositFloating from "./BankDepositFloating";
import LocationSection from "./sections/LocationSection";
import ProductsSection from "./sections/ProductsSection";
import ShippingSection from "./sections/ShippingSection";
import TrustBar from "./sections/TrustBar";

export default function PremiumLandingPage() {
  const previewMode = useLandingPreviewMode();
  const isPreview = previewMode !== "off";

  /** 실제 홈(/): 진입 시 히어로 맨 위. 미리보기에서는 관리자 창 스크롤을 건드리지 않음. */
  useLayoutEffect(() => {
    if (isPreview) return;
    if (typeof window === "undefined") return;
    try {
      window.history.scrollRestoration = "manual";
    } catch {
      /* ignore */
    }
    if (window.location.hash) {
      const path = `${window.location.pathname}${window.location.search}`;
      window.history.replaceState(null, "", path);
    }
    window.scrollTo(0, 0);
  }, [isPreview]);

  return (
    <div className="relative @container min-w-0 font-sans bg-[#F9F8F3] text-[#1B3022]">
      <SiteHeader />
      <main className="pt-[65px]">
        <HeroSection />
        <TrustBar />
        <HeroPhotoGridSection />
        <CookingMethodsSection />
        <FeatureSection />
        <ProductsSection />
        <ShippingSection />
        <GallerySection />
        <LocationSection />
      </main>
      <SiteFooter />
      <BankDepositFloating />
      {isPreview ? (
        <div
          className="pointer-events-none absolute inset-0 z-[25] flex items-center justify-center overflow-hidden"
          aria-hidden
        >
          <span className="max-w-[90%] text-center font-serif text-[clamp(1.5rem,6vw,2.75rem)] font-bold leading-tight text-[#1B3022]/[0.14] select-none @md:text-[2.5rem] rotate-[-18deg]">
            미리보기입니다
          </span>
        </div>
      ) : null}
    </div>
  );
}
