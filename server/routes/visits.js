const express = require("express");
const mongoose = require("mongoose");
const Visit = require("../models/Visit");

const router = express.Router();

const WRITABLE = [
  "placeId",
  "restaurantName",
  "address",
  "cuisine",
  "budget",
  "priceLevel",
  "dietary",
  "ambience",
  "googleRating",
  "userRating",
  "latitude",
  "longitude",
  "notes",
  "visitedAt",
];

const pickWritable = (body = {}) =>
  Object.fromEntries(WRITABLE.filter((field) => field in body).map((field) => [field, body[field]]));

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

router.param("id", (req, res, next, id) =>
  mongoose.isValidObjectId(id) ? next() : res.status(400).json({ message: "Invalid visit id" }),
);

/* READ – list visited restaurants, newest first (?userId=&cuisine=&minRating=) */
router.get(
  "/",
  wrap(async (req, res) => {
    const filter = {};
    if (req.query.userId && mongoose.isValidObjectId(req.query.userId)) {
      filter.userId = req.query.userId;
    }
    if (req.query.cuisine && req.query.cuisine.trim()) {
      filter.cuisine = req.query.cuisine.trim();
    }
    if (req.query.minRating) {
      const min = Number(req.query.minRating);
      if (!Number.isNaN(min)) filter.userRating = { $gte: min };
    }
    res.json(await Visit.find(filter).sort({ visitedAt: -1, createdAt: -1 }));
  }),
);

/* CREATE – log a visited restaurant */
router.post(
  "/",
  wrap(async (req, res) => {
    const data = pickWritable(req.body);
    if (req.body.userId && mongoose.isValidObjectId(req.body.userId)) {
      data.userId = req.body.userId;
    }
    const visit = await Visit.create(data);
    res.status(201).json(visit);
  }),
);

/* DELETE – remove a visited restaurant */
router.delete(
  "/:id",
  wrap(async (req, res) => {
    const visit = await Visit.findByIdAndDelete(req.params.id);
    if (!visit) return res.status(404).json({ message: "Visit not found" });
    res.json({ message: "Visit deleted successfully", id: req.params.id });
  }),
);

module.exports = router;
