import { calculateOrderPayment, type PaymentInput } from "./payment.core";

export type FlowResult<T> =
  | { status: "success"; data: T }
  | { status: "error"; error: string };

type OrderRecord = {
  orderId: string;
  createdAtIso: string;
  totalKrw: number;
};

type PersistOrder = (record: OrderRecord, signal: AbortSignal) => Promise<void>;

type ShellDeps = {
  persistOrder: PersistOrder;
  now: () => Date;
  createId: () => string;
  timeoutMs: number;
  maxRetries: number;
};

const sleep = (ms: number, signal?: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });

const withTimeout = async <T>(
  work: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
): Promise<T> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await work(controller.signal);
  } finally {
    clearTimeout(timer);
  }
};

const isAbortError = (error: unknown): boolean =>
  error instanceof DOMException && error.name === "AbortError";

const retryWithBackoff = async <T>(
  run: () => Promise<T>,
  maxRetries: number,
  signal?: AbortSignal,
): Promise<T> => {
  let attempt = 0;
  while (true) {
    try {
      return await run();
    } catch (error) {
      // AbortError는 취소 의도이므로 재시도 없이 즉시 전파
      if (isAbortError(error)) throw error;
      if (attempt >= maxRetries) throw error;
      const delayMs = 300 * 2 ** attempt;
      attempt += 1;
      // signal 전달: 취소 시 sleep 즉시 중단
      await sleep(delayMs, signal);
    }
  }
};

const normalizeError = (error: unknown): string => {
  if (error instanceof DOMException && error.name === "AbortError") {
    return "REQUEST_TIMEOUT";
  }
  if (error instanceof Error && error.message) return error.message;
  return "PERSISTENCE_FAILURE";
};

const mergeAbortSignals = (
  externalSignal: AbortSignal | undefined,
  internalSignal: AbortSignal,
): { signal: AbortSignal; cleanup: () => void } => {
  if (!externalSignal) return { signal: internalSignal, cleanup: () => {} };
  if (externalSignal.aborted) return { signal: externalSignal, cleanup: () => {} };
  if (internalSignal.aborted) return { signal: internalSignal, cleanup: () => {} };

  const controller = new AbortController();
  const abort = () => controller.abort();
  externalSignal.addEventListener("abort", abort, { once: true });
  internalSignal.addEventListener("abort", abort, { once: true });

  const cleanup = () => {
    externalSignal.removeEventListener("abort", abort);
    internalSignal.removeEventListener("abort", abort);
  };

  return { signal: controller.signal, cleanup };
};

export const executePaymentFlow = async (
  input: PaymentInput,
  deps: ShellDeps,
  externalSignal?: AbortSignal,
): Promise<FlowResult<{ orderId: string; totalKrw: number }>> => {
  const core = calculateOrderPayment(input);
  if (core.status === "error") return { status: "error", error: core.error };

  const payload = {
    orderId: deps.createId(),
    totalKrw: core.data.totalKrw,
    createdAtIso: deps.now().toISOString(),
  };

  // 객체 래퍼: TypeScript가 클로저 내 let 변수를 null로 좁히는 문제를 우회
  const ctx: { cleanup: (() => void) | null } = { cleanup: null };

  try {
    await retryWithBackoff(
      () => {
        // 외부 취소 신호가 이미 abort된 경우 재시도 없이 즉시 포기
        if (externalSignal?.aborted) {
          return Promise.reject(
            new DOMException("Aborted by caller", "AbortError"),
          );
        }

        return withTimeout((internalSignal) => {
          ctx.cleanup?.();
          const merged = mergeAbortSignals(externalSignal, internalSignal);
          ctx.cleanup = merged.cleanup;
          return deps.persistOrder(payload, merged.signal);
        }, deps.timeoutMs);
      },
      deps.maxRetries,
      externalSignal,
    );
    return {
      status: "success",
      data: { orderId: payload.orderId, totalKrw: payload.totalKrw },
    };
  } catch (error) {
    return { status: "error", error: normalizeError(error) };
  } finally {
    ctx.cleanup?.();
  }
};
