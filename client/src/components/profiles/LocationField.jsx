import { Check, LoaderCircle, LocateFixed } from "lucide-react";
import { useEffect, useRef } from "react";
import { useGeolocation } from "../../hooks/useGeolocation";
import { cx } from "../../utils/helpers";
import { labelClasses } from "../ui/Field";

/**
 * "Use my current location" – shared by the profile form and the restaurant search.
 * Stores latitude/longitude through `onChange`.
 */
export default function LocationField({ latitude, longitude, onChange, label = "Location" }) {
  const geo = useGeolocation(onChange);
  const hasCoords = latitude != null && longitude != null;
  const failed = geo.status === "error" || geo.status === "unsupported";

  // When the form is reset or another profile is loaded, drop a stale "detected" state
  // (only on the change from "has coords" to "none", so an error message stays visible)
  const { reset } = geo;
  const hadCoords = useRef(hasCoords);
  useEffect(() => {
    if (hadCoords.current && !hasCoords) reset();
    hadCoords.current = hasCoords;
  }, [hasCoords, reset]);

  let text = "Use my current location";
  if (geo.status === "loading") text = "Finding you…";
  else if (hasCoords) text = `${Number(latitude).toFixed(4)}, ${Number(longitude).toFixed(4)}`;

  const Icon = geo.status === "loading" ? LoaderCircle : hasCoords ? Check : LocateFixed;

  return (
    <div>
      <span className={labelClasses}>{label}</span>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={geo.locate}
          disabled={geo.status === "loading"}
          className={cx(
            "flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border bg-card px-3 text-left text-sm",
            "transition-[border-color,background-color] duration-150 hover:bg-raised disabled:opacity-70",
            hasCoords ? "border-good/40 text-ink" : "border-line-strong text-ink-2",
          )}
        >
          <Icon
            size={16}
            strokeWidth={1.5}
            aria-hidden
            className={cx("shrink-0", geo.status === "loading" && "animate-spin", hasCoords ? "text-good" : "text-ink-3")}
          />
          <span className={cx("truncate", hasCoords && "num font-mono text-[13px]")}>{text}</span>
        </button>
        {hasCoords && (
          <button
            type="button"
            onClick={() => {
              geo.reset();
              onChange({ latitude: null, longitude: null });
            }}
            className="h-10 rounded-xl px-3 text-[13px] text-ink-2 transition-colors duration-150 hover:bg-raised hover:text-ink"
          >
            Clear
          </button>
        )}
      </div>
      {failed && <p className="mt-1.5 text-xs text-bad">{geo.message}</p>}
    </div>
  );
}
