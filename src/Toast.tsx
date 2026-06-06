import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "info";

export interface ToastMessage {
  id: number;
  type: ToastType;
  message: string;
}

let _listeners: Array<(t: ToastMessage) => void> = [];
let _id = 0;

export function toast(message: string, type: ToastType = "info") {
  const t: ToastMessage = { id: ++_id, type, message };
  _listeners.forEach((fn) => fn(t));
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const handler = (t: ToastMessage) => {
      setToasts((prev) => [...prev, t]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((x) => x.id !== t.id));
      }, 4000);
    };
    _listeners.push(handler);
    return () => { _listeners = _listeners.filter((fn) => fn !== handler); };
  }, []);

  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      style={{
        position: "fixed",
        bottom: "80px",
        right: "16px",
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        pointerEvents: "none",
      }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          style={{
            pointerEvents: "auto",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 14px",
            borderRadius: "8px",
            background: t.type === "success" ? "#f0fdf4" : t.type === "error" ? "#fef2f2" : "#f0f9ff",
            border: `1px solid ${t.type === "success" ? "#86efac" : t.type === "error" ? "#fca5a5" : "#bae6fd"}`,
            color: t.type === "success" ? "#166534" : t.type === "error" ? "#991b1b" : "#0c4a6e",
            fontSize: "13px",
            fontWeight: 500,
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            maxWidth: "320px",
            animation: "slideIn 0.2s ease",
          }}
        >
          {t.type === "success" && <CheckCircle2 size={15} />}
          {t.type === "error" && <XCircle size={15} />}
          {t.type === "info" && <Info size={15} />}
          <span>{t.message}</span>
        </div>
      ))}
      <style>{`@keyframes slideIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
}
