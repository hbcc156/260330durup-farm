import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { hasError: boolean; message: string };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(error: unknown): State {
    const message =
      error instanceof Error ? error.message : "알 수 없는 오류가 발생했습니다.";
    return { hasError: true, message };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  handleRetry = () => this.setState({ hasError: false, message: "" });

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100vh",
            padding: "2rem",
            fontFamily: "sans-serif",
            background: "#F9F8F3",
            color: "#1B3022",
          }}
        >
          <p style={{ fontSize: "1.25rem", fontWeight: 700 }}>
            일시적인 오류가 발생했습니다.
          </p>
          <p style={{ marginTop: "0.5rem", fontSize: "0.875rem", color: "#3c5243" }}>
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={this.handleRetry}
            style={{
              marginTop: "1.5rem",
              padding: "0.75rem 2rem",
              background: "#1B3022",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "0.875rem",
            }}
          >
            다시 시도
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
