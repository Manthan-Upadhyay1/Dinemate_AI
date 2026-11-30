import { MapPin, Pencil, Trash2 } from "lucide-react";
import { AMBIENCE_OPTIONS, BUDGET_OPTIONS, DIETARY_OPTIONS, labelFor } from "../../data/options";
import { cx, formatDate } from "../../utils/helpers";
import Button from "../ui/Button";
import Chip from "../ui/Chip";

/** READ view of one record, with its update and delete actions. */
export default function ProfileCard({ profile, isEditing, onEdit, onDelete, onFind }) {
  const hasLocation = profile.latitude != null && profile.longitude != null;
  const tags = [
    profile.cuisine,
    profile.budget && labelFor(BUDGET_OPTIONS, profile.budget),
    profile.dietary && labelFor(DIETARY_OPTIONS, profile.dietary),
    profile.ambience && labelFor(AMBIENCE_OPTIONS, profile.ambience),
  ].filter(Boolean);

  return (
    <article
      className={cx(
        "rise-in flex flex-col rounded-[20px] border bg-card p-5 transition-[border-color,box-shadow] duration-150",
        isEditing
          ? "border-ink/40 shadow-[0_0_0_3px_rgb(30_14_10/0.06)]"
          : "border-line shadow-[0_1px_2px_rgb(30_14_10/0.05)] hover:border-line-strong",
      )}
    >
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-paprika">{profile.profileName}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-2">
            <MapPin size={14} strokeWidth={1.5} className="shrink-0 text-ink-3" aria-hidden />
            <span className="truncate">{profile.destination}</span>
          </p>
        </div>
        <p className="shrink-0 text-right font-mono text-xs leading-5 text-ink-3">
          Table for
          <span className="display num mt-1 block text-[28px] text-ink">{profile.groupSize}</span>
        </p>
      </header>

      {tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <Chip key={tag}>{tag}</Chip>
          ))}
        </div>
      )}

      {profile.notes && <p className="mt-4 line-clamp-2 text-sm leading-6 text-ink-2">{profile.notes}</p>}

      <p className="mt-4 font-mono text-[11px] text-ink-3">
        {isEditing ? "Editing now" : hasLocation ? "Location saved" : "No location saved"} · Updated {formatDate(profile.updatedAt)}
      </p>

      <div className="mt-auto pt-4">
      <div className="flex items-center gap-1 border-t border-line pt-4">
        <Button variant="secondary" size="sm" onClick={() => onFind(profile)} arrow className="mr-auto">
          Find restaurants
        </Button>
        <Button variant="ghost" size="sm" icon={Pencil} onClick={() => onEdit(profile)} aria-label={`Edit ${profile.profileName}`}>
          Edit
        </Button>
        {/* <Button
        //   variant="danger-ghost"
        //   size="sm"
        //   icon={Trash2}
        //   onClick={() => onDelete(profile)}
        //   aria-label={`Delete ${profile.profileName}`}
        // >
        //   <span className="sr-only sm:not-sr-only">Delete</span>
        // </Button> */}
      </div>
      </div>
    </article>
  );
}
