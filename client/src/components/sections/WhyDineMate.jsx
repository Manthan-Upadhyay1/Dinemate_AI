import { Clock, Sparkles, TrendingUp } from "lucide-react";
import AnimatedStat from "./AnimatedStat";
import { useDemo } from "../../context/DemoContext";

/* ─── Static match data shown in the profile card ─────────────────── */
const MATCH_BARS = [
  { label: "Cuisine Match", pct: 94, color: "from-paprika to-orange-400" },
  { label: "Budget Match", pct: 89, color: "from-paprika to-amber-400" },
  { label: "Dietary Match", pct: 97, color: "from-paprika to-rose-400" },
  { label: "Mood & Occasion", pct: 92, color: "from-paprika to-orange-300" },
];

const TAGS = ["🍛 North Indian", "💰 Budget Friendly", "🌿 Vegetarian", "📍 Nearby"];

const BENEFITS = [
  {
    icon: Sparkles,
    title: "Recommendations that fit you",
    text: "Personalised results based on your cuisine, budget, dietary preference, occasion and group size.",
    bg: "bg-paprika-soft",
    iconColor: "text-paprika",
  },
  {
    icon: Clock,
    title: "Save valuable time",
    text: "Skip endless scrolling. Get a ranked shortlist of real restaurants in seconds — wherever you are.",
    bg: "bg-amber-50",
    iconColor: "text-amber-600",
  },
  {
    icon: TrendingUp,
    title: "Gets smarter every search",
    text: "The more you refine your profile, the more accurately DineMate matches your dining style.",
    bg: "bg-green-50",
    iconColor: "text-good",
  },
];

/* ─── Animated progress bar ───────────────────────────────────────── */
function MatchBar({ label, pct, color }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-night-ink-2">{label}</span>
        <span className="font-semibold text-paprika">{pct}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-1000 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/* ─── Benefit feature card ────────────────────────────────────────── */
function BenefitCard({ icon: Icon, title, text, bg, iconColor }) {
  return (
    <div className="group flex gap-4 rounded-2xl border border-line bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${bg}`}>
        <Icon size={18} className={iconColor} />
      </span>
      <div>
        <h3 className="text-[14px] font-semibold text-ink">{title}</h3>
        <p className="mt-1 text-[13px] leading-5 text-ink-2">{text}</p>
      </div>
    </div>
  );
}

function WhyDineMate() {
  const { openDemo } = useDemo();
  return (
    <section id="why-dinemate" className="relative overflow-hidden bg-paper py-24 sm:py-32">
      {/* ── Decorative background blobs ─────────────────────────── */}
      {/* Top-left warm radial glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 -top-40 h-[560px] w-[560px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgb(112 19 19 / 0.07) 0%, transparent 70%)",
        }}
      />
      {/* Bottom-right accent blob */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -right-32 h-[480px] w-[480px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgb(112 19 19 / 0.06) 0%, transparent 65%)",
        }}
      />
      {/* Faint grid lines pattern */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgb(30 14 10 / 0.025) 1px, transparent 1px), linear-gradient(90deg, rgb(30 14 10 / 0.025) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />
      {/* Decorative dashed arc top-right */}
      <svg
        aria-hidden
        className="pointer-events-none absolute right-0 top-0 w-72 opacity-20"
        viewBox="0 0 288 288"
        fill="none"
      >
        <circle cx="288" cy="0" r="200" stroke="#701313" strokeWidth="1" strokeDasharray="6 10" />
        <circle cx="288" cy="0" r="140" stroke="#701313" strokeWidth="0.6" strokeDasharray="4 8" />
      </svg>
      {/* Decorative dots bottom-left */}
      <svg
        aria-hidden
        className="pointer-events-none absolute bottom-12 left-8 opacity-15"
        width="120"
        height="120"
        viewBox="0 0 120 120"
      >
        {Array.from({ length: 5 }).map((_, row) =>
          Array.from({ length: 5 }).map((_, col) => (
            <circle
              key={`${row}-${col}`}
              cx={col * 24 + 8}
              cy={row * 24 + 8}
              r="2.5"
              fill="#701313"
            />
          ))
        )}
      </svg>

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        {/* ── Top badge + heading ──────────────────────────────── */}
        <div data-reveal-up className="mb-16 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-paprika/25 bg-paprika-soft px-4 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-paprika">
            <Sparkles size={12} />
            Why DineMate?
          </span>
          <h2 className="display mt-5 text-[40px] text-ink sm:text-[52px] lg:text-[60px]">
            Less searching. <span className="text-paprika">More enjoying.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-[15px] leading-7 text-ink-2">
            DineMate AI takes the guesswork out of restaurant discovery so you can spend less time searching and more time experiencing great food — wherever your journey takes you.
          </p>
        </div>

        {/* ── Two-column layout ────────────────────────────────── */}
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          {/* LEFT — dark profile card */}
          <div data-image-reveal className="relative">
            {/* Outer glow ring */}
            <div
              aria-hidden
              className="absolute -inset-4 rounded-[36px] opacity-30"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 50%, rgb(112 19 19 / 0.25) 0%, transparent 70%)",
              }}
            />

            <div className="relative overflow-hidden rounded-[28px] bg-night p-6 shadow-[0_32px_80px_rgb(30_14_10/0.25)] sm:p-8">
              {/* Card header */}
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-widest text-night-ink-3">
                    Your dining profile
                  </p>
                  <h3 className="display mt-1 text-[22px] text-night-ink">
                    Your Preferences
                  </h3>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-paprika shadow-lg">
                  <Sparkles size={16} className="text-paper" />
                </span>
              </div>

              {/* Match bars */}
              <div data-stagger-group className="space-y-4">
                {MATCH_BARS.map((bar) => (
                  <div key={bar.label} data-stagger-item>
                    <AnimatedStat label={bar.label} target={bar.pct} suffix="%" />
                  </div>
                ))}
              </div>

              {/* Preference tags */}
              <div className="mt-6 flex flex-wrap gap-2">
                {TAGS.map((tag) => (
                  <span key={tag} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-night-ink-2">
                    {tag}
                  </span>
                ))}
              </div>

              {/* AI ready badge */}
              <div className="mt-6 flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-good">
                  <svg viewBox="0 0 16 16" className="h-4 w-4 fill-paper">
                    <path d="M6.5 11.5 3 8l1.4-1.4 2.1 2.1 4.6-4.6L12.5 5.5z" />
                  </svg>
                </span>
                <div>
                  <p className="text-[12px] font-semibold text-night-ink">AI profile ready</p>
                  <p className="text-[11px] text-night-ink-3">Personalisation active</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT — headline + feature cards */}
          <div className="flex flex-col gap-6">
            <div data-reveal-up>
              <h3 className="display text-[32px] text-ink sm:text-[38px] lg:text-[42px]">
                A smarter way to discover restaurants.
              </h3>
              <p className="mt-4 text-[14px] leading-6 text-ink-2">
                DineMate combines your preferences with your destination to create restaurant recommendations that actually make sense for your mood, occasion and budget.
              </p>
            </div>

            <div data-stagger-group className="mt-2 flex flex-col gap-4">
              {BENEFITS.map((b) => (
                <div key={b.title} data-stagger-item>
                  <BenefitCard {...b} />
                </div>
              ))}
            </div>

            <div data-reveal-up className="mt-2">
              <button
                type="button"
                onClick={openDemo}
                className="inline-flex items-center gap-2 rounded-full bg-paprika px-6 py-3 text-[13px] font-semibold text-paper shadow-md transition-all duration-200 hover:bg-paprika-deep hover:shadow-lg active:scale-95"
              >
                <Sparkles size={14} />
                Try it now — it's free
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default WhyDineMate;
