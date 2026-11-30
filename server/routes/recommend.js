const { spawn } = require("child_process");
const express = require("express");
const fs = require("fs");
const mongoose = require("mongoose");
const path = require("path");
const Visit = require("../models/Visit");

const router = express.Router();

const ML_DIR = path.resolve(__dirname, "../../ml");
const PREDICT_SCRIPT = path.join(ML_DIR, "predict.py");
const METRICS_FILE = path.join(ML_DIR, "model_metrics.json");
const PYTHON_BIN = process.env.PYTHON_BIN || "python";
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "";

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** Run Python ML prediction script via stdin/stdout JSON */
function runPythonPredict(payload) {
  return new Promise((resolve, reject) => {
    const proc = spawn(PYTHON_BIN, [PREDICT_SCRIPT], { cwd: ML_DIR });
    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    proc.on("error", (err) => {
      reject(new Error(`Could not start Python ML engine (${err.message})`));
    });
    proc.on("close", (code) => {
      if (code !== 0) {
        return reject(new Error(stderr.trim() || `ML predictor exited with code ${code}`));
      }
      try {
        resolve(JSON.parse(stdout));
      } catch {
        reject(new Error("Invalid JSON returned by ML predictor"));
      }
    });

    proc.stdin.write(JSON.stringify(payload));
    proc.stdin.end();
  });
}

/** Summarize what the user likes based on their visited restaurants */
function summarizeVisits(visits) {
  if (!visits.length) {
    return { totalVisits: 0, topCuisine: null, preferredBudget: null, avgRating: null };
  }
  const cuisineWeights = {};
  const budgetWeights = {};
  let ratingSum = 0;

  for (const v of visits) {
    const r = Number(v.userRating || 4);
    ratingSum += r;
    if (v.cuisine && r >= 3) {
      cuisineWeights[v.cuisine] = (cuisineWeights[v.cuisine] || 0) + r;
    }
    if (v.budget && r >= 3) {
      budgetWeights[v.budget] = (budgetWeights[v.budget] || 0) + r;
    }
  }

  const topKey = (map) => Object.entries(map).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  return {
    totalVisits: visits.length,
    topCuisine: topKey(cuisineWeights),
    preferredBudget: topKey(budgetWeights),
    avgRating: Number((ratingSum / visits.length).toFixed(1)),
  };
}

/* GET /recommend/metrics – model evaluation stats from training */
router.get(
  "/metrics",
  wrap(async (_req, res) => {
    if (!fs.existsSync(METRICS_FILE)) {
      return res.status(404).json({ message: "Model metrics not found. Run ml/train_model.py first." });
    }
    const metrics = JSON.parse(fs.readFileSync(METRICS_FILE, "utf-8"));
    res.json(metrics);
  }),
);

/* POST /recommend – predict best suitable restaurants around the user */
router.post(
  "/",
  wrap(async (req, res) => {
    const { userId, userLocation = null, candidates = [], preferences = {}, visits: bodyVisits } = req.body || {};

    if (!Array.isArray(candidates) || candidates.length === 0) {
      return res.status(400).json({ message: "Provide at least one candidate restaurant to score." });
    }

    // Use visits passed in request (useful for testing/local preview) or load from MongoDB
    let visits = Array.isArray(bodyVisits) ? bodyVisits : null;
    if (!visits) {
      if (mongoose.connection.readyState === 1) {
        const query = userId && mongoose.isValidObjectId(userId) ? { userId } : {};
        const docs = await Visit.find(query).sort({ visitedAt: -1 }).limit(50);
        visits = docs.map((d) => d.toJSON());
      } else {
        visits = [];
      }
    }

    const payload = { visits, candidates, userLocation, preferences };

    let result;
    if (ML_SERVICE_URL) {
      const r = await fetch(`${ML_SERVICE_URL.replace(/\/+$/, "")}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!r.ok) throw new Error(`ML microservice returned ${r.status}`);
      result = await r.json();
    } else {
      result = await runPythonPredict(payload);
    }

    res.json({
      ...result,
      visitSummary: summarizeVisits(visits),
    });
  }),
);

module.exports = router;
