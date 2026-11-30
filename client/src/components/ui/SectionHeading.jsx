import { cx } from "../../utils/helpers";

/** Condensed uppercase headline + optional intro, used at the top of each section. */
export default function SectionHeading({ title, description, tone = "light", align = "left", className, as: Tag = "h2" }) {
  const dark = tone === "dark";
  return (
    <div data-reveal className={cx("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <Tag className={cx("display text-[40px] sm:text-[52px] lg:text-[56px]", dark ? "text-night-ink" : "text-ink")}>{title}</Tag>
      {description && (
        <p className={cx("mt-5 max-w-lg text-[15px] leading-7", dark ? "text-night-ink-2" : "text-ink-2", align === "center" && "mx-auto")}>
          {description}
        </p>
      )}
    </div>
  );
}
