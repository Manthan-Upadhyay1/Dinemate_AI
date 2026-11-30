import { MapPin, Star } from "lucide-react";
import { useDemo } from "../../context/DemoContext";
import { useProfilesContext } from "../../context/ProfilesContext";
import { EXAMPLE_MATCH } from "../../data/content";
import {
  AMBIENCE_OPTIONS,
  BUDGET_OPTIONS,
  CUISINE_OPTIONS,
  DIETARY_OPTIONS,
  labelFor,
} from "../../data/options";
import { photo } from "../../data/photos";
import { formatDate } from "../../utils/helpers";
import Button from "../ui/Button";
import { Leader } from "../ui/Icons";

const SAMPLE = {
  profileName: "Weekend family brunch",
  destination: "Bengaluru, India",
  cuisine: "Indian",
  budget: "moderate",
  dietary: "vegetarian",
  groupSize: "4",
  ambience: "Family",
};

/** Left card: the newest real saved profile (or a labelled sample). */
function ProfileCard() {
  const { profiles, status } = useProfilesContext();
  const live = status === "ready" && profiles.length > 0;
  const p = live ? profiles[0] : SAMPLE;
  const rows = [
    ["Cuisine", p.cuisine ? labelFor(CUISINE_OPTIONS, p.cuisine) : "Any"],
    ["Budget", p.budget ? labelFor(BUDGET_OPTIONS, p.budget) : "Any"],
    [
      "Diet",
      p.dietary ? labelFor(DIETARY_OPTIONS, p.dietary) : "No preference",
    ],
    ["Table for", p.groupSize || "–"],
    ["Ambience", p.ambience ? labelFor(AMBIENCE_OPTIONS, p.ambience) : "Any"],
  ];
  return (
    <article className="w-full max-w-[300px] rounded-2xl bg-card p-5 shadow-[0_18px_40px_rgb(30_14_10/0.22)]">
      <p className="text-[11px] text-ink-3">
        {live
          ? `Your newest profile · ${formatDate(p.updatedAt)}`
          : "Sample profile"}
      </p>
      <h3 className="display mt-3 text-[26px] text-ink">“{p.profileName}”</h3>
      <p className="mt-1 flex items-center gap-1 text-xs text-ink-2">
        <MapPin size={12} strokeWidth={1.5} aria-hidden />
        {p.destination}
      </p>
      <div className="mt-4 space-y-1.5 border-t border-ink/10 pt-4 text-xs text-ink-2">
        {rows.map(([label, value]) => (
          <Leader
            key={label}
            label={label}
            value={value}
            valueClassName="font-medium text-ink"
          />
        ))}
      </div>
    </article>
  );
}

/** Right card: what one ranked result looks like (an example, labelled). */
function MatchCard() {
  const m = EXAMPLE_MATCH;
  return (
    <article className="w-full max-w-[280px] rounded-2xl bg-card p-5 shadow-[0_18px_40px_rgb(30_14_10/0.22)]">
      <p className="flex items-center gap-1 text-xs font-semibold text-paprika">
        <Star size={13} strokeWidth={0} fill="currentColor" aria-hidden />
        <span className="num">{m.rating}</span>
        <span className="font-normal text-ink-3">on Google</span>
      </p>
      <h3 className="display mt-3 text-[24px] text-ink">
        “{m.name}, a {m.score}% match for date night.”
      </h3>
      <div className="mt-4 flex items-center gap-2.5 border-t border-ink/10 pt-4">
        <span className="display flex h-9 w-9 items-center justify-center rounded-full bg-paprika text-[15px] text-paper">
          1
        </span>
        <p className="text-xs leading-4 text-ink-2">
          Example result
          <br />
          {m.area} · {m.rating} on Google
        </p>
      </div>
    </article>
  );
}

/** The Ambra testimonial band, rebuilt with real product cards instead of invented quotes. */
export default function About() {
  const { openDemo } = useDemo();
  const kitchen = photo("fireKitchen", 2000, 1100);

  return (
    <section id="about" className="bg-paper py-20 sm:py-28">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <h2
          data-reveal-up
          className="display text-center text-[40px] text-ink sm:text-[52px] lg:text-[56px]"
        >
          Right restaurant,
          <br />
          right moment.
        </h2>

        <div
          data-image-reveal
          className="relative mt-12 overflow-hidden rounded-[28px]"
        >
          <img
            src={kitchen.src}
            alt={kitchen.alt}
            loading="lazy"
            width="2000"
            height="1100"
            className="photo absolute inset-0 h-full"
          />
          <div
            className="absolute inset-0 bg-[linear-gradient(90deg,rgb(30_14_10/0.35),transparent_45%,transparent_60%,rgb(30_14_10/0.3))]"
            aria-hidden
          />
          <div className="relative flex min-h-[560px] flex-col justify-between gap-6 p-5 sm:p-8 md:flex-row md:items-start lg:min-h-[600px] lg:p-10">
            <div data-float-left>
              <ProfileCard />
            </div>
            <div data-float-right className="md:self-end">
              <MatchCard />
            </div>
          </div>
        </div>

        <div
          data-reveal-up
          className="mt-10 flex flex-col items-center gap-5 text-center"
        >
          <p className="max-w-md text-[15px] leading-7 text-ink-2">
            Whether it is a date night, a family lunch, a business dinner or a quick solo bite —
            set your preferences once and DineMate matches the right restaurant to your mood every time.
          </p>
          <Button onClick={() => openDemo()}>Find a restaurant</Button>
        </div>
      </div>
    </section>
  );
}
