import { GOOGLE_MAPS_API_KEY } from "../config";

/* ------------------------------------------------------------------
   Google Places (New) – the same search the Part 1 demo performed.
   The Maps script is loaded lazily, the first time a search happens,
   instead of on every page load.
------------------------------------------------------------------- */
let mapsPromise = null;

function loadGoogleMaps() {
  // Already available (loaded earlier, or provided by a test stub)
  if (window.google?.maps?.importLibrary) return Promise.resolve();
  if (mapsPromise) return mapsPromise;

  mapsPromise = new Promise((resolve, reject) => {
    if (!GOOGLE_MAPS_API_KEY) {
      mapsPromise = null;
      reject(new Error("Missing VITE_GOOGLE_MAPS_API_KEY in your .env file."));
      return;
    }
    window.__dinemateMapsReady = () => resolve();
    const script = document.createElement("script");
    script.src =
      "https://maps.googleapis.com/maps/api/js" +
      `?key=${GOOGLE_MAPS_API_KEY}&v=weekly&loading=async&callback=__dinemateMapsReady`;
    script.async = true;
    script.onerror = () => {
      mapsPromise = null;
      reject(new Error("The Google Maps JavaScript API could not load."));
    };
    document.head.append(script);
  });

  return mapsPromise;
}

/** Build the free-text query exactly like Part 1, plus optional ambience. */
export function buildQuery({ cuisine, dietary, ambience, destination, latitude, longitude }) {
  let query = cuisine ? `${cuisine} restaurants` : "restaurants";
  if (dietary) query += ` ${dietary}`;
  if (ambience) query += ` ${ambience.toLowerCase()}`;
  // Without coordinates, the destination text is what places the search
  if (destination && (latitude == null || longitude == null)) query += ` in ${destination}`;
  return query;
}

export const hasCoords = (p) => p.latitude != null && p.longitude != null;

const PRICE_BANDS = {
  budget: ["PRICE_LEVEL_FREE", "PRICE_LEVEL_INEXPENSIVE"],
  moderate: ["PRICE_LEVEL_MODERATE"],
  premium: ["PRICE_LEVEL_EXPENSIVE", "PRICE_LEVEL_VERY_EXPENSIVE"],
};

/** Same scoring rules as Part 1 (+ a small bonus when the price band fits). */
export function calculateMatchScore(place, preferences = {}) {
  let score = 70;
  if (place.rating) score += Math.round((place.rating - 3) * 6);
  if (preferences.cuisine) score += 5;
  if (preferences.dietary) score += 5;
  if (preferences.groupSize) score += 3;
  if (preferences.budget && PRICE_BANDS[preferences.budget]?.includes(place.priceLevel)) {
    score += 6;
  }
  return Math.max(65, Math.min(score, 98));
}

export const SAMPLE_PLACES = [
  { name: "Saffron Terrace", address: "12 MG Road, Bengaluru", rating: 4.6, priceLevel: "PRICE_LEVEL_MODERATE", cuisine: "Indian", ambience: "Family", dietary: "", latitude: 12.9756, longitude: 77.6066 },
  { name: "The Green Thali", address: "Indiranagar, Bengaluru", rating: 4.8, priceLevel: "PRICE_LEVEL_INEXPENSIVE", cuisine: "Indian", ambience: "Casual", dietary: "vegetarian", latitude: 12.9784, longitude: 77.6408 },
  { name: "Masala Library", address: "Church Street, Bengaluru", rating: 4.4, priceLevel: "PRICE_LEVEL_MODERATE", cuisine: "Indian", ambience: "Business", dietary: "", latitude: 12.9751, longitude: 77.6042 },
  { name: "Trattoria Fiore", address: "Lavelle Road, Bengaluru", rating: 4.7, priceLevel: "PRICE_LEVEL_EXPENSIVE", cuisine: "Italian", ambience: "Romantic", dietary: "", latitude: 12.9718, longitude: 77.5968 },
  { name: "Kyoto Ramen House", address: "Koramangala 4th Block, Bengaluru", rating: 4.5, priceLevel: "PRICE_LEVEL_MODERATE", cuisine: "Asian", ambience: "Casual", dietary: "", latitude: 12.9352, longitude: 77.6245 },
  { name: "Dragon Wok Pavilion", address: "Residency Road, Bengaluru", rating: 4.3, priceLevel: "PRICE_LEVEL_MODERATE", cuisine: "Chinese", ambience: "Family", dietary: "", latitude: 12.9698, longitude: 77.6021 },
  { name: "Casa Taco Verde", address: "100 Feet Road, Indiranagar", rating: 4.4, priceLevel: "PRICE_LEVEL_INEXPENSIVE", cuisine: "Mexican", ambience: "Casual", dietary: "vegan", latitude: 12.9709, longitude: 77.6412 },
  { name: "Spice Route Courtyard", address: "Koramangala 6th Block, Bengaluru", rating: 4.2, priceLevel: "PRICE_LEVEL_EXPENSIVE", cuisine: "Indian", ambience: "Romantic", dietary: "", latitude: 12.9385, longitude: 77.6223 },
];

export function getSampleCandidates(preferences = {}) {
  return SAMPLE_PLACES.map((p, i) => ({
    id: `sample-${i}`,
    name: p.name,
    address: p.address,
    rating: p.rating.toFixed(1),
    priceLevel: p.priceLevel,
    cuisine: p.cuisine,
    ambience: p.ambience,
    dietary: p.dietary,
    latitude: p.latitude,
    longitude: p.longitude,
    mapsUrl: null,
    score: calculateMatchScore({ rating: p.rating, priceLevel: p.priceLevel }, preferences),
  }));
}

/** Search restaurants near the given coordinates. Returns plain objects. */
export async function searchRestaurants(preferences) {
  // Hosted preview can't reach Google, so show clearly-labelled sample data
  if (import.meta.env.VITE_STORAGE === "local") {
    await new Promise((r) => setTimeout(r, 400));
    return getSampleCandidates(preferences).map((p) => ({ ...p, name: `${p.name} (sample)` }));
  }
  await loadGoogleMaps();
  const { Place } = await window.google.maps.importLibrary("places");

  const request = {
    textQuery: buildQuery(preferences),
    fields: [
      "displayName",
      "formattedAddress",
      "location",
      "rating",
      "priceLevel",
      "types",
      "businessStatus",
      "googleMapsURI",
    ],
    includedType: "restaurant",
    maxResultCount: 8,
    language: "en",
    region: "IN",
  };
  // Only bias by location when we have real coordinates (an undefined centre makes the request fail)
  if (hasCoords(preferences)) {
    request.locationBias = {
      center: { lat: Number(preferences.latitude), lng: Number(preferences.longitude) },
      radius: 5000,
    };
  }

  const { places } = await Place.searchByText(request);

  return (places ?? []).map((place, index) => {
    const lat = typeof place.location?.lat === "function" ? place.location.lat() : place.location?.lat ?? null;
    const lng = typeof place.location?.lng === "function" ? place.location.lng() : place.location?.lng ?? null;
    return {
      id: place.id ?? place.googleMapsURI ?? `place-${index}`,
      name: place.displayName || "Restaurant",
      address: place.formattedAddress || "Address unavailable",
      rating: place.rating ? Number(place.rating).toFixed(1) : "N/A",
      priceLevel: place.priceLevel || "",
      types: place.types || [],
      latitude: lat,
      longitude: lng,
      mapsUrl: place.googleMapsURI ?? null,
      score: calculateMatchScore(place, preferences),
    };
  });
}
