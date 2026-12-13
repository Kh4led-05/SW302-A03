import { useEffect } from "react";
import { useTrip } from "../context/TripProvider.jsx";

const DISMISS_AFTER = 6000;

function ToastItem({ toast, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), DISMISS_AFTER);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const isError = toast.kind === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex items-start justify-between gap-3 rounded-xl border p-3 text-sm shadow-lg ${
        isError
          ? "border-accent bg-accent text-surface"
          : "border-line bg-card text-ink"
      }`}
    >
      <p>{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="rounded px-1 font-medium underline underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        Dismiss
      </button>
    </div>
  );
}

export default function Toast() {
  const { toasts, dismissToast } = useTrip();

  if (toasts.length === 0) return null;

  return (
    <section
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-[60] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
    </section>
  );
}
