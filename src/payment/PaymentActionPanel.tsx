import { useEffect, useMemo, useRef, useState } from "react";
import OutputCard from "./OutputCard";
import type { OutputCardViewModel } from "./OutputCard.types";
import type { PaymentInput } from "./payment.core";
import { executePaymentFlow } from "./payment.shell";
import type { PaymentUiState } from "./payment.ui-state";
import "./payment.design.css";

const assertNever = (x: never): never => {
  throw new Error(`[toCardModel] 처리되지 않은 상태: ${String(x)}`);
};

type PaymentActionPanelProps = {
  input: PaymentInput;
  persistOrder: (
    record: { orderId: string; createdAtIso: string; totalKrw: number },
    signal: AbortSignal,
  ) => Promise<void>;
};

const toCardModel = (state: PaymentUiState): OutputCardViewModel => {
  switch (state.status) {
    case "running":
      return {
        status: "running",
        title: "결제 처리 중",
        description: "잠시만 기다려 주세요. 중복 실행은 자동으로 차단됩니다.",
        actions: [{ id: "cancel", label: "취소" }],
      };
    case "success":
      return {
        status: "success",
        title: "결제 완료",
        description: "주문이 정상 접수되었습니다.",
        amountKrw: state.totalKrw,
        orderId: state.orderId,
        actions: [{ id: "close", label: "닫기" }],
      };
    case "error":
      return {
        status: "error",
        title: "결제 실패",
        description: state.message,
        actions: [
          { id: "retry", label: "다시 시도" },
          { id: "close", label: "닫기" },
        ],
      };
    case "cancelled":
      return {
        status: "cancelled",
        title: "결제 취소됨",
        description: "사용자 요청으로 결제가 취소되었습니다.",
        actions: [{ id: "pay", label: "다시 결제하기" }],
      };
    case "idle":
      return {
        status: "idle",
        title: "결제 준비",
        description: "결제 버튼을 누르면 결제가 시작됩니다.",
        actions: [{ id: "pay", label: "결제하기" }],
      };
    default:
      return assertNever(state);
  }
};

export default function PaymentActionPanel({
  input,
  persistOrder,
}: PaymentActionPanelProps) {
  const [state, setState] = useState<PaymentUiState>({ status: "idle" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const activeRequestControllerRef = useRef<AbortController | null>(null);
  const submitLockRef = useRef(false);

  // 언마운트 시 진행 중인 결제 요청을 반드시 중단 — 이중 청구 방지
  useEffect(() => {
    return () => {
      activeRequestControllerRef.current?.abort();
    };
  }, []);

  const model = useMemo(() => toCardModel(state), [state]);

  const runPayment = async () => {
    if (submitLockRef.current || isSubmitting) return;

    submitLockRef.current = true;
    const controller = new AbortController();
    activeRequestControllerRef.current = controller;
    setIsSubmitting(true);
    setState({ status: "running" });

    const result = await executePaymentFlow(input, {
      persistOrder,
      now: () => new Date(),
      createId: () =>
        typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
      timeoutMs: 5000,
      maxRetries: 2,
    }, controller.signal);

    if (activeRequestControllerRef.current !== controller) {
      submitLockRef.current = false;
      return;
    }

    if (result.status === "success") {
      setState({
        status: "success",
        orderId: result.data.orderId,
        totalKrw: result.data.totalKrw,
      });
      activeRequestControllerRef.current = null;
      setIsSubmitting(false);
      submitLockRef.current = false;
      return;
    }

    setState({ status: "error", message: result.error });
    activeRequestControllerRef.current = null;
    setIsSubmitting(false);
    submitLockRef.current = false;
  };

  const handleAction = (actionId: OutputCardViewModel["actions"][number]["id"]) => {
    if (actionId === "pay") {
      void runPayment();
      return;
    }

    if (actionId === "retry") {
      void runPayment();
      return;
    }

    if (actionId === "cancel") {
      activeRequestControllerRef.current?.abort();
      activeRequestControllerRef.current = null;
      setState({ status: "cancelled" });
      setIsSubmitting(false);
      submitLockRef.current = false;
      return;
    }

    setState({ status: "idle" });
  };

  return (
    <div className="payment-theme-root payment-panel">
      {state.status === "running" ? (
        <>
          <p className="payment-loading">처리중...</p>
          <div className="progress-track" aria-hidden="true">
            <div className="progress-bar" />
          </div>
        </>
      ) : null}

      <OutputCard model={model} onAction={handleAction} />

      <button
        type="button"
        className="btn btn-primary panel-action"
        onClick={() => void runPayment()}
        disabled={isSubmitting}
      >
        {isSubmitting ? "처리중..." : "결제 실행"}
      </button>
    </div>
  );
}
