import { ArrowUpRight, Check, MapPin, Sparkles, Star } from "lucide-react";
import { useState } from "react";
import { cx } from "../../utils/helpers";

/** One restaurant result, ranked by ML suitability or preference match score. */
export default function RestaurantCard({ place, rank, onMarkVisited }) {
  const top = rank === 1;
  const displayScore = place.mlScore ?? place.score;
  const [ratingOpen, setRatingOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [visited, setVisited] = useState(false);

  const handleRate = async (stars) => {
    if (!onMarkVisited || saving) return;
    setSaving(true);
    try {
      await onMarkVisited(place, stars);
      setVisited(true);
      setRatingOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <li
      className="rise-in flex items-start gap-4 border-b border-line py-4 last:border-b-0"
      style={{ animationDelay: `${Math.min(rank - 1, 5) * 50}ms` }}
    >
      <span className="w-5 shrink-0 pt-0.5 font-mono text-xs text-ink-3">{rank}</span>

      <div className="min-w-0 flex-1">
        <div className="leader">
          <h4 className={cx("min-w-0 truncate text-[15px]", top ? "font-medium text-ink" : "text-ink")}>{place.name}</h4>
          <span className="leader-dots text-ink" aria-hidden />
          <span className={cx("num shrink-0 font-mono text-sm", top ? "text-paprika" : "text-ink-2")}>
            {displayScore}%
            <span className="sr-only"> match</span>
          </span>
        </div>

        <p className="mt-1 flex items-start gap-1.5 text-[13px] leading-5 text-ink-2">
          <MapPin size={13} strokeWidth={1.5} className="mt-[3px] shrink-0 text-ink-3" aria-hidden />
          <span className="line-clamp-2">{place.address}</span>
        </p>

        {Array.isArray(place.reasons) && place.reasons.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {place.reasons.map((reason) => (
              <span
                key={reason}
                className="inline-flex items-center gap-1 rounded-full bg-paprika-soft/70 px-2 py-0.5 text-[11px] font-medium text-paprika"
              >
                <Sparkles size={10} strokeWidth={1.75} aria-hidden />
                {reason}
              </span>
            ))}
          </div>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-ink-3">
          <span className="inline-flex items-center gap-1">
            <Star size={12} strokeWidth={1.5} aria-hidden />
            <span className="num">{place.rating}</span>
          </span>
          {place.distanceKm != null && <span className="num">{place.distanceKm} km away</span>}
          {place.mapsUrl && (
            <a
              href={place.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-ink-2 underline decoration-line-strong underline-offset-2 transition-colors duration-150 hover:text-ink"
            >
              Open in Google Maps
              <ArrowUpRight size={12} strokeWidth={1.5} aria-hidden />
            </a>
          )}

          {onMarkVisited && (
            <span className="ml-auto">
              {visited ? (
                <span className="inline-flex items-center gap-1 font-medium text-good">
                  <Check size={12} strokeWidth={2} /> Saved to visits
                </span>
              ) : ratingOpen ? (
                <span className="inline-flex items-center gap-1">
                  <span className="text-ink-2">Rate:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      disabled={saving}
                      onClick={() => handleRate(star)}
                      className="rounded px-1.5 py-0.5 font-mono text-[11px] text-paprika hover:bg-paprika-soft transition-colors"
                      title={`Rate ${star} stars`}
                    >
                      {star}★
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setRatingOpen(false)}
                    className="ml-1 text-ink-3 hover:text-ink"
                  >
                    Cancel
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setRatingOpen(true)}
                  className="text-ink-2 underline decoration-line-strong underline-offset-2 hover:text-paprika transition-colors"
                >
                  Mark visited
                </button>
              )}
            </span>
          )}
        </div>
      </div>
    </li>
  );
}
