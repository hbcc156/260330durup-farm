export type PaymentUiState =
  | { status: "idle" }
  | { status: "running" }
  | { status: "success"; orderId: string; totalKrw: number }
  | { status: "error"; message: string }
  | { status: "cancelled" };
