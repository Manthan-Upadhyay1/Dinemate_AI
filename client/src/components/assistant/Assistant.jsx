import {
  ArrowUp,
  Search,
  MapPin,
  MessageCircle,
  Mic,
  RotateCcw,
  Square,
  Star,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { API_URL } from "../../config";
import { useDemo } from "../../context/DemoContext";
import { searchRestaurants } from "../../services/placesService";

const KEY = "dinemate-assistant";
const SUGGESTIONS = [
  "Romantic Italian dinner in Mumbai for 2",
  "Cheap vegan food near me",
  "Family lunch in Bengaluru for 4",
];
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? { api: [], items: [] };
  } catch {
    return { api: [], items: [] };
  }
};
const getCoords = () =>
  new Promise((resolve, reject) =>
    navigator.geolocation
      ? navigator.geolocation.getCurrentPosition(
          (p) =>
            resolve({
              latitude: p.coords.latitude,
              longitude: p.coords.longitude,
            }),
          () => reject(new Error("Location permission was denied")),
        )
      : reject(new Error("Location is not supported in this browser")),
  );

/** Floating actions: the classic "Find restaurants" search and an "Ask AI" chat (Groq), which searches restaurants and reads/saves profiles. */
export default function Assistant() {
  const { openDemo } = useDemo();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState(load); // api = Claude transcript (sent back unchanged), items = what we render
  const [text, setText] = useState("");
  const [busy, setBusy] = useState("");
  const [listening, setListening] = useState(false);
  const abortRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage blocked */
    }
    endRef.current?.scrollIntoView({ block: "end" });
  }, [state, busy]);

  const add = (item) => setState((s) => ({ ...s, items: [...s.items, item] }));

  const post = async (api) => {
    const res = await fetch(`${API_URL}/assistant/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: api }),
      signal: abortRef.current.signal,
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok)
      throw new Error(body.message ?? `Assistant error ${res.status}`);
    return body;
  };

  const send = async (message) => {
    const q = message.trim();
    if (!q || busy) return;
    setText("");
    add({ role: "user", text: q });
    abortRef.current = new AbortController();
    let api = [...state.api, { role: "user", content: q }];
    try {
      setBusy("Thinking");
      let body = await post(api);
      // Run the browser-side tools Claude asked for, then continue the loop
      while (body.pending) {
        const results = [...body.partialResults];
        for (const call of body.pending) {
          const p = call.input;
          setBusy(
            `Searching ${p.use_current_location ? "near you" : `in ${p.destination}`}`,
          );
          try {
            const coords = p.use_current_location ? await getCoords() : {};
            const places = (await searchRestaurants({ ...p, ...coords })).sort(
              (a, b) => b.score - a.score,
            );
            add({ role: "places", places });
            results.push({
              role: "tool",
              tool_call_id: call.id,
              content: JSON.stringify(
                places.map(({ name, address, rating, score }) => ({
                  name,
                  address,
                  rating,
                  score,
                })),
              ),
            });
          } catch (e) {
            results.push({
              role: "tool",
              tool_call_id: call.id,
              content: `Error: ${e.message}`,
            });
          }
        }
        setBusy("Thinking");
        body = await post([...body.messages, ...results]);
      }
      api = body.messages;
      const last = api[api.length - 1];
      const reply =
        body.reply ??
        (last.content
          .filter?.((b) => b.type === "text")
          .map((b) => b.text)
          .join("\n") ||
          "Done.");
      setState((s) => ({
        api,
        items: [...s.items, { role: "assistant", text: reply }],
      }));
    } catch (e) {
      if (e.name !== "AbortError") add({ role: "error", text: e.message });
    } finally {
      setBusy("");
    }
  };

  const listen = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR)
      return add({
        role: "error",
        text: "Voice input is not supported in this browser",
      });
    const rec = new SR();
    rec.lang = "en-IN";
    rec.onresult = (e) => send(e.results[0][0].transcript);
    rec.onend = () => setListening(false);
    setListening(true);
    rec.start();
  };

  if (!open)
    return (
      <div className="fixed bottom-5 right-5 z-[90] flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={() => openDemo()}
          className="flex h-12 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-paper shadow-[0_12px_32px_rgb(30_14_10/0.3)] transition-[background-color,transform] duration-150 hover:bg-[#3a1d16] active:scale-95"
        >
          <Search size={18} strokeWidth={1.75} aria-hidden />
          Find restaurants
        </button>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-12 items-center gap-2 rounded-full bg-paprika px-5 text-sm font-medium text-paper shadow-[0_12px_32px_rgb(30_14_10/0.3)] transition-[background-color,transform] duration-150 hover:bg-paprika-deep active:scale-95"
        >
          <MessageCircle size={18} strokeWidth={1.75} aria-hidden />
          Ask AI
        </button>
      </div>
    );

  return (
    <section
      aria-label="DineMate assistant"
      className="rise-in fixed inset-0 z-[90] flex flex-col bg-paper sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[640px] sm:max-h-[calc(100vh-2.5rem)] sm:w-[400px] sm:overflow-hidden sm:rounded-[24px] sm:border sm:border-line sm:shadow-[0_24px_64px_rgb(30_14_10/0.3)]"
    >
      <header className="flex items-center justify-between bg-night px-4 py-3 text-night-ink">
        <div>
          <p className="logo-type text-lg leading-none">DineMate</p>
          <p className="mt-1 text-xs text-night-ink-2">
            Restaurant assistant · powered by Groq
          </p>
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            aria-label="New chat"
            onClick={() => setState({ api: [], items: [] })}
            className="rounded-full p-2 hover:bg-night-raised"
          >
            <RotateCcw size={18} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setOpen(false)}
            className="rounded-full p-2 hover:bg-night-raised"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
        {!state.items.length && (
          <div>
            <p className="display text-[28px] text-ink">
              Where are you eating?
            </p>
            <p className="mt-2 text-sm text-ink-2">
              Tell me the city, food and mood. I can also use your saved
              profiles or save a new one.
            </p>
            <div className="mt-4 flex flex-col items-start gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="rounded-full border border-ink/20 px-3 py-1.5 text-left text-[13px] text-ink hover:bg-ink/[0.05]"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {state.items.map((m, i) =>
          m.role === "places" ? (
            <ol key={i} className="space-y-2">
              {m.places.slice(0, 5).map((p, r) => (
                <li
                  key={p.id}
                  className="rounded-2xl border border-line bg-card p-3"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-paprika">
                      {r + 1}. {p.name}
                    </p>
                    <span className="num shrink-0 text-sm font-semibold text-ink">
                      {p.score}%
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1 truncate text-xs text-ink-2">
                    <MapPin size={12} strokeWidth={1.5} aria-hidden />{" "}
                    {p.address}
                  </p>
                  <p className="mt-1 flex items-center gap-3 text-xs text-ink-3">
                    <span className="flex items-center gap-1">
                      <Star size={12} strokeWidth={1.5} aria-hidden />
                      {p.rating}
                    </span>
                    {p.mapsUrl && (
                      <a
                        href={p.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                      >
                        Open in Maps
                      </a>
                    )}
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <p
              key={i}
              className={
                m.role === "user"
                  ? "ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-paprika px-3.5 py-2 text-sm text-paper"
                  : m.role === "error"
                    ? "w-fit max-w-[85%] rounded-2xl bg-bad-soft px-3.5 py-2 text-sm text-bad"
                    : "w-fit max-w-[90%] whitespace-pre-line rounded-2xl rounded-bl-md bg-card px-3.5 py-2 text-sm leading-6 text-ink shadow-[0_1px_2px_rgb(30_14_10/0.06)]"
              }
            >
              {m.text.replace(/\*\*/g, "")}
            </p>
          ),
        )}
        {busy && <p className="text-xs text-ink-3">{busy}…</p>}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
        className="flex items-end gap-2 border-t border-line bg-card p-3"
      >
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) =>
            e.key === "Enter" && !e.shiftKey && (e.preventDefault(), send(text))
          }
          rows={1}
          placeholder="Ask for a restaurant"
          aria-label="Message"
          className="max-h-28 min-h-10 flex-1 resize-none rounded-2xl border border-line-strong bg-paper px-3 py-2 text-sm outline-none focus:border-ink/40"
        />
        <button
          type="button"
          onClick={listen}
          aria-label="Speak"
          className={`flex h-10 w-10 items-center justify-center rounded-full ${listening ? "bg-paprika text-paper" : "text-ink-2 hover:bg-raised"}`}
        >
          <Mic size={18} strokeWidth={1.5} />
        </button>
        {busy ? (
          <button
            type="button"
            onClick={() => abortRef.current?.abort()}
            aria-label="Stop"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-paper"
          >
            <Square size={14} fill="currentColor" />
          </button>
        ) : (
          <button
            type="submit"
            aria-label="Send"
            disabled={!text.trim()}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-paprika text-paper disabled:opacity-40"
          >
            <ArrowUp size={18} strokeWidth={2} />
          </button>
        )}
      </form>
    </section>
  );
}
