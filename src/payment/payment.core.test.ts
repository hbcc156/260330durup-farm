import { describe, expect, it } from "vitest";
import { calculateOrderPayment } from "./payment.core";

describe("calculateOrderPayment", () => {
  it("computes total for typical order", () => {
    const r = calculateOrderPayment({
      unitPriceKrw: 10_000,
      quantity: 2,
      shippingKrw: 3_000,
      discountKrw: 1_000,
      loyaltyPointKrw: 500,
    });
    expect(r.status).toBe("success");
    if (r.status === "success") {
      expect(r.data.subtotalKrw).toBe(20_000);
      expect(r.data.totalKrw).toBe(21_500);
    }
  });

  it("returns DEDUCTION_OVERFLOW when discount+point sum is not safe integer", () => {
    const r = calculateOrderPayment({
      unitPriceKrw: 1_000,
      quantity: 1,
      shippingKrw: 0,
      discountKrw: Number.MAX_SAFE_INTEGER,
      loyaltyPointKrw: Number.MAX_SAFE_INTEGER,
    });
    expect(r.status).toBe("error");
    if (r.status === "error") expect(r.error).toBe("DEDUCTION_OVERFLOW");
  });

  it("returns DEDUCTION_EXCEEDS_GROSS when deductions beat gross", () => {
    const r = calculateOrderPayment({
      unitPriceKrw: 1_000,
      quantity: 1,
      shippingKrw: 0,
      discountKrw: 500,
      loyaltyPointKrw: 600,
    });
    expect(r.status).toBe("error");
    if (r.status === "error") expect(r.error).toBe("DEDUCTION_EXCEEDS_GROSS");
  });
});
