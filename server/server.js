require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const profileRoutes = require("./routes/profiles");
const authRoutes = require("./routes/auth");
const visitRoutes = require("./routes/visits");
const recommendRoutes = require("./routes/recommend");

const app = express();

const PORT = Number(process.env.PORT) || 3001;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/dinemateDB";

/* ---------- CORS ----------
   The browser sends the Origin header WITHOUT a trailing slash, so every
   allowed origin is normalised the same way. A stray "/" at the end of an
   origin made every request from the deployed site fail before.
   Extra origins can be added with CLIENT_ORIGINS="https://a.com,https://b.com". */
const normaliseOrigin = (origin) => origin.trim().replace(/\/+$/, "").toLowerCase();

const ALLOWED_ORIGINS = new Set(
  [
    "https://lab-7-1-hjs3.onrender.com",
    "https://manthan-upadhyay1.github.io",
    ...(process.env.CLIENT_ORIGINS || "").split(","),
  ]
    .filter((o) => o.trim())
    .map(normaliseOrigin),
);

// Any port on localhost / 127.0.0.1 (Vite dev 5173, vite preview 4173, …)
const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

app.use(
  cors({
    origin(origin, callback) {
      // Requests without an Origin (curl, Postman, server-to-server) are allowed
      if (!origin) return callback(null, true);
      const clean = normaliseOrigin(origin);
      callback(null, ALLOWED_ORIGINS.has(clean) || LOCAL_ORIGIN.test(clean));
    },
  }),
);

// The assistant route parses its own (larger) bodies
app.use((req, res, next) => (req.path.startsWith("/assistant") ? next() : express.json({ limit: "250kb" })(req, res, next)));

/* ---------- MongoDB connection ----------
   Mongoose does not retry a failed *first* connection, so if MongoDB was not
   up when the server started, the API used to answer 503 forever.
   Retry with a growing delay instead. */
let retryDelay = 2000;
async function connectWithRetry() {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    retryDelay = 2000;
  } catch (err) {
    console.error(`MongoDB connection failed: ${err.message}`);
    console.error(`Retrying in ${retryDelay / 1000}s… (is MongoDB running, and is MONGO_URI correct?)`);
    setTimeout(connectWithRetry, retryDelay);
    retryDelay = Math.min(retryDelay * 2, 30000);
  }
}

mongoose.connection.on("connected", () => console.log("MongoDB Connected Successfully"));
mongoose.connection.on("disconnected", () => console.warn("MongoDB disconnected"));
connectWithRetry();

const DB_STATES = ["disconnected", "connected", "connecting", "disconnecting"];

// Answer with a clear 503 instead of hanging when the database is down
const requireDatabase = (_req, res, next) =>
  mongoose.connection.readyState === 1
    ? next()
    : res.status(503).json({ message: "The database is not connected yet. Try again in a few seconds." });

/* ---------- Routes ---------- */
app.get("/", (_req, res) => {
  res.send("MERN Stack DineMate API Running...");
});

// Lets the client (and Render health checks) see whether the API and DB are up
app.get("/health", (_req, res) => {
  const database = DB_STATES[mongoose.connection.readyState] ?? "unknown";
  res.status(database === "connected" ? 200 : 503).json({ api: "ok", database });
});

app.use("/auth", authRoutes);
app.use("/profiles", requireDatabase, profileRoutes);
app.use("/visits", requireDatabase, visitRoutes);
app.use("/recommend", recommendRoutes);
app.use("/assistant", require("./routes/assistant"));

/* ---------- Error handling ---------- */
app.use((_req, res) => res.status(404).json({ message: "Route not found" }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.name === "ValidationError") {
    const errors = Object.fromEntries(Object.entries(err.errors).map(([field, e]) => [field, e.message]));
    return res.status(400).json({ message: Object.values(errors)[0], errors });
  }
  if (err.name === "CastError") return res.status(400).json({ message: `Invalid value for ${err.path}` });
  if (/MongoNetwork|MongoServerSelection|MongooseServerSelection|MongoNotConnected|MongoTopology/.test(err.name)) {
    return res.status(503).json({ message: "Cannot reach MongoDB. Make sure it is running, then try again." });
  }
  if (err.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid JSON body" });
  if (err.type === "entity.too.large") return res.status(413).json({ message: "Request body is too large" });
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server" });
});

const server = app.listen(PORT, () => {
  console.log(`Server Running on Port ${PORT}`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Stop the other process or set PORT in server/.env.`);
    process.exit(1);
  }
  throw err;
});

// Close the DB connection cleanly on Ctrl+C / Render shutdown
const shutdown = async () => {
  server.close();
  await mongoose.disconnect().catch(() => {});
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
