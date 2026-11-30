import { API_URL } from "../config";

const BASE = `${API_URL}/auth`;
const TIMEOUT_MS = 15000;

async function send(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
      signal: controller.signal,
    });
  } catch (err) {
    throw new Error(
      err.name === "AbortError"
        ? "Request timed out. Is the server running?"
        : "Cannot reach the server. Check your connection.",
    );
  } finally {
    clearTimeout(timer);
  }

  const text = await response.text();
  let body = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = null; }

  if (!response.ok) {
    throw new Error(body?.message ?? `Request failed (${response.status})`);
  }
  return body;
}

export const authApi = {
  /** POST /auth/register */
  register: (username, email, password) =>
    send(`${BASE}/register`, { method: "POST", body: JSON.stringify({ username, email, password }) }),

  /** POST /auth/login */
  login: (username, password) =>
    send(`${BASE}/login`, { method: "POST", body: JSON.stringify({ username, password }) }),

  /** GET /auth/me (protected) */
  getMe: (token) =>
    send(`${BASE}/me`, { headers: { Authorization: `Bearer ${token}` } }),
};
