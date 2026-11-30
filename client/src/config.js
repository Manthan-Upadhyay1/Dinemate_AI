// Central place for environment-driven settings.

// Strip trailing slashes: "https://api.example.com/" + "/profiles" used to become
// "https://api.example.com//profiles", which Express answers with 404.
export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3001").trim().replace(/\/+$/, "");
export const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? "";
