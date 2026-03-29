export type OutputCardStatus = "idle" | "running" | "success" | "error" | "cancelled";

export interface OutputCardAction {
  id: "pay" | "retry" | "cancel" | "close";
  label: string;
  disabled?: boolean;
}

export interface OutputCardViewModel {
  status: OutputCardStatus;
  title: string;
  description: string;
  amountKrw?: number;
  orderId?: string;
  actions: OutputCardAction[];
}
