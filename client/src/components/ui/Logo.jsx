import { cx } from "../../utils/helpers";

/** DineMate wordmark: a wide serif in maroon (cream on dark). */
export default function Logo({ tone = "light", className }) {
  const dark = tone === "dark";
  return (
    <a
      href="#home"
      className={cx("logo-type inline-block text-[22px] leading-none", dark ? "text-night-ink" : "text-paprika", className)}
      aria-label="DineMate AI, back to top"
    >
      DineMate<span className="ml-1.5 text-[0.62em] align-[0.28em]">AI</span>
    </a>
  );
}
