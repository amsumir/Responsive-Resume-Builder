interface ClearModalProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export function ClearModal({ onConfirm, onCancel }: ClearModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      {/* Dialog */}
      <div className="relative bg-background border border-border rounded-xl shadow-2xl p-6 w-full max-w-sm mx-4 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-foreground">Clear Resume?</h2>
          <p className="text-sm text-muted-foreground mt-1">
            This will permanently delete all your resume data and cannot be undone.
          </p>
        </div>
        <div className="flex gap-2 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-border text-sm text-foreground hover:bg-accent transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-destructive text-destructive-foreground text-sm hover:opacity-90 transition-opacity"
          >
            Clear All Data
          </button>
        </div>
      </div>
    </div>
  );
}
