import { ArrowRight, LoaderCircle } from "lucide-react";
import { cx } from "../../utils/helpers";

const VARIANTS = {
  // primary: maroon pill with cream text
  primary: "bg-paprika text-paper hover:bg-paprika-deep",
  dark: "bg-ink text-paper hover:bg-[#3a1d16]",
  secondary: "border border-ink/20 bg-transparent text-ink hover:border-ink/40 hover:bg-ink/[0.04]",
  ghost: "text-ink-2 hover:bg-ink/[0.05] hover:text-ink",
  danger: "bg-bad text-white hover:bg-[#962520]",
  "danger-ghost": "text-bad hover:bg-bad-soft",
  // on dark surfaces
  light: "bg-night-ink text-night hover:bg-white",
};

const SIZES = {
  sm: "h-8 px-3.5 text-[13px] rounded-full gap-1.5",
  md: "h-10 px-5 text-sm rounded-full gap-2",
  lg: "h-12 px-6 text-[15px] rounded-full gap-2",
};

/**
 * One button for the whole app. Renders an <a> when `href` is given,
 * otherwise a <button>. `arrow` adds a trailing arrow, `icon` a leading lucide icon.
 */
export default function Button({
  variant = "primary",
  size = "md",
  href,
  arrow = false,
  loading = false,
  icon: Icon,
  className,
  children,
  type = "button",
  disabled,
  ...rest
}) {
  const classes = cx(
    "group inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap font-medium",
    "transition-[background-color,color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]",
    "disabled:pointer-events-none disabled:opacity-55",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
  const iconSize = size === "sm" ? 14 : 16;

  const content = (
    <>
      {loading ? (
        <LoaderCircle size={iconSize} strokeWidth={1.75} className="animate-spin" aria-hidden />
      ) : (
        Icon && <Icon size={iconSize} strokeWidth={1.75} aria-hidden />
      )}
      {children}
      {arrow && !loading && (
        <ArrowRight
          size={iconSize}
          strokeWidth={1.75}
          aria-hidden
          className="transition-transform duration-150 group-hover:translate-x-0.5"
        />
      )}
    </>
  );

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }
  return (
    // `disabled` is set after the spread so `loading` always disables the button
    <button type={type} className={classes} {...rest} disabled={loading || disabled} aria-busy={loading || undefined}>
      {content}
    </button>
  );
}
