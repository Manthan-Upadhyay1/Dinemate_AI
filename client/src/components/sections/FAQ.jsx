import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const FAQ_ITEMS = [
  {
    question: "How does DineMate personalize my results?",
    answer: "We combine your saved preferences (cuisine, budget, diet, mood, group size) with your current location to rank real Google Places restaurants that best match every criterion.",
  },
  {
    question: "Do I need an account?",
    answer: "You can browse anonymously, but creating a profile lets you save your preferences and reuse them across devices.",
  },
  {
    question: "Can I search for a city I haven’t visited yet?",
    answer: "Yes – just type any city name and DineMate will show you top matches before you even arrive.",
  },
  {
    question: "Is my data safe?",
    answer: "All profiles are stored securely in MongoDB with encryption at rest, and we never share your personal preferences with third parties.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);
  return (
    <section className="bg-paper py-20" id="faq">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <h2 className="display text-center text-[40px] text-ink sm:text-[52px] lg:text-[60px]">Frequently asked questions</h2>
        <dl className="mt-12 space-y-4 max-w-3xl mx-auto">
          {FAQ_ITEMS.map((item, i) => (
            <div key={i} className="border-b border-ink/10 py-4">
              <dt className="flex items-center justify-between cursor-pointer" onClick={() => setOpenIndex(openIndex === i ? null : i)}>
                <span className="text-[15px] font-medium text-ink">{item.question}</span>
                {openIndex === i ? <ChevronUp size={16} className="text-ink-2" /> : <ChevronDown size={16} className="text-ink-2" />}
              </dt>
              {openIndex === i && (
                <dd className="mt-2 text-[13px] text-ink-2 leading-5">{item.answer}</dd>
              )}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
