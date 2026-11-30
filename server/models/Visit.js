const mongoose = require("mongoose");

/**
 * Visited Restaurant – one restaurant previously visited & rated by a user.
 * Used by the DineMate ML recommender to learn user taste preferences.
 * Collection name in MongoDB: "visits"
 */
const visitSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    placeId: { type: String, trim: true, default: "" },
    restaurantName: {
      type: String,
      required: [true, "Restaurant name is required"],
      trim: true,
      maxlength: [120, "Restaurant name must be 120 characters or fewer"],
    },
    address: { type: String, trim: true, maxlength: [200, "Address must be 200 characters or fewer"], default: "" },
    cuisine: {
      type: String,
      enum: ["", "Indian", "Italian", "Chinese", "Asian", "Mexican", "Other"],
      default: "",
    },
    budget: { type: String, enum: ["", "budget", "moderate", "premium"], default: "" },
    priceLevel: { type: String, trim: true, default: "" },
    dietary: { type: String, enum: ["", "vegetarian", "vegan", "gluten free"], default: "" },
    ambience: { type: String, enum: ["", "Casual", "Romantic", "Family", "Business"], default: "" },
    googleRating: { type: Number, min: 1, max: 5, default: 4.0 },
    userRating: {
      type: Number,
      required: [true, "Your rating (1 to 5) is required"],
      min: [1, "Rating must be between 1 and 5"],
      max: [5, "Rating must be between 1 and 5"],
    },
    latitude: { type: Number, min: -90, max: 90, default: null },
    longitude: { type: Number, min: -180, max: 180, default: null },
    notes: { type: String, trim: true, maxlength: [300, "Notes must be 300 characters or fewer"], default: "" },
    visitedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      },
    },
  },
);

module.exports = mongoose.model("Visit", visitSchema);
