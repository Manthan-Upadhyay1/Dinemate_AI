import { cx } from "../../utils/helpers";

/** Signature menu row: label ........ value */
export function Leader({ label, value, className, valueClassName }) {
  return (
    <div className={cx("leader", className)}>
      <span className="min-w-0 truncate">{label}</span>
      <span className="leader-dots" aria-hidden />
      <span className={cx("num shrink-0", valueClassName)}>{value}</span>
    </div>
  );
}

/** Icon box with a fixed width so labels line up. lucide icon, 16px, 1.5 stroke. */
export function IconBox({ icon: Icon, className }) {
  return (
    <span className={cx("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-raised text-ink-2", className)}>
      <Icon size={16} strokeWidth={1.5} aria-hidden />
    </span>
  );
}
