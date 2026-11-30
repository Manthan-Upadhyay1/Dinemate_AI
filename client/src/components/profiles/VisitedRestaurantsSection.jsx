import { Brain, History, LocateFixed, MapPin, Plus, Sparkles, Star, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AMBIENCE_OPTIONS, BUDGET_OPTIONS, CUISINE_OPTIONS, DIETARY_OPTIONS } from "../../data/options";
import { useGeolocation } from "../../hooks/useGeolocation";
import { getSampleCandidates, hasCoords, searchRestaurants } from "../../services/placesService";
import { recommendApi } from "../../services/recommendApi";
import { visitApi } from "../../services/visitApi";
import RestaurantCard from "../demo/RestaurantCard";
import { cx, formatDate } from "../../utils/helpers";

const EMPTY_VISIT = {
  restaurantName: "",
  address: "",
  cuisine: "Indian",
  budget: "moderate",
  dietary: "",
  ambience: "Casual",
  userRating: "5",
  notes: "",
};

/**
 * Displays the user's previously visited restaurants (stored in MongoDB)
 * and runs the scikit-learn ML model to predict the best nearby restaurants.
 */
export default function VisitedRestaurantsSection({ user, onToast }) {
  const [visits, setVisits] = useState([]);
  const [loadingVisits, setLoadingVisits] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState(EMPTY_VISIT);
  const [saving, setSaving] = useState(false);

  const [city, setCity] = useState("Bengaluru, India");
  const [coords, setCoords] = useState({ latitude: null, longitude: null });
  const { locating, error: geoError, locate } = useGeolocation((pos) => setCoords(pos));

  const [predicting, setPredicting] = useState(false);
  const [predictionError, setPredictionError] = useState("");
  const [mlResult, setMlResult] = useState(null); // { predictions, modelInfo, visitSummary, source }
  const [metrics, setMetrics] = useState(null);

  const loadVisits = useCallback(async () => {
    setLoadingVisits(true);
    try {
      const rows = await visitApi.getAll(user?.id ? { userId: user.id } : undefined);
      setVisits(rows);
    } catch (err) {
      onToast?.(err.message);
    } finally {
      setLoadingVisits(false);
    }
  }, [user?.id, onToast]);

  useEffect(() => {
    loadVisits();
    recommendApi.getMetrics().then(setMetrics).catch(() => {});
  }, [loadVisits]);

  const handleAddVisit = async (e) => {
    e.preventDefault();
    if (!form.restaurantName.trim() || saving) return;
    setSaving(true);
    try {
      const created = await visitApi.create({
        userId: user?.id || null,
        restaurantName: form.restaurantName.trim(),
        address: form.address.trim(),
        cuisine: form.cuisine,
        budget: form.budget,
        dietary: form.dietary,
        ambience: form.ambience,
        userRating: Number(form.userRating),
        notes: form.notes.trim(),
      });
      setVisits((prev) => [created, ...prev]);
      setForm(EMPTY_VISIT);
      setShowAddForm(false);
      onToast?.(`Added ${created.restaurantName} to your visit history`);
    } catch (err) {
      onToast?.(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteVisit = async (visit) => {
    try {
      await visitApi.remove(visit.id);
      setVisits((prev) => prev.filter((v) => v.id !== visit.id));
      onToast?.(`Removed ${visit.restaurantName}`);
    } catch (err) {
      onToast?.(err.message);
    }
  };

  const runMlPrediction = async () => {
    if (predicting) return;
    setPredicting(true);
    setPredictionError("");

    try {
      const userLocation = hasCoords(coords) ? coords : { latitude: 12.9716, longitude: 77.5946 };

      // Fetch real nearby Google Places if configured; otherwise fall back to rich local candidates
      let candidates = [];
      let source = "sample";
      try {
        const googlePlaces = await searchRestaurants({
          destination: city.trim() || "Bengaluru, India",
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
        if (googlePlaces.length) {
          candidates = googlePlaces;
          source = "google";
        }
      } catch {
        // No Google Maps key or offline → use sample nearby candidates around Bengaluru
      }

      if (!candidates.length) {
        candidates = getSampleCandidates();
        source = "sample";
      }

      const data = await recommendApi.predict({
        userId: user?.id,
        userLocation,
        candidates,
        visits,
      });

      setMlResult({ ...data, source });
    } catch (err) {
      setPredictionError(err.message);
    } finally {
      setPredicting(false);
    }
  };

  return (
    <section className="mt-14 border-t border-line pt-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
            <Brain size={18} strokeWidth={1.6} className="text-paprika" />
            ML Restaurant Predictor &amp; Visit History
          </h2>
          <p className="mt-1 text-sm text-ink-2">
            Log restaurants you have visited so our scikit-learn model can predict the best places around you.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-line bg-card px-4 py-2 text-sm font-medium text-ink hover:border-paprika hover:text-paprika transition-colors"
        >
          <Plus size={15} /> {showAddForm ? "Close form" : "Log visited restaurant"}
        </button>
      </div>

      {/* ---- Model status strip ---- */}
      {metrics && (
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-line bg-raised/60 px-4 py-2.5 text-xs text-ink-2">
          <span className="font-medium text-ink">{metrics.model}</span>
          <span>Accuracy: <strong className="num text-paprika">{Math.round(metrics.accuracy * 100)}%</strong></span>
          <span>ROC-AUC: <strong className="num">{metrics.roc_auc}</strong></span>
          <span>Trained on <strong className="num">{metrics.samples}</strong> dining interactions</span>
        </div>
      )}

      {/* ---- Add Visit Form ---- */}
      {showAddForm && (
        <form
          onSubmit={handleAddVisit}
          className="mt-5 rounded-2xl border border-line bg-card p-5 shadow-[0_1px_2px_rgb(30_14_10/0.05)]"
        >
          <h3 className="text-base font-medium text-ink mb-4">Add a previously visited restaurant</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-ink-3 mb-1">Restaurant name *</label>
              <input
                required
                value={form.restaurantName}
                onChange={(e) => setForm((p) => ({ ...p, restaurantName: e.target.value }))}
                placeholder="e.g. Saffron Terrace"
                className="w-full rounded-xl border border-line bg-raised px-3 py-2 text-sm text-ink outline-none focus:border-paprika"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-3 mb-1">Area / City</label>
              <input
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                placeholder="e.g. Indiranagar, Bengaluru"
                className="w-full rounded-xl border border-line bg-raised px-3 py-2 text-sm text-ink outline-none focus:border-paprika"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-3 mb-1">Your rating (1–5) *</label>
              <select
                value={form.userRating}
                onChange={(e) => setForm((p) => ({ ...p, userRating: e.target.value }))}
                className="w-full rounded-xl border border-line bg-raised px-3 py-2 text-sm text-ink outline-none focus:border-paprika"
              >
                <option value="5">5 ★ — Loved it</option>
                <option value="4">4 ★ — Really good</option>
                <option value="3">3 ★ — Okay</option>
                <option value="2">2 ★ — Not for me</option>
                <option value="1">1 ★ — Avoid</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-3 mb-1">Cuisine</label>
              <select
                value={form.cuisine}
                onChange={(e) => setForm((p) => ({ ...p, cuisine: e.target.value }))}
                className="w-full rounded-xl border border-line bg-raised px-3 py-2 text-sm text-ink outline-none focus:border-paprika"
              >
                {CUISINE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-3 mb-1">Price tier</label>
              <select
                value={form.budget}
                onChange={(e) => setForm((p) => ({ ...p, budget: e.target.value }))}
                className="w-full rounded-xl border border-line bg-raised px-3 py-2 text-sm text-ink outline-none focus:border-paprika"
              >
                {BUDGET_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-3 mb-1">Ambience</label>
              <select
                value={form.ambience}
                onChange={(e) => setForm((p) => ({ ...p, ambience: e.target.value }))}
                className="w-full rounded-xl border border-line bg-raised px-3 py-2 text-sm text-ink outline-none focus:border-paprika"
              >
                {AMBIENCE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-3 mb-1">Dietary</label>
              <select
                value={form.dietary}
                onChange={(e) => setForm((p) => ({ ...p, dietary: e.target.value }))}
                className="w-full rounded-xl border border-line bg-raised px-3 py-2 text-sm text-ink outline-none focus:border-paprika"
              >
                {DIETARY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-ink-3 mb-1">Notes (what you ordered / liked)</label>
              <input
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                placeholder="e.g. Great dum biryani and calm rooftop seating"
                className="w-full rounded-xl border border-line bg-raised px-3 py-2 text-sm text-ink outline-none focus:border-paprika"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-xl px-4 py-2 text-sm text-ink-2 hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-paprika px-4 py-2 text-sm font-medium text-paper hover:bg-paprika-deep disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save visit"}
            </button>
          </div>
        </form>
      )}

      {/* ---- Two-column grid: Visit history (left) & ML predictions (right) ---- */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start">
        {/* Left: Previously Visited Restaurants */}
        <div className="rounded-2xl border border-line bg-card p-5 shadow-[0_1px_2px_rgb(30_14_10/0.05)]">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <History size={15} className="text-paprika" />
              Previously visited ({visits.length})
            </h3>
          </div>

          {loadingVisits ? (
            <div className="mt-4 space-y-3">
              {[0, 1, 2].map((i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
            </div>
          ) : visits.length === 0 ? (
            <p className="mt-4 text-sm text-ink-2">
              No visits logged yet. Log 2–3 restaurants you liked (or disliked!) to train your personal ML recommendations.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {visits.map((v) => (
                <li key={v.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{v.restaurantName}</p>
                    <p className="mt-0.5 text-xs text-ink-3">
                      {[v.cuisine, v.budget, v.ambience].filter(Boolean).join(" · ") || "Restaurant"}
                      {v.address ? ` · ${v.address}` : ""}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 font-mono text-xs text-paprika">
                      <Star size={11} fill="currentColor" /> {v.userRating}/5
                      <span className="text-ink-3 ml-2">{formatDate(v.visitedAt || v.createdAt)}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteVisit(v)}
                    aria-label={`Remove ${v.restaurantName}`}
                    className="rounded-lg p-1.5 text-ink-3 hover:bg-bad-soft hover:text-bad transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right: Predict Best Suitable Restaurants Around User */}
        <div className="rounded-2xl border border-line bg-card p-5 shadow-[0_1px_2px_rgb(30_14_10/0.05)]">
          <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="block text-xs font-medium text-ink-3 mb-1">Your area or city</label>
              <div className="flex gap-2">
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bengaluru, India"
                  className="w-full rounded-xl border border-line bg-raised px-3 py-2 text-sm text-ink outline-none focus:border-paprika"
                />
                <button
                  type="button"
                  onClick={locate}
                  disabled={locating}
                  title="Use my GPS coordinates"
                  className={cx(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors",
                    hasCoords(coords)
                      ? "border-good/40 bg-good-soft text-good"
                      : "border-line bg-raised text-ink-2 hover:text-ink",
                  )}
                >
                  <LocateFixed size={14} />
                  {locating ? "Locating…" : hasCoords(coords) ? "GPS Ready" : "Use GPS"}
                </button>
              </div>
              {geoError && <p className="mt-1 text-xs text-bad">{geoError}</p>}
            </div>

            <button
              type="button"
              onClick={runMlPrediction}
              disabled={predicting}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-paprika px-5 py-2.5 text-sm font-medium text-paper hover:bg-paprika-deep disabled:opacity-60 transition-colors"
            >
              <Sparkles size={15} />
              {predicting ? "Predicting…" : "Predict Best Restaurants"}
            </button>
          </div>

          {predictionError && (
            <p role="alert" className="mt-4 rounded-xl bg-bad-soft px-3 py-2.5 text-sm text-bad">
              {predictionError}
            </p>
          )}

          {mlResult ? (
            <div className="mt-5">
              {/* Learned taste summary */}
              {mlResult.visitSummary && (
                <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl bg-raised px-3.5 py-2.5 text-xs text-ink-2">
                  <MapPin size={13} className="text-paprika" />
                  <span>
                    {mlResult.visitSummary.totalVisits > 0 ? (
                      <>
                        Learned from <strong className="text-ink">{mlResult.visitSummary.totalVisits}</strong> past visits:
                        {mlResult.visitSummary.topCuisine && (
                          <> top cuisine <strong className="text-paprika">{mlResult.visitSummary.topCuisine}</strong></>
                        )}
                        {mlResult.visitSummary.preferredBudget && (
                          <>, budget <strong className="text-ink">{mlResult.visitSummary.preferredBudget}</strong></>
                        )}
                        {mlResult.visitSummary.avgRating && (
                          <>, avg rating <strong className="text-ink">{mlResult.visitSummary.avgRating}★</strong></>
                        )}
                      </>
                    ) : (
                      "No past visits yet — ranking by rating & proximity. Log a visit on the left to personalize!"
                    )}
                  </span>
                </div>
              )}

              <ol className="border-t border-line">
                {mlResult.predictions.map((place, idx) => (
                  <RestaurantCard key={place.id} place={place} rank={idx + 1} />
                ))}
              </ol>
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-dashed border-line-strong p-8 text-center">
              <p className="text-sm font-medium text-ink">Ready to predict your next meal</p>
              <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-ink-2">
                Click <strong>Predict Best Restaurants</strong> to score nearby restaurants using your past visits, TF-IDF similarity, price preference, and distance.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
