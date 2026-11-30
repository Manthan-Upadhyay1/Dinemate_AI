// All page copy lives here so the section components stay small.
// Every claim describes what the app actually does: saved profiles in MongoDB,
// a Google Places text search near you, and a match score from your preferences.

export const NAV_LEFT = [
  { id: "features", label: "Discover" },
  { id: "how-it-works", label: "How it works" },
];

export const NAV_RIGHT = [
  { id: "travellers", label: "Any occasion" },
  { id: "profiles", label: "My profiles" },
];

export const NAV_LINKS = [...NAV_LEFT, ...NAV_RIGHT];

export const SECTION_IDS = ["home", "intro", "features", "how-it-works", "travellers", "about", "faq", "testimonials", "profiles"];

/** Real numbers about the product, shown as the intro stats */
export const STATS = [
  { value: "6", label: "Filters per search" },
  { value: "Any", label: "Cuisine, mood or occasion" },
  { value: "6", label: "Ranked matches per search" },
];

export const STEPS = [
  { icon: "SlidersHorizontal", title: "Tell us your vibe", text: "Pick your mood, occasion, cuisine, budget, dietary need and group size — or load a saved profile" },
  { icon: "LocateFixed", title: "Share where you are", text: "Use your current location or type any city — perfect whether you are home or travelling" },
  { icon: "ListOrdered", title: "Get ranked matches", text: "Real restaurants from Google Places, each scored against every preference you set" },
  { icon: "Map", title: "Pick one and go", text: "Tap any result to open it in Google Maps for directions, hours and reviews" },
];

export const TRAVELLERS = [
  { photo: "roadTrip", title: "Quick bites", text: "Street food or a fast lunch — budget-friendly spots ranked for speed and value" },
  { photo: "sharedMeal", title: "Date nights", text: "Romantic, intimate restaurants curated for the perfect evening out" },
  { photo: "business", title: "Business dining", text: "Professional settings and quiet ambience close to your meeting" },
  { photo: "veganBowl", title: "Dietary needs", text: "Vegetarian, vegan or gluten-free — your dietary requirements always come first" },
  { photo: "curry", title: "Family gatherings", text: "Spacious tables, family-friendly menus and something everyone will enjoy" },
  { photo: "flight", title: "Travel & explore", text: "Search any city by name before you even land — no guesswork on arrival" },
];

export const FOOTER_LINKS = [
  { label: "Discover", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Any occasion", href: "#travellers" },
  { label: "Why DineMate", href: "#about" },
  { label: "My profiles", href: "#profiles" },
];

/** Example shown in the showcase cards. Labelled as an example on the page. */
export const EXAMPLE_MATCH = { name: "Trattoria Fiore", area: "Colaba, Mumbai", rating: "4.7", score: 94 };
