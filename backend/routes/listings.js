const express = require("express");
const Listing = require("../models/Listing");
const { LISTING_STATUSES } = require("../models/Listing");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const listings = await Listing.find().sort({ createdAt: -1 });
    res.json(listings);
  } catch (error) {
    next(error);
  }
});

router.post("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const body = req.body || {};
    const quantity = Number(body.quantity);
    const startingRateUsd = Number(body.startingRateUsd);

    if (!body.listingCode || !body.title) {
      return res.status(400).json({ message: "listingCode and title are required." });
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: "Quantity must be a whole number of 1 or more." });
    }
    if (!(startingRateUsd > 0)) {
      return res.status(400).json({ message: "Starting rate must be a USD amount above $0." });
    }
    if (body.status && !LISTING_STATUSES.includes(body.status)) {
      return res.status(400).json({ message: "Status must be Open, Upcoming or Closed." });
    }

    const listing = await Listing.create({
      id: Number(body.id) || Date.now(),
      listingCode: body.listingCode,
      title: body.title,
      category: body.category,
      manufacturer: body.manufacturer,
      grade: body.grade,
      warehouse: body.warehouse,
      lockStatus: body.lockStatus,
      quantity,
      unit: body.unit || "pcs",
      startingRateUsd,
      status: body.status || "Open",
      scheduleId: body.scheduleId,
    });

    res.status(201).json(listing);
  } catch (error) {
    next(error);
  }
});

router.patch("/:listingCode/status", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!LISTING_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Status must be Open, Upcoming or Closed." });
    }

    const listing = await Listing.findOneAndUpdate(
      { listingCode: req.params.listingCode.toUpperCase() },
      { status },
      { new: true, runValidators: true }
    );

    if (!listing) {
      return res.status(404).json({ message: `Listing ${req.params.listingCode} was not found.` });
    }

    res.json(listing);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
