import seed from "../data/seedProfiles.json";
import { API_URL } from "../config";
import { matchesQuery } from "../utils/helpers";

/**
 * REST client for the Express + MongoDB API  (resource: /profiles)
 *
 *   Create → POST   /profiles
 *   Read   → GET    /profiles
 *   Search → GET    /profiles/search/:name
 *   Update → PUT    /profiles/:id
 *   Delete → DELETE /profiles/:id
 */
const ENDPOINT = `${API_URL}/profiles`;

// A free Render instance can take ~50 s to wake up, so allow a generous timeout
const TIMEOUT_MS = 60000;
const IS_LOCAL_API = /\/\/(localhost|127\.0\.0\.1)/.test(API_URL);

async function send(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: { "Content-Type": "application/json", ...options?.headers },
      signal: controller.signal,
    });
  } catch (err) {
    // fetch() rejects on network failure, a CORS block, or our timeout
    const error = new Error(
      err.name === "AbortError"
        ? "The server took too long to answer. It may still be starting, try again in a moment."
        : IS_LOCAL_API
          ? `Cannot reach the API at ${API_URL}. Start it with "npm run server".`
          : "Cannot reach the server. Check your connection and try again.",
    );
    error.network = true;
    throw error;
  } finally {
    clearTimeout(timer);
  }

  // Not every reply is JSON (a proxy error page, an HTML 404), so never let parsing crash
  const text = await response.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }

  if (!response.ok) {
    // The Express API answers errors as { message: "..." }
    const error = new Error(body?.message ?? `Request failed (${response.status} ${response.statusText})`);
    error.status = response.status;
    throw error;
  }
  return body;
}

/** Reads are retried once after a network failure or a 503 (server waking up / DB reconnecting). */
async function request(url, options = {}) {
  const isRead = !options.method || options.method === "GET";
  try {
    return await send(url, options);
  } catch (err) {
    if (!isRead || !(err.network || err.status === 503)) throw err;
    await new Promise((r) => setTimeout(r, 1500));
    return send(url, options);
  }
}

/* ------------------------------------------------------------------
   Offline preview build only (VITE_STORAGE=local): same API shape,
   but records live in the browser's localStorage.
------------------------------------------------------------------- */
const LS_KEY = "dinemate-profiles";
const readLocal = () => {
  try {
    const saved = localStorage.getItem(LS_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    /* storage blocked – fall through to the seed */
  }
  return structuredClone(seed);
};
const writeLocal = (rows) => {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(rows));
  } catch {
    /* ignore */
  }
  return rows;
};
const newestFirst = (rows) => rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

const localApi = {
  getAll: async (params) => {
    let rows = newestFirst(readLocal());
    if (params) {
      const { cuisine, budget, dietary, ambience, groupSize } = params;
      if (cuisine) rows = rows.filter(r => r.cuisine === cuisine);
      if (budget) rows = rows.filter(r => r.budget === budget);
      if (dietary) rows = rows.filter(r => r.dietary === dietary);
      if (ambience) rows = rows.filter(r => r.ambience === ambience);
      if (groupSize) rows = rows.filter(r => r.groupSize === groupSize);
    }
    return rows;
  },
  getById: async (id) => readLocal().find(r => r.id === id) ?? null,
  search: async (name) => newestFirst(readLocal().filter((p) => matchesQuery(p, name))),
  create: async (data) => {
    const rows = readLocal();
    const now = new Date().toISOString();
    const created = { ...data, id: Math.max(0, ...rows.map((r) => r.id)) + 1, createdAt: now, updatedAt: now };
    writeLocal([...rows, created]);
    return created;
  },
  update: async (id, data) => {
    const rows = readLocal();
    const updated = { ...rows.find((r) => r.id === id), ...data, id, updatedAt: new Date().toISOString() };
    writeLocal(rows.map((r) => (r.id === id ? updated : r)));
    return updated;
  },
  remove: async (id) => {
    writeLocal(readLocal().filter((r) => r.id !== id));
  },
};

const restApi = {
  /** READ – newest first. Optionally filtered via query params (cuisine, budget, dietary, ambience, groupSize, userId) */
  getAll: (params) => {
    const qs = params ? "?" + new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([, v]) => v))).toString() : "";
    return request(`${ENDPOINT}${qs}`);
  },

  /** READ ONE – path param: /profiles/:id */
  getById: (id) => request(`${ENDPOINT}/${id}`),

  /** SEARCH – handled by MongoDB on the server (case-insensitive). Optionally filtered by userId query param. */
  search: (name, params) => {
    const qs = params ? "?" + new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([, v]) => v))).toString() : "";
    return request(`${ENDPOINT}/search/${encodeURIComponent(name)}${qs}`);
  },

  /** CREATE */
  create: (data) => request(ENDPOINT, { method: "POST", body: JSON.stringify(data) }),

  /** UPDATE */
  update: (id, data) => request(`${ENDPOINT}/${id}`, { method: "PUT", body: JSON.stringify(data) }),

  /** DELETE */
  remove: (id) => request(`${ENDPOINT}/${id}`, { method: "DELETE" }),
};

export const IS_LOCAL_PREVIEW = import.meta.env.VITE_STORAGE === "local";
export const profileApi = IS_LOCAL_PREVIEW ? localApi : restApi;
