import { useEffect, useRef } from "react";
import { AlertTriangle } from "lucide-react";

interface ClearModalProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export function ClearModal({ onConfirm, onCancel }: ClearModalProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  // Auto-focus the safe (Cancel) button when the modal opens
  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  // Keyboard: Escape closes; trap Tab inside the dialog
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") { onCancel(); return; }
      if (e.key === "Tab") {
        const focusable = Array.from(
          document.getElementById("clear-dialog")?.querySelectorAll<HTMLElement>(
            "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"
          ) ?? []
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center" }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="clear-dialog-title"
      aria-describedby="clear-dialog-desc"
    >
      {/* Backdrop */}
      <div
        style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)", backdropFilter: "blur(2px)" }}
        onClick={onCancel}
        aria-hidden="true"
      />

      {/* Dialog panel */}
      <div
        id="clear-dialog"
        className="relative bg-background border border-border rounded-xl shadow-2xl p-6 w-full max-w-sm mx-4 space-y-4"
      >
        <div className="flex gap-3">
          <AlertTriangle size={20} className="text-destructive flex-shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 id="clear-dialog-title" className="text-base font-semibold text-foreground">
              Clear resume?
            </h2>
            <p id="clear-dialog-desc" className="text-sm text-muted-foreground mt-1">
              This will permanently erase all your resume data and start a blank resume. This action cannot be undone.
            </p>
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-border text-sm text-foreground hover:bg-accent transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-destructive text-destructive-foreground text-sm hover:opacity-90 transition-opacity"
          >
            Clear all data
          </button>
        </div>
      </div>
    </div>
  );
}
