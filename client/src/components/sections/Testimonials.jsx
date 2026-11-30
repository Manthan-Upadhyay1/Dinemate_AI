import { UserCheck, Star, Quote } from "lucide-react";

const TESTIMONIALS = [
  {
    quote: "I finally have a dinner plan for every mood – no more endless scrolling!",
    name: "Aisha, Bangalore",
    rating: 5,
  },
  {
    quote: "The budget filter saved us ₹‑200 on our weekend brunch.",
    name: "Rohit, Delhi",
    rating: 4,
  },
  {
    quote: "Perfect for business trips – I found a quiet place near my hotel.",
    name: "Leila, Mumbai",
    rating: 5,
  },
];

export default function Testimonials() {
  return (
    <section className="bg-paper py-20" id="testimonials">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <h2 className="display text-center text-[40px] text-ink sm:text-[52px] lg:text-[60px]">What people say</h2>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className="rounded-2xl bg-card p-6 shadow-sm">
              <blockquote className="text-[15px] leading-6 text-ink-2">“{t.quote}”</blockquote>
              <div className="mt-4 flex items-center justify-between text-sm text-ink-3">
                <span>{t.name}</span>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      size={14}
                      className={idx < t.rating ? "text-paprika" : "text-ink-3"}
                      fill={idx < t.rating ? "currentColor" : "none"}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
