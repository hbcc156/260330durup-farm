import type { SiteContent } from "./siteContent.types";
import { siteImageUrl } from "./siteImages";

/** DB에 행이 없을 때 사용하는 기본 사이트 콘텐츠 (전부 한글 기준) */
export const DEFAULT_SITE_CONTENT: SiteContent = {
  header: {
    brandTitle: "두릅의 성지: 성지두릅농장(해남)",
    headerPhoneDisplay: "010-9338-2701",
    headerPhoneTelDigits: "01093382701",
    navItems: [
      { label: "홈", href: "#hero" },
      { label: "갤러리", href: "#gallery" },
      { label: "맛있는조리방법", href: "#DeliciousRecipesGuide" },
      { label: "상품보기", href: "#products" },
      { label: "배송정보", href: "#shipping" },
      { label: "농장위치", href: "#location" },
    ],
  },
  footer: {
    brandTitle: "성지두릅농장(해남)",
    tagline: "전통 · 산지직송 · 정직한 재배",
    copyrightLine: "© 2026 성지두릅농장(해남). 무단 복제 금지.",
  },
  floatingCta: {
    desktopButtonText: "상품 보기",
    mobileButtonText: "상품 보기",
  },
  hero: {
    backgroundImageUrl: siteImageUrl("모두피어있는대표이미지.webp"),
    backgroundImageAlt: "새벽 수확 장면",
    headline: "새벽 5시, 산이 허락한 첫 번째 봄을 배달합니다.",
    subheadline: "산지직송 · 정직한 재배",
    primaryButtonText: "상품 보러 가기",
    headlineFontFamily:
      '"Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
    headlineFontSize: "clamp(1.75rem, 4.2vw + 0.5rem, 3.75rem)",
    headlineColor: "#ffffff",
    subheadlineFontFamily:
      '"Pretendard", Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
    subheadlineFontSize: "clamp(0.875rem, 1.2vw + 0.65rem, 1.125rem)",
    subheadlineColor: "rgba(255, 255, 255, 0.92)",
  },
  photoGridSection: {
    sectionTitle: "",
    rowVisible: [true, true, true, true, true, true, true, true, true, true],
    cells: Array.from({ length: 20 }, () => ({ imageUrl: "", caption: "" })),
  },
  trustBar: {
    tickerText:
      "산지직송 · 당일 선별 · 익일 출고",
  },
  valueSection: {
    sectionTitle: "프리미엄 생산 배송 체계",
    cards: [
      {
        title: "새벽 수확 직송",
        description:
          "수확 후 가장 빠른 시간 안에 포장하여 신선도를 지킵니다.",
      },
      {
        title: "정밀 선별 등급화",
        description:
          "크기와 향, 조직감을 기준으로 프리미엄 등급만 선별합니다.",
      },
      {
        title: "안심 생산 이력",
        description:
          "재배 구획과 수확 일자를 투명하게 관리하고 기록합니다.",
      },
    ],
  },
  productsSection: {
    sectionTitle: "상품 안내",
    sectionSubtitle: "모든 상품은 새벽 수확 후 당일 선별하여 발송합니다.",
    urgentBadgeText: "품절 임박",
    inquiryButtonText: "전화 문의",
    products: [
      {
        id: "p1",
        category: "fresh",
        name: "새벽 채취 생두릅",
        summary: "당일 수확, 최상급 향",
        priceKrw: 35000,
        unitLabel: "500g",
        isUrgent: true,
      },
      {
        id: "p2",
        category: "premium",
        name: "프리미엄 두릅 세트",
        summary: "엄선 특등급 모음",
        priceKrw: 65000,
        unitLabel: "1kg",
        isUrgent: false,
      },
      {
        id: "p3",
        category: "gift",
        name: "두릅 선물세트 A",
        summary: "고급 포장 + 보냉팩",
        priceKrw: 85000,
        unitLabel: "1.2kg",
        isUrgent: true,
      },
      {
        id: "p4",
        category: "gift",
        name: "두릅 선물세트 B",
        summary: "VIP 감사 선물용",
        priceKrw: 120000,
        unitLabel: "2kg",
        isUrgent: false,
      },
      {
        id: "p5",
        category: "bulk",
        name: "식당용 대용량 팩",
        summary: "균일 규격, 대량 할인",
        priceKrw: 180000,
        unitLabel: "5kg",
        isUrgent: false,
      },
      {
        id: "p6",
        category: "seasonal",
        name: "한정 제철 모듬",
        summary: "올해만 가능한 구성",
        priceKrw: 55000,
        unitLabel: "800g",
        isUrgent: true,
      },
    ],
  },
  gallerySection: {
    visible: true,
    sectionTitle: "갤러리",
    left: {
      images: [
        {
          url: siteImageUrl("밭에모든두릅이피어있는모습-2.webp"),
          alt: "밭에 핀 두릅",
        },
        {
          url: siteImageUrl("초봄두릅밭-2.webp"),
          alt: "초봄 두릅밭",
        },
      ],
    },
    right: {
      images: [
        {
          url: siteImageUrl("두릅비닐상태확대.webp"),
          alt: "재배 상태",
        },
        {
          url: siteImageUrl("상자속진열-2.webp"),
          alt: "상자 속 진열",
        },
      ],
    },
  },
  cookingMethodsSection: {
    rowVisible: [true, true, true, true, true, true],
    sectionTitle: "맛있는 조리 방법",
    rows: Array.from({ length: 6 }, () => ({ imageUrl: "", bodyText: "" })),
  },
  shippingSection: {
    sectionTitle: "배송 안내",
    imageUrl: siteImageUrl("포장속모습-볼펜.webp"),
    imageAlt: "포장 모습",
    body:
      "산지에서 신선하게 포장해 발송합니다.\n도서·산간 지역은 1~2일 추가될 수 있습니다.\n방문·픽업은 아래 「오시는 길」을 참고해 주세요.",
  },
  locationSection: {
    sectionTitle: "🗺️ 오시는 길",
    detailMapUrl: siteImageUrl("지도.webp"),
    detailMapAlt: "상세지도",
    detailCaption: "상세지도",
    aerialMapUrl: siteImageUrl("항공지도.webp"),
    aerialMapAlt: "항공지도",
    aerialCaption: "항공지도",
  },
  depositPendingSection: {
    sectionTitle: "입금자 미확인",
    body:
      "입금 후 30분 이내에도 입금 확인 문자가 오지 않으면, 입금자명·금액·시간을 적어 고객센터로 연락 주세요.\n주말·공휴일에는 확인이 다음 영업일로 이월될 수 있습니다.",
  },
  paymentInfo: {
    bankName: "",
    accountNumber: "",
    accountHolder: "",
  },
  visitorCounter: {
    hideCounter: false,
    fixedDigits: "",
  },
  deliveryRules: {
    freeShippingThresholdKrw: 50000,
    deliveryFeeKrw: 3000,
  },
  preReserveCta: {
    headline: "단 7일간의 제철 수확, 놓치면 다시 1년을 기다려야 합니다.",
    subtext: "한정 수확 수량으로 신청 순서대로 안내드립니다.",
    buttonText: "구매 신청서 쓰기",
  },
  reserve: {
    sectionTitle: "구매신청",
    formSectionTitle: "구매 신청서 쓰기",
    sectionSubtitle: "",
    tabInquiry: "구매 신청서 작성",
    tabCheck: "접수 확인",
    successBannerTitle: "✓ 접수되었습니다",
    successBannerSub: "곧 연락드리겠습니다. 감사합니다.",
    receiptHeading: "접수 확인증",
    receiptLabelName: "성함",
    receiptLabelPhone: "연락처",
    receiptLabelProduct: "선택 상품",
    receiptLabelTime: "접수 일시",
    addAnotherInquiry: "추가 신청하기",
    labelName: "이름 *",
    labelPhone: "연락처 *",
    labelPostalCode: "우편번호 *",
    labelAddress: "택배주소 *",
    labelMessage: "구매내역",
    cartAreaTitle: "관심상품 선택",
    cartSelectPlaceholder: "상품 선택",
    cartAddLineButton: "상품 줄 추가",
    cartRemoveLineButton: "삭제",
    cartLineSubtotalLabel: "소계",
    cartTotalLabel: "상품 합계",
    labelSubtotal: "상품금액",
    labelDeliveryFee: "배송비",
    labelGrandTotal: "총 결제액",
    bankInfoHeading: "입금 정보",
    purchaseMemoButton: "구매문의",
    purchaseMemoTitle: "구매문의 (간단 메모)",
    purchaseMemoSave: "이 기기에 저장",
    purchaseMemoHint: "이름·전화만 이 브라우저(로컬)에 저장됩니다. 목록은 화면에 표시되지 않습니다.",
    purchaseMemoSaved: "저장되었습니다.",
    cartApplyButton: "최종적용",
    placeholderName: "홍길동",
    placeholderPhone: "010-1234-5678",
    placeholderPostal: "12345",
    placeholderAddress: "충남 천안시 동남구 ... (도로명·동호수까지 전체 입력)",
    placeholderMessage: "추가 요청사항을 입력해 주세요.",
    consentText: "개인정보 수집 및 이용에 동의합니다. (구매 신청 안내 목적)",
    submitSending: "전송 중...",
    submitIdle: "구매 신청 보내기",
    formSubmitError: "전송 중 오류가 발생했습니다. 다시 시도해주세요.",
    productNoneOption: "선택 안 함",
    checkEmptyTitle: "접수 내역을 찾을 수 없습니다.",
    checkEmptySub: "이름과 연락처를 다시 확인해주세요.",
    checkAgain: "다시 조회하기",
    checkSending: "조회 중...",
    checkIdle: "접수 확인하기",
    checkNameTooShort: "이름을 입력해주세요.",
    checkFetchError: "조회 중 오류가 발생했습니다. 다시 시도해주세요.",
    phoneInviteLine: "전화 문의도 환영합니다",
    farmPhoneDisplay: "010-0000-0000",
    farmPhoneTelDigits: "01000000000",
    validation: {
      nameLength: "이름은 {최소}~{최대}자 이내로 입력해주세요.",
      phoneInvalid: "올바른 휴대폰 번호를 입력해주세요.",
      messageLength: "구매내역은 {최대}자 이내로 입력해주세요.",
      consentRequired: "개인정보 수집에 동의해주세요.",
      postalInvalid: "우편번호 5자리를 입력해주세요.",
      addressRequired: "택배 주소를 입력해주세요.",
      cartEmpty: "상품을 1개 이상 담아 주세요.",
    },
    statusUi: {
      신규: {
        label: "접수 완료",
        description:
          "문의가 접수되었습니다. 곧 담당자가 연락드립니다.",
        color: "#e67e22",
      },
      확인중: {
        label: "확인 중",
        description: "담당자가 확인 중입니다. 조금만 기다려 주세요.",
        color: "#2980b9",
      },
      완료: {
        label: "처리 완료",
        description: "모든 안내가 완료되었습니다. 감사합니다.",
        color: "#27ae60",
      },
    },
    statusFallback: {
      label: "확인 중",
      description: "상태를 확인 중입니다. 잠시 후 다시 시도해주세요.",
      color: "#888888",
    },
    checkSuffixReceived: "접수",
    interestProductPrefix: "선택 상품: ",
    dateErrorLabel: "날짜 오류",
  },
};
