import { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props { children: ReactNode; fallbackLabel?: string; }
interface State { error: Error | null; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ResumeBuilder] Uncaught error:", error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "40px 24px",
            gap: "12px",
            color: "#991b1b",
            textAlign: "center",
          }}
        >
          <AlertTriangle size={28} />
          <p style={{ fontSize: "14px", fontWeight: 500 }}>
            {this.props.fallbackLabel ?? "Something went wrong rendering this section."}
          </p>
          <p style={{ fontSize: "12px", color: "#6b7280" }}>
            {this.state.error.message}
          </p>
          <button
            onClick={() => this.setState({ error: null })}
            style={{
              display: "flex", alignItems: "center", gap: "6px",
              padding: "6px 14px", borderRadius: "6px",
              border: "1px solid #fca5a5", background: "#fef2f2",
              color: "#991b1b", fontSize: "13px", cursor: "pointer",
            }}
          >
            <RefreshCw size={13} /> Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
