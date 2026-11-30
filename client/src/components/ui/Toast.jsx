import { Check, CircleAlert } from "lucide-react";
import { useEffect } from "react";

/** Auto-dismissing feedback message (create / update / delete confirmations). */
export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDismiss, 3500);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[110] flex justify-center px-4" aria-live="polite">
      {toast && (
        <div
          role="status"
          className="rise-in pointer-events-auto flex max-w-md items-center gap-3 rounded-xl bg-night px-4 py-3 text-sm text-night-ink shadow-[0_8px_24px_rgb(0_0_0/0.16)]"
        >
          {toast.type === "error" ? (
            <CircleAlert size={16} strokeWidth={1.75} className="shrink-0 text-[#e5484d]" aria-hidden />
          ) : (
            <Check size={16} strokeWidth={1.75} className="shrink-0 text-[#4cc38a]" aria-hidden />
          )}
          <span className="min-w-0">{toast.message}</span>
        </div>
      )}
    </div>
  );
}
