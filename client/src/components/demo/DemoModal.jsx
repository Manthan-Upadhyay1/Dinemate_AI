import { Sparkles, X } from "lucide-react";
import { useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useDemo } from "../../context/DemoContext";
import { useProfilesContext } from "../../context/ProfilesContext";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { hasCoords, searchRestaurants } from "../../services/placesService";
import { recommendApi } from "../../services/recommendApi";
import { visitApi } from "../../services/visitApi";
import LocationField from "../profiles/LocationField";
import PreferenceFields from "../profiles/PreferenceFields";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import SelectField from "../ui/SelectField";
import TextField from "../ui/TextField";
import RestaurantCard from "./RestaurantCard";

// Same localStorage key as the Part 1 demo, so the last search is restored
const SAVED_KEY = "dinematePreferences";

const EMPTY_PREFS = {
  destination: "",
  cuisine: "",
  budget: "",
  dietary: "",
  groupSize: "",
  ambience: "",
  latitude: null,
  longitude: null,
};

const fromSaved = (saved) => ({
  ...EMPTY_PREFS,
  destination: saved.destination ?? "",
  cuisine: saved.cuisine ?? "",
  budget: saved.budget ?? "",
  dietary: saved.dietary ?? "",
  groupSize: saved.groupSize ?? "",
  ambience: saved.ambience ?? "",
  latitude: saved.location?.latitude ?? null,
  longitude: saved.location?.longitude ?? null,
});

const fromProfile = (profile) => ({
  destination: profile.destination ?? "",
  cuisine: profile.cuisine ?? "",
  budget: profile.budget ?? "",
  dietary: profile.dietary ?? "",
  groupSize: profile.groupSize ?? "",
  ambience: profile.ambience ?? "",
  latitude: profile.latitude ?? null,
  longitude: profile.longitude ?? null,
});

export default function DemoModal() {
  const { profile: initialProfile, closeDemo } = useDemo();
  const { profiles } = useProfilesContext();
  const { user } = useAuth();
  const [saved, setSaved] = useLocalStorage(SAVED_KEY, null);

  // Opened from a profile card → pre-fill from it; otherwise restore the last search
  const [prefs, setPrefs] = useState(() =>
    initialProfile ? fromProfile(initialProfile) : saved ? fromSaved(saved) : EMPTY_PREFS,
  );
  const [profileId, setProfileId] = useState(initialProfile ? String(initialProfile.id) : "");
  const [searching, setSearching] = useState(false);
  const [notice, setNotice] = useState("");
  const [results, setResults] = useState(null); // { places, where, mlUsed, visitCount } | null
  const resultsRef = useRef(null);
  const requestId = useRef(0);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setPrefs((prev) => ({ ...prev, [name]: value }));
    if (notice) setNotice("");
  };

  const handleProfilePick = (event) => {
    const id = event.target.value;
    setProfileId(id);
    const match = profiles.find((p) => String(p.id) === id);
    if (match) setPrefs(fromProfile(match));
  };

  const handleMarkVisited = async (place, userRating) => {
    await visitApi.create({
      userId: user?.id || null,
      placeId: place.id,
      restaurantName: place.name,
      address: place.address,
      cuisine: place.inferredCuisine || place.cuisine || prefs.cuisine || "",
      budget: prefs.budget || "",
      priceLevel: place.priceLevel || "",
      dietary: prefs.dietary || "",
      ambience: prefs.ambience || "",
      googleRating: Number(place.rating) || 4.0,
      userRating,
      latitude: place.latitude ?? null,
      longitude: place.longitude ?? null,
    });
  };

  const handleFind = async (event) => {
    event.preventDefault();
    if (searching) return;

    // 1. Remember the latest preferences for next time
    setSaved({
      location: { latitude: prefs.latitude, longitude: prefs.longitude },
      destination: prefs.destination,
      cuisine: prefs.cuisine,
      budget: prefs.budget,
      dietary: prefs.dietary,
      groupSize: prefs.groupSize,
      ambience: prefs.ambience,
    });

    // 2. Need somewhere to search: GPS coordinates or a city name
    if (!hasCoords(prefs) && !prefs.destination.trim()) {
      setNotice("Use your current location or type a city to search in");
      return;
    }

    // 3. Search (ignore a slow answer if a newer search has started)
    const id = ++requestId.current;
    setNotice("");
    setSearching(true);
    try {
      const places = await searchRestaurants({ ...prefs, destination: prefs.destination.trim() });
      if (id !== requestId.current) return;
      if (!places.length) {
        setResults(null);
        setNotice("No restaurants found for these preferences. Try fewer filters or another area.");
        return;
      }

      // 4. Score candidates with our Python scikit-learn ML model based on past visits
      let ranked = [...places].sort((a, b) => b.score - a.score);
      let mlUsed = false;
      let visitCount = 0;

      try {
        const userLocation = hasCoords(prefs)
          ? { latitude: Number(prefs.latitude), longitude: Number(prefs.longitude) }
          : null;
        const mlRes = await recommendApi.predict({
          userId: user?.id,
          userLocation,
          candidates: places,
          preferences: prefs,
        });
        if (id !== requestId.current) return;
        if (Array.isArray(mlRes?.predictions) && mlRes.predictions.length) {
          ranked = mlRes.predictions;
          mlUsed = true;
          visitCount = mlRes.modelInfo?.visitCount ?? 0;
        }
      } catch {
        // Fallback smoothly to client preference scoring if ML endpoint is unreachable
      }

      setResults({
        places: ranked,
        where: hasCoords(prefs) ? "near you" : `in ${prefs.destination.trim()}`,
        mlUsed,
        visitCount,
      });

      // On narrow screens the results sit below the form
      requestAnimationFrame(() => {
        if (window.matchMedia("(max-width: 1023px)").matches) {
          resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    } catch (error) {
      if (id !== requestId.current) return;
      console.error("Google Places error:", error);
      setNotice(`Could not search restaurants. ${error.message ?? ""}`.trim());
    } finally {
      if (id === requestId.current) setSearching(false);
    }
  };

  const profileOptions = [
    { value: "", label: "Choose a saved profile" },
    ...profiles.map((p) => ({ value: String(p.id), label: `${p.profileName} · ${p.destination}` })),
  ];

  return (
    <Modal onClose={closeDemo} labelledBy="demo-title" panelClassName="max-w-[1080px]">
      <div className="overflow-hidden rounded-2xl border border-line bg-paper shadow-[0_24px_64px_-12px_rgb(30_14_10/0.3)]">
        <div className="flex items-center justify-between border-b border-line bg-card px-5 py-4 sm:px-6">
          <div>
            <h2 id="demo-title" className="text-base font-medium text-ink">
              Find restaurants
            </h2>
            <p className="mt-0.5 text-[13px] text-ink-3">Ranked by ML from your past visits & preferences</p>
          </div>
          <button
            type="button"
            onClick={closeDemo}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-3 transition-colors duration-150 hover:bg-raised hover:text-ink"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        <div className="grid lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)]">
          {/* ---------- Preferences ---------- */}
          <form onSubmit={handleFind} noValidate className="space-y-5 border-b border-line bg-card p-5 sm:p-6 lg:border-b-0 lg:border-r">
            {profiles.length > 0 && (
              <SelectField
                label="Start from a saved profile"
                name="savedProfile"
                id="dm-savedProfile"
                value={profileId}
                onChange={handleProfilePick}
                options={profileOptions}
              />
            )}

            <div className="grid gap-4">
              <LocationField
                latitude={prefs.latitude}
                longitude={prefs.longitude}
                onChange={(coords) => {
                  setPrefs((prev) => ({ ...prev, ...coords }));
                  setNotice("");
                }}
              />
              <TextField
                label="Or a city"
                name="destination"
                id="dm-destination"
                value={prefs.destination}
                onChange={handleChange}
                placeholder="Mumbai, India"
                autoComplete="off"
                hint={hasCoords(prefs) ? "Your location is used first" : undefined}
              />
            </div>

            <PreferenceFields values={prefs} onChange={handleChange} idPrefix="dm-" />

            {notice && (
              <p role="alert" className="rounded-xl bg-paprika-soft px-3 py-2.5 text-sm text-paprika-deep">
                {notice}
              </p>
            )}

            <Button type="submit" size="lg" loading={searching} arrow className="w-full" data-autofocus>
              {searching ? "Searching" : "Find restaurants"}
            </Button>
          </form>

          {/* ---------- Results ---------- */}
          <div ref={resultsRef} className="min-w-0 scroll-mt-4 p-5 sm:p-6" aria-live="polite">
            {results ? (
              <>
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="display text-[34px] text-ink">Your matches</h3>
                  <p className="inline-flex items-center gap-1 font-mono text-xs text-paprika">
                    {results.mlUsed && <Sparkles size={12} aria-hidden />}
                    {results.mlUsed ? "ML Suitability" : "Score"}
                  </p>
                </div>
                <p className="mt-1 text-sm text-ink-2">
                  <span className="num">{results.places.length}</span> restaurants {results.where}
                  {results.mlUsed && results.visitCount > 0 && (
                    <span className="ml-2 text-xs text-ink-3">
                      · personalized from {results.visitCount} visited {results.visitCount === 1 ? "place" : "places"}
                    </span>
                  )}
                </p>
                <ol className="mt-4 border-t border-line">
                  {results.places.map((place, i) => (
                    <RestaurantCard key={place.id} place={place} rank={i + 1} onMarkVisited={handleMarkVisited} />
                  ))}
                </ol>
                <p className="mt-4 font-mono text-[11px] leading-5 text-ink-3">
                  {results.mlUsed
                    ? "Predicted by our scikit-learn Gradient Boosting model using your previously visited restaurants, cuisine affinity, TF-IDF similarity, price tier, rating, and distance."
                    : "Score combines the Google rating with how many of your preferences were used, plus a bonus when the price band matches."}
                </p>
              </>
            ) : (
              <div className="flex h-full min-h-[280px] flex-col justify-center rounded-xl border border-dashed border-line-strong p-8 text-center">
                <p className="display text-[28px] text-ink">{searching ? "Looking around you" : "Your matches appear here"}</p>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-ink-2">
                  {searching
                    ? "Searching nearby restaurants and running ML suitability predictions"
                    : "Set where you are and what you feel like, then search"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
