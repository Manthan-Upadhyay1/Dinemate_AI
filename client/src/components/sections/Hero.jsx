import { ArrowUpRight, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { useDemo } from "../../context/DemoContext";
import { photo } from "../../data/photos";
import { cx } from "../../utils/helpers";
import Button from "../ui/Button";

const HERO_SLIDES = [
  { key: "heroRoom", caption: "Casual brunch · Bengaluru" },
  { key: "rooftop", caption: "Romantic rooftop · Mumbai" },
  { key: "barRoom", caption: "Evening lounge · Delhi" },
  { key: "dimRoom", caption: "Fine dining · Jaipur" },
];

/** Small green leaf set inline with the headline */
function LeafMark({ className }) {
  return (
    <svg viewBox="0 0 64 48" className={className} aria-hidden>
      <path d="M4 40C10 14 30 4 60 6c-2 26-20 40-46 36" fill="#3f6a2a" />
      <path
        d="M60 6C42 16 24 28 4 40"
        fill="none"
        stroke="#2c4d1c"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M22 30c6-1 13 0 19 3M33 21c5 0 10 1 15 4"
        fill="none"
        stroke="#2c4d1c"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Hero() {
  const { openDemo } = useDemo();
  const pill = photo("heroPill", 360, 200);
  const slides = HERO_SLIDES.map((s) => ({ ...s, ...photo(s.key, 2000, 900) }));

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Auto-advance the hero dining room carousel unless paused by hover/focus
  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  const prevSlide = () => setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const nextSlide = () => setIndex((prev) => (prev + 1) % slides.length);

  return (
    <section id="home" className="bg-paper pt-16">
      <div className="mx-auto max-w-[1280px] px-4 pb-8 pt-10 sm:px-6 lg:px-10 lg:pt-14">
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto] lg:gap-12">
          {/* two lines like a menu header: text + photo pill, then leaf + text (decorations hide on phones) */}
          <h1 className="display text-[44px] text-ink sm:text-[72px] lg:text-[84px] xl:text-[92px]">
            <span data-hero-line className="flex items-center gap-x-[0.16em] sm:whitespace-nowrap">
              Any restaurant,
              <img
                data-hero-pill
                src={pill.src}
                alt=""
                width="180"
                height="100"
                fetchPriority="high"
                className="hidden h-[0.78em] w-[1.45em] shrink-0 rounded-full object-cover sm:block"
              />
            </span>
            <span data-hero-line className="flex items-center gap-x-[0.12em] sm:whitespace-nowrap sm:pl-[0.3em]">
              <LeafMark data-hero-leaf className="hidden h-[0.6em] w-auto shrink-0 -rotate-6 sm:block" />
              any mood, any moment.
            </span>
          </h1>

          <div
            data-hero-aside
            className="flex max-w-[260px] flex-col items-start gap-5 lg:items-end lg:pb-3 lg:text-right"
          >
            <p className="text-[13px] leading-5 text-ink-2">
              Tell us your mood, occasion, budget and dietary needs.
              DineMate finds the perfect restaurant and ranks it just for you.
            </p>
            {/* <Button onClick={() => openDemo()}>Find my table</Button> */}
          </div>
        </div>

        {/* Hero image carousel with bottom-left inverted cutout */}
        <div
          data-hero-media
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="relative mt-8 lg:mt-10"
        >
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-raised sm:aspect-[16/8] sm:rounded-[34px] lg:aspect-[16/7]">
            <div data-hero-parallax className="absolute inset-0 h-full w-full">
              {slides.map((slide, i) => {
                const active = i === index;
                return (
                  <img
                    key={slide.key}
                    src={slide.src}
                    alt={slide.alt}
                    width="2000"
                    height="900"
                    fetchPriority={i === 0 ? "high" : "auto"}
                    className={cx(
                      "photo absolute inset-0 h-full w-full transition-all duration-[1100ms] ease-out",
                      active ? "scale-100 opacity-100" : "scale-105 opacity-0 pointer-events-none",
                    )}
                  />
                );
              })}
            </div>

            {/* Subtle dark bottom-right gradient so carousel controls stay legible */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink/35 to-transparent"
              aria-hidden
            />

            {/* Carousel controls (bottom-right) */}
            <div className="absolute bottom-3.5 right-3.5 z-10 flex items-center gap-2 rounded-full bg-paper/90 px-2.5 py-1.5 shadow-sm backdrop-blur-md sm:bottom-5 sm:right-5">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous restaurant atmosphere"
                className="flex h-6 w-6 items-center justify-center rounded-full text-ink transition-colors hover:bg-paprika hover:text-paper"
              >
                <ChevronLeft size={14} strokeWidth={2} />
              </button>

              <div className="flex items-center gap-1.5 px-1" role="tablist" aria-label="Choose hero slide">
                {slides.map((slide, i) => (
                  <button
                    key={slide.key}
                    type="button"
                    role="tab"
                    aria-selected={i === index}
                    aria-label={slide.caption}
                    onClick={() => setIndex(i)}
                    className={cx(
                      "h-1.5 rounded-full transition-all duration-300",
                      i === index ? "w-5 bg-paprika" : "w-1.5 bg-ink/25 hover:bg-ink/50",
                    )}
                  />
                ))}
              </div>

              <span className="hidden font-mono text-[11px] text-ink-2 sm:inline pr-1">
                {slides[index].caption}
              </span>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next restaurant atmosphere"
                className="flex h-6 w-6 items-center justify-center rounded-full text-ink transition-colors hover:bg-paprika hover:text-paper"
              >
                <ChevronRight size={14} strokeWidth={2} />
              </button>
            </div>
          </div>

          <div className="hero-cutout absolute bottom-0 left-0 z-10 rounded-tr-[28px] bg-paper pr-3 pt-3 sm:rounded-tr-[36px] sm:pr-4 sm:pt-4">
            <button
              type="button"
              onClick={() => openDemo()}
              className="group flex items-center gap-3.5 rounded-full bg-paprika py-2.5 pl-2.5 pr-6 text-left shadow-[0_10px_28px_rgb(30_14_10/0.16)] transition-colors duration-150 hover:bg-paprika-deep sm:gap-4 sm:py-3 sm:pl-3 sm:pr-7"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper text-paprika sm:h-11 sm:w-11">
                <MapPin size={20} strokeWidth={1.75} aria-hidden />
              </span>
              <span>
                <span className="flex items-center gap-1.5 text-[16px] font-semibold text-paper sm:text-[18px]">
                  Find restaurants nearby
                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.75}
                    className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </span>
                <span className="mt-0.5 block text-xs text-paper/85">
                  Any mood · any occasion · ranked for you
                </span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
