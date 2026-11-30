import { cx } from "../../utils/helpers";

/** Shared look for inputs and selects. */
export const controlClasses = (hasError) =>
  cx(
    "block w-full rounded-xl border bg-card px-3 text-sm text-ink outline-none",
    "transition-[border-color,box-shadow] duration-150 placeholder:text-ink-3",
    "focus:border-ink/40 focus:shadow-[0_0_0_3px_rgb(30_14_10/0.08)]",
    hasError ? "border-bad/60" : "border-line-strong",
  );

export const labelClasses = "mb-2 block text-[13px] font-medium text-ink";

/** Label + control + hint / error wrapper. */
export default function Field({ label, htmlFor, error, hint, className, children }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className={labelClasses}>
          {label}
        </label>
      )}
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-ink-3">{hint}</p>}
      {error && (
        <p id={htmlFor ? `${htmlFor}-error` : undefined} className="mt-1.5 text-xs text-bad">
          {error}
        </p>
      )}
    </div>
  );
}
