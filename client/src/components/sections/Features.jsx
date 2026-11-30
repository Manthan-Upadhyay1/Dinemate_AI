import { useDemo } from "../../context/DemoContext";
import {
  AMBIENCE_OPTIONS,
  CUISINE_OPTIONS,
  DIETARY_OPTIONS,
} from "../../data/options";
import { photo } from "../../data/photos";
import Button from "../ui/Button";
import SectionHeading from "../ui/SectionHeading";

const real = (options) => options.filter((o) => o.value).map((o) => o.label);

// Each row is one preference the search really uses, set like a menu: dish, description, price
const PREFERENCES = [
  {
    photo: "spread",
    title: "Budget",
    text: "₹300 – ₹700 · ₹700 – ₹1500 · ₹1500+",
    spec: "3 bands",
  },
  {
    photo: "pizza",
    title: "Cuisine",
    text: real(CUISINE_OPTIONS).join(" · "),
    spec: "5 kinds",
  },
  {
    photo: "bowl",
    title: "Dietary needs",
    text: real(DIETARY_OPTIONS).join(" · "),
    spec: "3 diets",
  },
  {
    photo: "groupTable",
    title: "Group size",
    text: "A table for 1, 2, 4 or 6 and more",
    spec: "1 – 6+",
  },
  {
    photo: "plated",
    title: "Ambience",
    text: real(AMBIENCE_OPTIONS).join(" · "),
    spec: "4 moods",
  },
  {
    photo: "rooftop",
    title: "Location",
    text: "Your position, or any city by name",
    spec: "5 km",
  },
];

export default function Features() {
  const { openDemo } = useDemo();
  const chef = photo("chef", 1000, 1100);

  return (
    <section id="features" className="bg-paper py-20 sm:py-28">
      <div className="mx-auto grid max-w-[1280px] gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-10">
        <div>
          <div data-reveal-up>
            <SectionHeading
              title={
                <>
                  Match your meal
                  <br />
                  to your moment.
                </>
              }
            />
          </div>

          <ul data-stagger-group className="mt-10 lg:max-w-[460px]">
            {PREFERENCES.map((p) => {
              const thumb = photo(p.photo, 112, 112);
              return (
                <li
                  key={p.title}
                  data-stagger-item
                  className="group flex items-center gap-4 border-b border-ink/12 py-4 transition-colors duration-150 last:border-b-0"
                >
                  <img
                    src={thumb.src}
                    alt=""
                    loading="lazy"
                    width="56"
                    height="56"
                    className="h-12 w-12 shrink-0 rounded-full object-cover ring-4 ring-raised transition-transform duration-300 group-hover:scale-110"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[15px] font-semibold text-paprika">
                      {p.title}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-ink-2">
                      {p.text}
                    </p>
                  </div>
                  <p className="num shrink-0 text-[13px] font-semibold text-ink">
                    {p.spec}
                  </p>
                </li>
              );
            })}
          </ul>

          <div data-reveal-up>
            <Button onClick={() => openDemo()} className="mt-8">
              Try a search
            </Button>
          </div>
        </div>

        <div data-image-reveal className="overflow-hidden rounded-[28px] lg:mt-2">
          <img
            src={chef.src}
            alt={chef.alt}
            loading="lazy"
            width="1000"
            height="1100"
            className="photo aspect-[4/5] lg:aspect-auto lg:h-full"
          />
        </div>
      </div>
    </section>
  );
}
