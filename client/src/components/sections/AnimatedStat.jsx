import { useEffect, useState } from "react";

/** Simple count‑up animation for a number */
export default function AnimatedStat({ label, target, suffix = "", duration = 1200 }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let start = null;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = timestamp - start;
      const percent = Math.min(progress / duration, 1);
      setValue(Math.round(percent * target));
      if (percent < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
    // reset on unmount
    return () => setValue(0);
  }, [target, duration]);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-night-ink-2">{label}</span>
        <span className="font-semibold text-paprika">{value}{suffix}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-paprika transition-all duration-500" style={{ width: `${(value / target) * 100}%` }} />
      </div>
    </div>
  );
}
