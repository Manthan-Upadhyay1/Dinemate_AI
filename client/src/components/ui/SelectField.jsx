import { ChevronDown } from "lucide-react";
import { cx } from "../../utils/helpers";
import Field, { controlClasses } from "./Field";

/** Dropdown driven by an `options` array of { value, label }. */
export default function SelectField({ label, name, id = name, value, onChange, options, error, className }) {
  return (
    <Field label={label} htmlFor={id} error={error} className={className}>
      <div className="relative">
        <select
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          className={cx(controlClasses(error), "h-10 cursor-pointer appearance-none pr-9")}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          strokeWidth={1.5}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-3"
          aria-hidden
        />
      </div>
    </Field>
  );
}
