const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "dinemate-secret-key-change-in-production";
const JWT_EXPIRES = "7d";

// Wrap async handlers
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** Middleware: verify Bearer token and attach req.user */
const requireAuth = wrap(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Authentication required" });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = await User.findById(payload.id);
    if (!req.user) return res.status(401).json({ message: "User not found" });
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
});

/* ------------------------------------------------------------------ */
/* POST /auth/register                                                  */
/* ------------------------------------------------------------------ */
router.post(
  "/register",
  wrap(async (req, res) => {
    const { username, email, password } = req.body || {};

    if (!username?.trim()) return res.status(400).json({ message: "Username is required" });
    if (!email?.trim()) return res.status(400).json({ message: "Email is required" });
    if (!password) return res.status(400).json({ message: "Password is required" });
    if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters" });

    // Check duplicates
    const existing = await User.findOne({ $or: [{ username: username.trim() }, { email: email.trim().toLowerCase() }] });
    if (existing) {
      const field = existing.username.toLowerCase() === username.trim().toLowerCase() ? "Username" : "Email";
      return res.status(409).json({ message: `${field} is already taken` });
    }

    const user = await User.create({ username: username.trim(), email: email.trim(), password });
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
    res.status(201).json({ token, user: user.toJSON() });
  }),
);

/* ------------------------------------------------------------------ */
/* POST /auth/login                                                     */
/* ------------------------------------------------------------------ */
router.post(
  "/login",
  wrap(async (req, res) => {
    const { username, password } = req.body || {};

    if (!username?.trim()) return res.status(400).json({ message: "Username is required" });
    if (!password) return res.status(400).json({ message: "Password is required" });

    const user = await User.findOne({ username: username.trim() });
    if (!user) return res.status(401).json({ message: "Invalid username or password" });

    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ message: "Invalid username or password" });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
    res.json({ token, user: user.toJSON() });
  }),
);

/* ------------------------------------------------------------------ */
/* GET /auth/me – returns the current user (token required)            */
/* ------------------------------------------------------------------ */
router.get("/me", requireAuth, (req, res) => {
  res.json(req.user.toJSON());
});

module.exports = router;
module.exports.requireAuth = requireAuth;
