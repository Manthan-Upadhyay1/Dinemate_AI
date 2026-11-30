import { cx } from "../../utils/helpers";

const TONES = {
  neutral: "bg-raised text-ink-2",
  accent: "bg-paprika-soft text-paprika-deep",
  good: "bg-good-soft text-good",
  outline: "border border-line-strong text-ink-2",
  dark: "bg-night-raised text-night-ink-2",
};

/** Small tag. */
export default function Chip({ tone = "neutral", className, children }) {
  return (
    <span className={cx("inline-flex h-6 items-center rounded-full px-2.5 text-xs font-medium", TONES[tone], className)}>
      {children}
    </span>
  );
}
