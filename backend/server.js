"use strict";

const crypto = require("node:crypto");
const { cleanText, makePlayerId, hashToken, publicPlayer } = require("./lib");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const { MongoClient } = require("mongodb");

const PORT = Number(process.env.PORT || 3000);
const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.MONGODB_DB || "hxh_hub";
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ||
  "https://novakflarebrand.github.io")
  .split(",").map((value) => value.trim()).filter(Boolean);

if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI. Configure it as a private backend environment variable.");
  process.exit(1);
}

const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    // Requests without Origin are server-to-server/health checks; browser origins must match.
    if (!origin || ALLOWED_ORIGINS.includes(origin)) return callback(null, true);
    return callback(new Error("Origin not allowed."));
  },
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  maxAge: 600
}));
app.use(express.json({ limit: "10kb", strict: true }));

const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 90,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests. Please wait a moment and try again." }
});
const accountCreationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many guest profiles were created from this connection. Try again later." }
});
const postingLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 12,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many posting attempts. Try again later." }
});
app.use("/api", generalLimiter);

let db;
let players;
let listings;

function cleanText(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ").trim().slice(0, maxLength);
}
function makePlayerId() {
  const part = () => crypto.randomBytes(3).toString("hex").toUpperCase();
  return "HXH-" + part() + "-" + part();
}
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
function publicPlayer(player) {
  return { playerId: player.playerId, displayName: player.displayName, createdAt: player.createdAt };
}
function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

const requirePlayer = asyncRoute(async (req, res, next) => {
  const header = req.get("authorization") || "";
  const match = /^Bearer ([A-Za-z0-9_-]{40,100})$/.exec(header);
  if (!match) return res.status(401).json({ error: "A valid Hub guest token is required." });
  const player = await players.findOne({ tokenHash: hashToken(match[1]) });
  if (!player) return res.status(401).json({ error: "Guest token not recognized. Restore your saved Hub token if you have one." });
  req.player = player;
  next();
});

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "hxh-hub-api", database: "connected" });
});

app.post("/api/players", accountCreationLimiter, asyncRoute(async (req, res) => {
  const displayName = cleanText(req.body && req.body.displayName, 24) || "Player";
  const token = crypto.randomBytes(32).toString("base64url");
  const player = {
    playerId: makePlayerId(),
    displayName,
    tokenHash: hashToken(token),
    createdAt: new Date(),
    lastPostAt: new Date(0)
  };
  await players.insertOne(player);
  // The raw token is returned once. Only its SHA-256 hash is stored in MongoDB.
  res.status(201).json({ player: publicPlayer(player), token, warning: "Save this private guest token in your own secure backup. It cannot be recovered by the Hub." });
}));

app.get("/api/profile", requirePlayer, (req, res) => {
  res.json({ player: publicPlayer(req.player) });
});

app.patch("/api/profile", requirePlayer, asyncRoute(async (req, res) => {
  const displayName = cleanText(req.body && req.body.displayName, 24);
  if (!displayName) return res.status(400).json({ error: "Display name must contain 1–24 characters." });
  await players.updateOne({ _id: req.player._id }, { $set: { displayName, updatedAt: new Date() } });
  res.json({ player: publicPlayer({ ...req.player, displayName }) });
}));

app.get("/api/listings", asyncRoute(async (req, res) => {
  const requested = Number.parseInt(req.query.limit, 10);
  const limit = Number.isFinite(requested) ? Math.min(100, Math.max(1, requested)) : 50;
  const documents = await listings.find({}, {
    projection: { _id: 0, listingId: 1, playerId: 1, owner: 1, offer: 1, want: 1, note: 1, createdAt: 1 }
  }).sort({ createdAt: -1 }).limit(limit).toArray();
  res.json({ listings: documents });
}));

app.post("/api/listings", postingLimiter, requirePlayer, asyncRoute(async (req, res) => {
  const offer = cleanText(req.body && req.body.offer, 100);
  const want = cleanText(req.body && req.body.want, 100);
  const note = cleanText(req.body && req.body.note, 140);
  if (!offer || !want) return res.status(400).json({ error: "Both Offering and Looking for are required." });

  const now = new Date();
  const cutoff = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  // The conditional update is atomic, so two simultaneous requests cannot both
  // bypass the 24-hour posting cooldown for the same guest account.
  const cooldown = await players.updateOne(
    { _id: req.player._id, lastPostAt: { $lte: cutoff } },
    { $set: { lastPostAt: now } }
  );
  if (cooldown.modifiedCount !== 1) {
    const current = await players.findOne({ _id: req.player._id }, { projection: { lastPostAt: 1 } });
    const nextAt = new Date(new Date(current.lastPostAt).getTime() + 24 * 60 * 60 * 1000);
    return res.status(429).json({ error: "This guest profile has already posted in the last 24 hours.", nextPostAt: nextAt.toISOString() });
  }

  const listing = {
    listingId: crypto.randomUUID(),
    playerId: req.player.playerId,
    owner: req.player.displayName,
    offer,
    want,
    note,
    createdAt: now
  };
  await listings.insertOne(listing);
  res.status(201).json({ listing });
}));

app.delete("/api/listings/:listingId", requirePlayer, asyncRoute(async (req, res) => {
  const result = await listings.deleteOne({
    listingId: cleanText(req.params.listingId, 80),
    playerId: req.player.playerId
  });
  if (!result.deletedCount) return res.status(404).json({ error: "Listing not found, or it belongs to another player." });
  res.json({ deleted: true });
}));

app.use((req, res) => res.status(404).json({ error: "API route not found." }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error && error.message === "Origin not allowed.") {
    return res.status(403).json({ error: "This website origin is not allowed to use the Hub API." });
  }
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ error: "Request body must be valid JSON." });
  }
  console.error("API request failed:", error && error.message ? error.message : "Unknown error");
  res.status(500).json({ error: "The Hub API could not complete that request." });
});

async function start() {
  const client = new MongoClient(MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 10
  });
  await client.connect();
  db = client.db(DB_NAME);
  players = db.collection("players");
  listings = db.collection("listings");

  await Promise.all([
    players.createIndex({ playerId: 1 }, { unique: true }),
    players.createIndex({ tokenHash: 1 }, { unique: true }),
    listings.createIndex({ listingId: 1 }, { unique: true }),
    listings.createIndex({ createdAt: -1 }),
    listings.createIndex({ playerId: 1, createdAt: -1 })
  ]);

  app.listen(PORT, () => {
    console.log("HERO x HERO Hub API listening on port " + PORT);
    console.log("MongoDB database: " + DB_NAME);
    console.log("Allowed website origins: " + ALLOWED_ORIGINS.join(", "));
  });
}

start().catch((error) => {
  console.error("Could not start the Hub API:", error.message);
  process.exit(1);
});
