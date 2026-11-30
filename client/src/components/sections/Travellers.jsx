import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { TRAVELLERS } from "../../data/content";
import { photo } from "../../data/photos";
import { cx } from "../../utils/helpers";

function RailButton({ dir, disabled, onClick }) {
  const Icon = dir === "prev" ? ArrowLeft : ArrowRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === "prev" ? "Previous" : "Next"}
      className={cx(
        "flex h-11 w-11 items-center justify-center rounded-full transition-[background-color,color,transform] duration-150 active:scale-95",
        disabled ? "cursor-default bg-ink/10 text-ink/40" : "bg-ink text-paper hover:bg-paprika",
      )}
    >
      <Icon size={18} strokeWidth={1.75} aria-hidden />
    </button>
  );
}

/**
 * Interactive image carousel slider for traveller dining styles:
 * supports prev/next buttons, pagination dots, drag-to-scroll, and optional auto-slide.
 */
export default function Travellers() {
  const railRef = useRef(null);
  const dragState = useRef({ down: false, startX: 0, scrollLeft: 0 });
  const [edges, setEdges] = useState({ start: true, end: false });
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [hovered, setHovered] = useState(false);

  const measure = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    setEdges({
      start: rail.scrollLeft < 4,
      end: rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4,
    });

    const card = rail.firstElementChild;
    if (card) {
      const step = card.getBoundingClientRect().width + 20;
      const idx = Math.round(rail.scrollLeft / step);
      setActiveIndex(Math.max(0, Math.min(idx, TRAVELLERS.length - 1)));
    }
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const scrollToIndex = useCallback((idx) => {
    const rail = railRef.current;
    const card = rail?.firstElementChild;
    if (!rail || !card) return;
    const step = card.getBoundingClientRect().width + 20;
    rail.scrollTo({ left: idx * step, behavior: "smooth" });
  }, []);

  const scrollByCard = useCallback(
    (dir) => {
      const rail = railRef.current;
      const card = rail?.firstElementChild;
      if (!card) return;
      const step = card.getBoundingClientRect().width + 20;
      rail.scrollBy({ left: dir * step, behavior: "smooth" });
    },
    [],
  );

  // Gentle auto-advance every 4s unless paused or hovered
  useEffect(() => {
    if (!autoPlay || hovered) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = setInterval(() => {
      const rail = railRef.current;
      if (!rail) return;
      const atEnd = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 8;
      if (atEnd) {
        rail.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        scrollByCard(1);
      }
    }, 4000);

    return () => clearInterval(timer);
  }, [autoPlay, hovered, scrollByCard]);

  // Desktop click-and-drag scrolling
  const onMouseDown = (e) => {
    const rail = railRef.current;
    if (!rail) return;
    dragState.current = { down: true, startX: e.pageX - rail.offsetLeft, scrollLeft: rail.scrollLeft };
  };
  const onMouseMove = (e) => {
    if (!dragState.current.down || !railRef.current) return;
    e.preventDefault();
    const x = e.pageX - railRef.current.offsetLeft;
    const walk = (x - dragState.current.startX) * 1.25;
    railRef.current.scrollLeft = dragState.current.scrollLeft - walk;
  };
  const endDrag = () => {
    dragState.current.down = false;
  };

  return (
    <section
      id="travellers"
      className="overflow-hidden bg-paper py-20 sm:py-28"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        endDrag();
      }}
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 data-reveal-up className="display text-[40px] text-ink sm:text-[52px] lg:text-[56px]">
            A vibe for
            <br />
            every occasion.
          </h2>
          <div className="flex shrink-0 items-center gap-2 pb-1">
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              aria-label={autoPlay ? "Pause carousel" : "Play carousel"}
              className="flex h-11 items-center gap-1.5 rounded-full border border-line-strong bg-card px-3.5 text-xs font-medium text-ink-2 transition-colors hover:border-paprika hover:text-paprika"
            >
              {autoPlay ? <Pause size={13} /> : <Play size={13} />}
              <span className="hidden sm:inline">{autoPlay ? "Auto" : "Paused"}</span>
            </button>
            <RailButton dir="prev" disabled={edges.start} onClick={() => scrollByCard(-1)} />
            <RailButton dir="next" disabled={edges.end} onClick={() => scrollByCard(1)} />
          </div>
        </div>

        <ul
          ref={railRef}
          data-stagger-group
          onScroll={measure}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={endDrag}
          className="rail -mr-4 mt-10 flex cursor-grab select-none gap-5 overflow-x-auto pr-4 active:cursor-grabbing sm:-mr-6 sm:pr-6 lg:-mr-10 lg:pr-10"
          aria-label="Traveller types"
        >
          {TRAVELLERS.map((t, idx) => {
            const img = photo(t.photo, 640, 640);
            return (
              <li
                key={t.title}
                data-stagger-item
                className="group w-[72%] shrink-0 sm:w-[44%] lg:w-[calc((100%-60px)/4.3)]"
              >
                <div className="relative overflow-hidden rounded-[20px] bg-raised shadow-[0_6px_20px_rgb(30_14_10/0.06)]">
                  <img
                    src={img.src}
                    alt={img.alt}
                    loading="lazy"
                    draggable="false"
                    width="640"
                    height="640"
                    className="photo aspect-[5/4] transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-paper/90 px-2.5 py-0.5 font-mono text-[11px] font-medium text-ink backdrop-blur-sm">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-4 text-[15px] font-semibold text-paprika transition-colors group-hover:text-paprika-deep">
                  {t.title}
                </h3>
                <p className="mt-1 max-w-[260px] text-[13px] leading-5 text-ink-2">{t.text}</p>
              </li>
            );
          })}
        </ul>

        {/* Slider dots & counter */}
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-line pt-4">
          <div className="flex items-center gap-2" role="tablist" aria-label="Carousel slides">
            {TRAVELLERS.map((t, idx) => (
              <button
                key={t.title}
                type="button"
                role="tab"
                aria-selected={activeIndex === idx}
                aria-label={`Go to ${t.title}`}
                onClick={() => scrollToIndex(idx)}
                className={cx(
                  "h-2 rounded-full transition-all duration-300",
                  activeIndex === idx ? "w-7 bg-paprika" : "w-2 bg-ink/20 hover:bg-ink/40",
                )}
              />
            ))}
          </div>
          <p className="font-mono text-xs text-ink-3">
            <span className="text-ink font-medium">{String(activeIndex + 1).padStart(2, "0")}</span> /{" "}
            {String(TRAVELLERS.length).padStart(2, "0")}
          </p>
        </div>
      </div>
    </section>
  );
}
