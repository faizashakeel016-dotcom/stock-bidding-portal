require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const Listing = require("./models/Listing");
const Bid = require("./models/Bid");
const User = require("./models/User");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { ensureSequenceAtLeast } = require("./models/Counter");
const seedData = require("./data/seedData");
const listingRoutes = require("./routes/listings");
const bidRoutes = require("./routes/bids");
const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin");
const resultRoutes = require("./routes/results");

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/stock_bidding_portal";
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

const app = express();

app.use(cors({ origin: CLIENT_ORIGIN.split(",").map((origin) => origin.trim()) }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(dbConnected ? 200 : 503).json({
    ok: dbConnected,
    database: mongoose.connection.name,
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/bids", bidRoutes);
app.use("/api/results", resultRoutes);

app.use("/api", (req, res) => {
  res.status(404).json({ message: `No API route for ${req.method} ${req.originalUrl}` });
});

app.use((error, req, res, next) => {
  if (error.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "File is too large. The limit is 5 MB." });
  }
  if (error.name === "MulterError") {
    return res.status(400).json({ message: "Upload one .xlsx or .csv file in the \"file\" field." });
  }
  if (error.message === "ONLY_XLSX_CSV") {
    return res.status(400).json({ message: "Only .xlsx and .csv files are allowed." });
  }
  if (error.code === 11000) {
    const keyValue = error.keyValue || {};
    const field = Object.keys(keyValue)[0];
    const detail = field ? `${field} "${keyValue[field]}" already exists.` : "A duplicate value already exists.";
    return res.status(409).json({ message: detail });
  }
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body is not valid JSON." });
  }
  console.error(error);
  const showDetail = process.env.NODE_ENV !== "production";
  res.status(500).json({
    message: showDetail
      ? `Server error: ${error.message}`
      : "Server error. Check the backend terminal for details.",
  });
});

async function seedIfEmpty() {
  if ((await Listing.countDocuments()) === 0) {
    await Listing.insertMany(seedData.listings);
    console.log(`Seeded ${seedData.listings.length} listings`);
  }
  if ((await Bid.countDocuments()) === 0) {
    await Bid.insertMany(seedData.bids);
    console.log(`Seeded ${seedData.bids.length} bids`);
  }

  const bidRefs = await Bid.find({}, { bidRef: 1 }).lean();
  const highest = bidRefs.reduce((max, bid) => {
    const match = /^BID-(\d+)/.exec(bid.bidRef || "");
    return match ? Math.max(max, Number(match[1])) : max;
  }, 1000);
  await ensureSequenceAtLeast("bidRef", highest);
}

async function seedAdmin() {
  const adminExists = await User.exists({ role: "admin" });
  if (adminExists) return;

  const email = (process.env.ADMIN_EMAIL || "admin@stockbidding.local").toLowerCase();
  let password = process.env.ADMIN_PASSWORD;
  const generated = !password;
  if (generated) password = crypto.randomBytes(9).toString("base64url");

  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({ name: "Portal Admin", email, passwordHash, role: "admin" });

  console.log(`Seeded admin account: ${email}`);
  if (generated) {
    console.log(`Generated admin password (shown once, change it later): ${password}`);
  } else {
    console.log("Admin password is the ADMIN_PASSWORD value in backend/.env");
  }
}

async function start() {
  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing in backend/.env. Add it and restart the server.");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI);
    console.log(`MongoDB connected: ${mongoose.connection.name}`);
    await Listing.init();
    await Bid.init();
    await User.init();
    await seedIfEmpty();
    await seedAdmin();

    app.listen(PORT, () => {
      console.log(`API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Could not start the server:", error.message);
    process.exit(1);
  }
}

start();
