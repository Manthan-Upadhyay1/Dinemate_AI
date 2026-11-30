import { useEffect, useRef } from "react";
import { cx } from "../../utils/helpers";

/**
 * Accessible modal shell: Esc closes, a click on the backdrop closes,
 * page scroll is locked while open, focus moves in and returns on close.
 */
export default function Modal({ onClose, labelledBy, children, panelClassName }) {
  const panelRef = useRef(null);
  // Keep the latest onClose without re-running the effect on every render
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    const previous = document.activeElement;
    const onKey = (event) => event.key === "Escape" && closeRef.current();
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    panelRef.current?.querySelector("[data-autofocus]")?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      previous?.focus?.({ preventScroll: true });
    };
  }, []);

  const onBackdrop = (event) => event.target === event.currentTarget && closeRef.current();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      onMouseDown={onBackdrop}
      className="fade-in fixed inset-0 z-[100] overflow-y-auto bg-[rgb(22_21_19/0.45)] px-4 py-6 sm:py-10"
    >
      <div className="flex min-h-full items-center justify-center" onMouseDown={onBackdrop}>
        <div ref={panelRef} className={cx("rise-in relative w-full", panelClassName)}>
          {children}
        </div>
      </div>
    </div>
  );
}
