const express = require("express");
const mongoose = require("mongoose");
const Profile = require("../models/Profile");

const router = express.Router();

// Only these fields can be written by a client (protects _id, createdAt, etc.)
const WRITABLE = [
  "profileName", "destination", "cuisine", "budget", "dietary",
  "groupSize", "ambience", "notes", "latitude", "longitude",
];
const pickWritable = (body = {}) =>
  Object.fromEntries(WRITABLE.filter((field) => field in body).map((field) => [field, body[field]]));

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Wrap async handlers so a rejected promise reaches the error middleware
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Reject malformed ids before they hit MongoDB
router.param("id", (req, res, next, id) =>
  mongoose.isValidObjectId(id) ? next() : res.status(400).json({ message: "Invalid profile id" }),
);

/* ------------------------------------------------------------------ */
/* READ – all profiles, newest first                                    */
/* Supports query-parameter filtering:                                  */
/*   ?cuisine=Indian  &budget=moderate  &dietary=vegan                  */
/*   &ambience=Casual  &groupSize=4  &userId=<id>                       */
/* ------------------------------------------------------------------ */
router.get("/", wrap(async (req, res) => {
  const filter = {};

  // Query-param filters (exact-match enum fields)
  const ENUM_FIELDS = ["cuisine", "budget", "dietary", "ambience", "groupSize"];
  for (const field of ENUM_FIELDS) {
    if (req.query[field] && req.query[field].trim()) {
      filter[field] = req.query[field].trim();
    }
  }

  // Filter by userId (path query param) so the profile page shows only the
  // current user's records
  if (req.query.userId && mongoose.isValidObjectId(req.query.userId)) {
    filter.userId = req.query.userId;
  }

  res.json(await Profile.find(filter).sort({ createdAt: -1 }));
}));

/* ------------------------------------------------------------------ */
/* SEARCH – case-insensitive match across text fields (before /:id)    */
/* Path param: /profiles/search/:name                                  */
/* ------------------------------------------------------------------ */
router.get("/search/:name", wrap(async (req, res) => {
  const pattern = new RegExp(escapeRegex(req.params.name.trim()), "i");
  const fields = ["profileName", "destination", "cuisine", "dietary", "ambience", "notes"];

  // Allow combining search with userId query param
  const filter = { $or: fields.map((f) => ({ [f]: pattern })) };
  if (req.query.userId && mongoose.isValidObjectId(req.query.userId)) {
    filter.userId = req.query.userId;
  }

  res.json(await Profile.find(filter).sort({ createdAt: -1 }));
}));

/* ------------------------------------------------------------------ */
/* READ ONE – path param: /profiles/:id                                 */
/* ------------------------------------------------------------------ */
router.get("/:id", wrap(async (req, res) => {
  const profile = await Profile.findById(req.params.id);
  if (!profile) return res.status(404).json({ message: "Profile not found" });
  res.json(profile);
}));

/* ------------------------------------------------------------------ */
/* CREATE                                                               */
/* ------------------------------------------------------------------ */
router.post("/", wrap(async (req, res) => {
  const data = pickWritable(req.body);

  // Attach userId if provided
  if (req.body.userId && mongoose.isValidObjectId(req.body.userId)) {
    data.userId = req.body.userId;
  }

  const profile = await Profile.create(data);
  res.status(201).json(profile);
}));

/* ------------------------------------------------------------------ */
/* UPDATE – path param: /profiles/:id                                   */
/* ------------------------------------------------------------------ */
router.put("/:id", wrap(async (req, res) => {
  const profile = await Profile.findByIdAndUpdate(
    req.params.id,
    { $set: pickWritable(req.body) },
    { new: true, runValidators: true },
  );
  if (!profile) return res.status(404).json({ message: "Profile not found" });
  res.json(profile);
}));

/* ------------------------------------------------------------------ */
/* DELETE – path param: /profiles/:id                                   */
/* ------------------------------------------------------------------ */
router.delete("/:id", wrap(async (req, res) => {
  const profile = await Profile.findByIdAndDelete(req.params.id);
  if (!profile) return res.status(404).json({ message: "Profile not found" });
  res.json({ message: "Profile deleted successfully", id: req.params.id });
}));

module.exports = router;
