import { LoaderCircle, Search, X } from "lucide-react";

/** Live search box – sends a debounced search to the API as you type. */
export default function SearchBar({ value, onChange, busy }) {
  return (
    <div className="relative">
      {busy ? (
        <LoaderCircle size={16} strokeWidth={1.5} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 animate-spin text-ink-3" aria-hidden />
      ) : (
        <Search size={16} strokeWidth={1.5} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden />
      )}
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search profiles"
        aria-label="Search profiles by name, city, cuisine, diet or notes"
        className="h-10 w-full rounded-xl border border-line-strong bg-card pl-9 pr-10 text-sm text-ink outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-ink-3 focus:border-ink/40 focus:shadow-[0_0_0_3px_rgb(30_14_10/0.08)] [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-ink-3 transition-colors duration-150 hover:bg-raised hover:text-ink"
        >
          <X size={14} strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}
