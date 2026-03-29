import type { ReservationStatus } from "../lib/supabase";
import type { ProductItem } from "./landing.types";

export type NavItem = { label: string; href: string };

export type ValueCard = { title: string; description: string };

export type ReserveValidationMessages = {
  nameLength: string;
  phoneInvalid: string;
  messageLength: string;
  consentRequired: string;
  postalInvalid: string;
  addressRequired: string;
  cartEmpty: string;
};

export type GallerySlide = { url: string; alt: string };

export type GalleryColumnConfig = { images: GallerySlide[] };

export type GallerySectionConfig = {
  /** false면 사진 슬라이드쇼 섹션 전체 비표시 */
  visible: boolean;
  sectionTitle: string;
  left: GalleryColumnConfig;
  right: GalleryColumnConfig;
};

/** 히어로 직하단 2열×5행(10슬롯), 행 단위 공개 여부 */
export type PhotoGridCell = { imageUrl: string; caption: string };

export type PhotoGridSectionConfig = {
  sectionTitle: string;
  /** 길이 10 — i행 공개 여부 */
  rowVisible: boolean[];
  /** 길이 20, 행 우선 (0~1: 1행, …) */
  cells: PhotoGridCell[];
};

export type CookingMethodRow = {
  imageUrl: string;
  bodyText: string;
};

export type CookingMethodsSectionConfig = {
  /** 길이 6 — 행별 공개 (체크된 행만 고객 화면 표시) */
  rowVisible: boolean[];
  sectionTitle: string;
  /** 1~6행 */
  rows: CookingMethodRow[];
};

export type ShippingSectionConfig = {
  sectionTitle: string;
  imageUrl: string;
  imageAlt: string;
  body: string;
};

/** 오시는 길 — 지도 이미지 URL은 관리자에서 설정 (public 업로드 또는 외부 URL) */
export type LocationSectionConfig = {
  sectionTitle: string;
  detailMapUrl: string;
  detailMapAlt: string;
  detailCaption: string;
  aerialMapUrl: string;
  aerialMapAlt: string;
  aerialCaption: string;
};

export type DepositPendingSectionConfig = {
  sectionTitle: string;
  body: string;
};

/** 관리자에서 입력 → 고객 페이지·플로팅에 동기 표시 */
export type PaymentInfoConfig = {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
};

/** 푸터 하단 방문 숫자(로컬). 표시: [일일][고정4자][누적] */
export type VisitorCounterConfig = {
  hideCounter: boolean;
  /** 숫자만 최대 4자리, 중간 고정(비우면 0000). */
  fixedDigits: string;
};

/** 배송비: 상품금액 합계가 threshold 이상이면 배송비 0, 미만이면 deliveryFeeKrw 부과 */
export type DeliveryRulesConfig = {
  freeShippingThresholdKrw: number;
  deliveryFeeKrw: number;
};

export type StatusUiBlock = { label: string; description: string; color: string };

/** 관리자에서 수정 가능한 랜딩 전체 문구·이미지·상품 */
export type SiteContent = {
  header: {
    brandTitle: string;
    navItems: NavItem[];
    /** 헤더에 표시되는 전화 (하이픈 포함 가능) */
    headerPhoneDisplay: string;
    /** tel: 링크용 숫자만 */
    headerPhoneTelDigits: string;
  };
  footer: {
    brandTitle: string;
    tagline: string;
    /** {년도} 가 현재 연도로 치환됩니다 */
    copyrightLine: string;
  };
  floatingCta: {
    desktopButtonText: string;
    mobileButtonText: string;
  };
  hero: {
    backgroundImageUrl: string;
    backgroundImageAlt: string;
    headline: string;
    subheadline: string;
    primaryButtonText: string;
    /** CSS font-family (비우면 기본값) */
    headlineFontFamily: string;
    headlineFontSize: string;
    headlineColor: string;
    subheadlineFontFamily: string;
    subheadlineFontSize: string;
    subheadlineColor: string;
  };
  photoGridSection: PhotoGridSectionConfig;
  trustBar: {
    /** 티커에 흐르는 문구 (한 줄로 자연스럽게 이어서 입력) */
    tickerText: string;
  };
  valueSection: {
    sectionTitle: string;
    cards: ValueCard[];
  };
  productsSection: {
    sectionTitle: string;
    sectionSubtitle: string;
    urgentBadgeText: string;
    inquiryButtonText: string;
    products: ProductItem[];
  };
  gallerySection: GallerySectionConfig;
  cookingMethodsSection: CookingMethodsSectionConfig;
  shippingSection: ShippingSectionConfig;
  locationSection: LocationSectionConfig;
  depositPendingSection: DepositPendingSectionConfig;
  paymentInfo: PaymentInfoConfig;
  visitorCounter: VisitorCounterConfig;
  deliveryRules: DeliveryRulesConfig;
  preReserveCta: {
    headline: string;
    subtext: string;
    buttonText: string;
  };
  reserve: {
    sectionTitle: string;
    formSectionTitle: string;
    sectionSubtitle: string;
    tabInquiry: string;
    tabCheck: string;
    successBannerTitle: string;
    successBannerSub: string;
    receiptHeading: string;
    receiptLabelName: string;
    receiptLabelPhone: string;
    receiptLabelProduct: string;
    receiptLabelTime: string;
    addAnotherInquiry: string;
    labelName: string;
    labelPhone: string;
    labelPostalCode: string;
    labelAddress: string;
    labelMessage: string;
    cartAreaTitle: string;
    cartSelectPlaceholder: string;
    cartAddLineButton: string;
    cartRemoveLineButton: string;
    cartLineSubtotalLabel: string;
    cartTotalLabel: string;
    labelSubtotal: string;
    labelDeliveryFee: string;
    labelGrandTotal: string;
    bankInfoHeading: string;
    purchaseMemoButton: string;
    purchaseMemoTitle: string;
    purchaseMemoSave: string;
    purchaseMemoHint: string;
    purchaseMemoSaved: string;
    cartApplyButton: string;
    placeholderName: string;
    placeholderPhone: string;
    placeholderPostal: string;
    placeholderAddress: string;
    placeholderMessage: string;
    consentText: string;
    submitSending: string;
    submitIdle: string;
    formSubmitError: string;
    productNoneOption: string;
    checkEmptyTitle: string;
    checkEmptySub: string;
    checkAgain: string;
    checkSending: string;
    checkIdle: string;
    checkNameTooShort: string;
    checkFetchError: string;
    phoneInviteLine: string;
    farmPhoneDisplay: string;
    farmPhoneTelDigits: string;
    validation: ReserveValidationMessages;
    statusUi: Record<ReservationStatus, StatusUiBlock>;
    statusFallback: StatusUiBlock;
    checkSuffixReceived: string;
    interestProductPrefix: string;
    dateErrorLabel: string;
  };
};
