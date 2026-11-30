import { API_URL } from "../config";

const ENDPOINT = `${API_URL}/recommend`;

/**
 * Call the backend Python scikit-learn ML model to predict which candidate
 * restaurants around the user are most suitable based on past visits.
 */
export const recommendApi = {
  predict: async ({ userId, userLocation, candidates, preferences, visits }) => {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, userLocation, candidates, preferences, visits }),
    });
    const text = await res.text();
    let body = null;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = null;
    }
    if (!res.ok) throw new Error(body?.message ?? `ML prediction failed (${res.status})`);
    return body;
  },

  getMetrics: async () => {
    const res = await fetch(`${ENDPOINT}/metrics`);
    if (!res.ok) throw new Error(`Failed to fetch model metrics (${res.status})`);
    return res.json();
  },
};
