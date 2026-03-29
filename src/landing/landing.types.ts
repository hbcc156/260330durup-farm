export type ProductCategory =
  | "fresh"
  | "gift"
  | "premium"
  | "bulk"
  | "processed"
  | "seasonal";

export type ProductItem = Readonly<{
  id: string;
  category: ProductCategory;
  name: string;
  summary: string;
  priceKrw: number;
  unitLabel: string;
  isUrgent: boolean;
  /** 상품 카드에 표시할 이미지 URL (비우면 이미지 없음) */
  imageUrl?: string;
}>;

export type FormStatus = "idle" | "submitting" | "success";
