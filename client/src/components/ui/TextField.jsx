import { cx } from "../../utils/helpers";
import Field, { controlClasses } from "./Field";

/** Text <input> (or <textarea> when `multiline`). */
export default function TextField({ label, name, id = name, value, onChange, error, hint, multiline = false, className, ...rest }) {
  const Control = multiline ? "textarea" : "input";
  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} className={className}>
      <Control
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cx(controlClasses(error), multiline ? "min-h-[84px] resize-y py-2.5 leading-5" : "h-10")}
        {...(multiline ? { rows: 3 } : { type: "text" })}
        {...rest}
      />
    </Field>
  );
}
