export type PaymentInput = {
  unitPriceKrw: number;
  quantity: number;
  shippingKrw: number;
  discountKrw: number;
  loyaltyPointKrw: number;
};

type PaymentSuccess = {
  status: "success";
  data: {
    subtotalKrw: number;
    shippingKrw: number;
    discountKrw: number;
    loyaltyPointKrw: number;
    totalKrw: number;
  };
};

type PaymentError = {
  status: "error";
  error: string;
};

export type PaymentResult = PaymentSuccess | PaymentError;

const toError = (error: string): PaymentError => ({ status: "error", error });

const MAX_PRICE_KRW = 100_000_000;   // 단가 상한: 1억 원
const MAX_QUANTITY  = 10_000;         // 수량 상한: 1만 개
const MAX_SHIPPING_KRW = 1_000_000;  // 배송비 상한: 100만 원

const isNonNegativeInt = (value: number): boolean =>
  Number.isInteger(value) && value >= 0;

const isPositiveInt = (value: number): boolean =>
  Number.isInteger(value) && value > 0;

export const calculateOrderPayment = (input: PaymentInput): PaymentResult => {
  if (!isNonNegativeInt(input.unitPriceKrw) || input.unitPriceKrw > MAX_PRICE_KRW)
    return toError("INVALID_UNIT_PRICE");
  if (!isPositiveInt(input.quantity) || input.quantity > MAX_QUANTITY)
    return toError("INVALID_QUANTITY");
  if (!isNonNegativeInt(input.shippingKrw) || input.shippingKrw > MAX_SHIPPING_KRW)
    return toError("INVALID_SHIPPING");
  if (!isNonNegativeInt(input.discountKrw)) return toError("INVALID_DISCOUNT");
  if (!isNonNegativeInt(input.loyaltyPointKrw)) return toError("INVALID_POINT");

  const subtotalKrw = input.unitPriceKrw * input.quantity;
  if (!Number.isSafeInteger(subtotalKrw)) return toError("SUBTOTAL_OVERFLOW");
  const grossKrw = subtotalKrw + input.shippingKrw;
  if (!Number.isSafeInteger(grossKrw)) return toError("GROSS_OVERFLOW");
  const deductionKrw = input.discountKrw + input.loyaltyPointKrw;
  if (!Number.isSafeInteger(deductionKrw)) return toError("DEDUCTION_OVERFLOW");
  if (deductionKrw > grossKrw) return toError("DEDUCTION_EXCEEDS_GROSS");

  const totalKrw = grossKrw - deductionKrw;
  if (!Number.isSafeInteger(totalKrw)) return toError("TOTAL_OVERFLOW");

  return {
    status: "success",
    data: {
      subtotalKrw,
      shippingKrw: input.shippingKrw,
      discountKrw: input.discountKrw,
      loyaltyPointKrw: input.loyaltyPointKrw,
      totalKrw,
    },
  };
};
