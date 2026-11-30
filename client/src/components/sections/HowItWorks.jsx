import { ListOrdered, LocateFixed, Map, SlidersHorizontal } from "lucide-react";
import { STEPS } from "../../data/content";
import { photo } from "../../data/photos";

const ICONS = { ListOrdered, LocateFixed, Map, SlidersHorizontal };

/** The Ambra "Our environment" layout: copy and list, a tall photo, then the title and a small photo. */
export default function HowItWorks() {
  const tall = photo("barRoom", 900, 1000);
  const small = photo("dimRoom", 700, 440);

  return (
    <section id="how-it-works" className="bg-paper py-20 sm:py-28">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,4fr)_minmax(0,3fr)] lg:gap-10 lg:px-10">
        {/* title + small photo: first on small screens, right column on desktop */}
        <div className="order-first flex flex-col justify-between gap-10 lg:order-3">
          <h2 data-reveal-up className="display text-[40px] text-ink sm:text-[52px] lg:text-[56px]">
            How it
            <br />
            works.
          </h2>
          <div data-image-reveal className="hidden overflow-hidden rounded-[20px] lg:block">
            <img src={small.src} alt={small.alt} loading="lazy" width="700" height="440" className="photo aspect-[16/10]" />
          </div>
        </div>

        <div className="flex flex-col justify-between gap-10 lg:order-1">
          <p data-reveal-up className="max-w-[300px] text-[13px] leading-6 text-ink-2">
            Four simple steps between craving something and sitting at the perfect table — for any restaurant, any mood, any occasion.
          </p>
          <ol data-stagger-group className="space-y-5">
            {STEPS.map((step, i) => {
              const Icon = ICONS[step.icon];
              return (
                <li key={step.title} data-stagger-item className="flex gap-3">
                  <Icon size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-paprika" aria-hidden />
                  <div>
                    <h3 className="text-[13px] font-semibold text-ink">
                      <span className="num mr-1.5 text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                      {step.title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-ink-2">{step.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div data-image-reveal className="overflow-hidden rounded-[24px] lg:order-2">
          <img src={tall.src} alt={tall.alt} loading="lazy" width="900" height="1000" className="photo aspect-[4/5]" />
        </div>      </div>
    </section>
  );
}
