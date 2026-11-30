// AI assistant on Groq (OpenAI-compatible chat completions with tool calling).
// The loop runs here; the browser runs `search_restaurants` (Google Maps JS + geolocation) and posts results back.
const { execFile } = require("child_process");
const crypto = require("crypto");
const express = require("express");
const fs = require("fs/promises");
const os = require("os");
const path = require("path");
const { promisify } = require("util");
const Profile = require("../models/Profile");

const execFileAsync = promisify(execFile);

const router = express.Router();
const GROQ_KEY = process.env.GROQ_API_KEY;
const MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-20b";
const enabled = Boolean(GROQ_KEY);

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

// Some Windows networks / ISPs reset Node OpenSSL TLS connections to api.groq.com
// while Windows Schannel (curl.exe) succeeds immediately. Cache fallback once detected.
let preferCurl = false;

async function callGroqWithCurl(payload) {
  const tmpFile = path.join(os.tmpdir(), `dinemate-groq-${crypto.randomUUID()}.json`);
  await fs.writeFile(tmpFile, JSON.stringify(payload), "utf-8");
  try {
    const { stdout } = await execFileAsync(
      "curl.exe",
      [
        "-s",
        "-m",
        "25",
        "-w",
        "\n%{http_code}",
        GROQ_URL,
        "-H",
        `Authorization: Bearer ${GROQ_KEY}`,
        "-H",
        "Content-Type: application/json",
        "-d",
        `@${tmpFile}`,
      ],
      { maxBuffer: 4 * 1024 * 1024 },
    );
    const splitAt = stdout.lastIndexOf("\n");
    const bodyText = splitAt >= 0 ? stdout.slice(0, splitAt) : stdout;
    const status = Number((splitAt >= 0 ? stdout.slice(splitAt + 1) : "0").trim()) || 502;
    let data = {};
    try {
      data = JSON.parse(bodyText);
    } catch {
      data = {};
    }
    return { ok: status >= 200 && status < 300, status, data };
  } finally {
    await fs.unlink(tmpFile).catch(() => {});
  }
}

async function callGroq(payload) {
  if (!preferCurl) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const r = await fetch(GROQ_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${GROQ_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const data = await r.json().catch(() => ({}));
      return { ok: r.ok, status: r.status, data };
    } catch (err) {
      if (process.platform === "win32") {
        preferCurl = true;
        return callGroqWithCurl(payload);
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }
  return callGroqWithCurl(payload);
}

const SYSTEM = `You are DineMate, a friendly restaurant-finding assistant for travellers in India.
Work out the user's cuisine, budget (budget ₹300-700, moderate ₹700-1500, premium ₹1500+), diet, group size (1,2,4,6+), ambience and city, then call search_restaurants. Ask at most one short question if the city is unknown and they did not ask for "near me".
Use list_profiles when they mention a saved profile. Use save_profile only when they ask to save.
After results, recommend the top 2-3 in a few lines and offer one refinement. Be brief. Never invent restaurants.`;

const PREFS = {
  cuisine: { type: "string", enum: ["", "Indian", "Italian", "Chinese", "Asian", "Mexican"] },
  budget: { type: "string", enum: ["", "budget", "moderate", "premium"] },
  dietary: { type: "string", enum: ["", "vegetarian", "vegan", "gluten free"] },
  groupSize: { type: "string", enum: ["1", "2", "4", "6+"] },
  ambience: { type: "string", enum: ["", "Casual", "Romantic", "Family", "Business"] },
};

const TOOLS = [
  {
    name: "search_restaurants",
    description: "Search real restaurants via Google Places and score them against preferences. Runs in the user's browser.",
    input_schema: {
      type: "object",
      properties: {
        ...PREFS,
        destination: { type: "string", description: "City or area. Empty when use_current_location is true." },
        use_current_location: { type: "boolean" },
      },
      required: ["use_current_location"],
    },
  },
  { name: "list_profiles", description: "List the user's saved dining profiles.", input_schema: { type: "object", properties: {} } },
  {
    name: "save_profile",
    description: "Save preferences as a new dining profile in the database.",
    input_schema: {
      type: "object",
      properties: { profileName: { type: "string" }, destination: { type: "string" }, ...PREFS, notes: { type: "string" } },
      required: ["profileName", "destination", "groupSize"],
    },
  },
];

const GROQ_TOOLS = TOOLS.map(({ name, description, input_schema }) => ({
  type: "function",
  function: { name, description, parameters: input_schema },
}));

const CLIENT_TOOLS = new Set(["search_restaurants"]);

async function runServerTool(name, input) {
  if (name === "list_profiles") {
    const rows = await Profile.find().sort({ createdAt: -1 }).limit(20);
    return JSON.stringify(rows.map((p) => p.toJSON()));
  }
  if (name === "save_profile") {
    const p = await Profile.create(input);
    return JSON.stringify({ saved: true, id: p.id, profileName: p.profileName });
  }
  throw new Error(`Unknown tool ${name}`);
}

// Tiny per-IP rate limit so a public page cannot run up the bill
const hits = new Map();
const limit = (req, res, next) => {
  const now = Date.now();
  const list = (hits.get(req.ip) || []).filter((t) => now - t < 60000);
  if (list.length >= 20) return res.status(429).json({ message: "Too many messages, wait a minute." });
  hits.set(req.ip, [...list, now]);
  next();
};

router.get("/status", (_req, res) => res.json({ enabled }));

router.post("/chat", express.json({ limit: "1mb" }), limit, async (req, res, next) => {
  if (!enabled) return res.status(503).json({ message: "Set GROQ_API_KEY in server/.env to turn on the assistant." });
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  if (!messages.length || messages.length > 80) return res.status(400).json({ message: "Invalid conversation" });

  try {
    for (let i = 0; i < 6; i++) {
      const r = await callGroq({
        model: MODEL,
        temperature: 0.3,
        messages: [{ role: "system", content: SYSTEM }, ...messages],
        tools: GROQ_TOOLS,
      });
      const data = r.data || {};
      if (!r.ok) {
        const status = r.status === 401 ? 503 : r.status === 429 ? 429 : 502;
        return res.status(status).json({
          message: r.status === 401 ? "The Groq API key is invalid." : data.error?.message ?? `Assistant error (${r.status})`,
        });
      }
      const msg = data.choices[0].message;
      messages.push({ role: "assistant", content: msg.content ?? "", ...(msg.tool_calls?.length && { tool_calls: msg.tool_calls }) });
      const calls = msg.tool_calls ?? [];
      if (!calls.length) return res.json({ messages, reply: msg.content || "Done." });

      const results = [];
      for (const c of calls.filter((c) => !CLIENT_TOOLS.has(c.function.name))) {
        let content;
        try {
          content = await runServerTool(c.function.name, JSON.parse(c.function.arguments || "{}"));
        } catch (e) {
          content = `Error: ${e.message}`;
        }
        results.push({ role: "tool", tool_call_id: c.id, content });
      }
      const pending = calls
        .filter((c) => CLIENT_TOOLS.has(c.function.name))
        .map((c) => ({ id: c.id, name: c.function.name, input: JSON.parse(c.function.arguments || "{}") }));
      // The browser runs these and sends all tool results back
      if (pending.length) return res.json({ messages, pending, partialResults: results });
      messages.push(...results);
    }
    res.json({ messages, reply: "Sorry, that took too many steps. Try rephrasing." });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
