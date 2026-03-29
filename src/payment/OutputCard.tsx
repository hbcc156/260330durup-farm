import type { OutputCardViewModel } from "./OutputCard.types";

type OutputCardProps = {
  model: OutputCardViewModel;
  onAction: (actionId: OutputCardViewModel["actions"][number]["id"]) => void;
};

const krwFormatter = new Intl.NumberFormat("ko-KR");
const formatKrw = (value: number): string => krwFormatter.format(value);

export default function OutputCard({ model, onAction }: OutputCardProps) {
  const isRunning = model.status === "running";
  const isCancelled = model.status === "cancelled";
  const actionClassName = (actionId: OutputCardViewModel["actions"][number]["id"]): string => {
    if (actionId === "cancel" || actionId === "retry") return "btn btn-urgent";
    if (actionId === "pay") return "btn btn-primary";
    return "btn btn-secondary";
  };

  return (
    <div className="card">
      <h3 className="card-title">
        {model.title}
        {isCancelled ? " (취소됨)" : ""}
      </h3>
      <p className="card-desc">{model.description}</p>

      {typeof model.amountKrw === "number" ? (
        <p className="card-meta">결제 금액: {formatKrw(model.amountKrw)}원</p>
      ) : null}

      {model.orderId ? <p className="card-meta">주문 번호: {model.orderId}</p> : null}

      <div className="card-actions">
        {model.actions.map((action) => (
          <button
            key={action.id}
            type="button"
            disabled={
              Boolean(action.disabled) ||
              (isRunning && action.id !== "cancel")
            }
            className={actionClassName(action.id)}
            onClick={() => onAction(action.id)}
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
}
