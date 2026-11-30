import { cx } from "../../utils/helpers";
import { labelClasses } from "./Field";

/**
 * Real <input type="radio"> elements styled as a segmented control.
 * The radio is visually hidden but stays keyboard and screen-reader accessible.
 */
export default function RadioGroup({ legend, name, options, value, onChange, error, columns }) {
  return (
    <fieldset>
      <legend className={labelClasses}>{legend}</legend>
      <div className={cx("rounded-[22px] bg-raised p-1", columns ? `grid gap-1 ${columns}` : "flex flex-wrap gap-1")}>
        {options.map((option) => (
          <label key={option.value || "any"} className={cx("cursor-pointer", !columns && "flex-1")}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={onChange}
              className="peer sr-only"
            />
            <span
              className={cx(
                "flex h-8 items-center justify-center whitespace-nowrap rounded-full px-3 text-[13px] font-medium text-ink-2",
                "transition-[background-color,color,box-shadow] duration-150 hover:text-ink",
                "peer-checked:bg-paprika peer-checked:text-paper",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-paprika",
              )}
            >
              {option.label}
            </span>
          </label>
        ))}
      </div>
      {error && <p className="mt-1.5 text-xs text-bad">{error}</p>}
    </fieldset>
  );
}
