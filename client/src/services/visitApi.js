import { API_URL } from "../config";
import { IS_LOCAL_PREVIEW } from "./profileApi";

const ENDPOINT = `${API_URL}/visits`;
const LS_KEY = "dinemate-visits";

async function send(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  const text = await res.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }
  if (!res.ok) throw new Error(body?.message ?? `Request failed (${res.status})`);
  return body;
}

const readLocal = () => {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY)) || [];
  } catch {
    return [];
  }
};
const writeLocal = (rows) => {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(rows));
  } catch {
    /* ignore */
  }
  return rows;
};

export const visitApi = {
  getAll: async (params) => {
    if (IS_LOCAL_PREVIEW) return readLocal();
    const qs = params
      ? "?" + new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([, v]) => v))).toString()
      : "";
    return send(`${ENDPOINT}${qs}`);
  },

  create: async (data) => {
    if (IS_LOCAL_PREVIEW) {
      const rows = readLocal();
      const created = { ...data, id: `visit-${Date.now()}`, visitedAt: new Date().toISOString() };
      writeLocal([created, ...rows]);
      return created;
    }
    return send(ENDPOINT, { method: "POST", body: JSON.stringify(data) });
  },

  remove: async (id) => {
    if (IS_LOCAL_PREVIEW) {
      writeLocal(readLocal().filter((r) => r.id !== id));
      return { id };
    }
    return send(`${ENDPOINT}/${id}`, { method: "DELETE" });
  },
};
