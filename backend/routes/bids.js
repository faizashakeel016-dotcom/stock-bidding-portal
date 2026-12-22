const express = require("express");
const Bid = require("../models/Bid");
const { BID_STATUSES } = require("../models/Bid");
const Listing = require("../models/Listing");
const { nextSequence } = require("../models/Counter");

const router = express.Router();

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function nowText() {
  const date = new Date();
  const hours = date.getHours() % 12 || 12;
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const amPm = date.getHours() < 12 ? "AM" : "PM";
  return months[date.getMonth()] + " " + date.getDate() + ", " + date.getFullYear() + " - " + hours + ":" + minutes + " " + amPm;
}

function toUsd(value) {
  return Math.round(Number(value) * 100) / 100;
}

router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.userId) filter.userId = Number(req.query.userId);
    const bids = await Bid.find(filter).sort({ createdAt: -1 });
    res.json(bids);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const body = req.body || {};
    const rateUsd = toUsd(body.rateUsd);
    const quantity = Number(body.quantity);

    if (!body.listingCode) {
      return res.status(400).json({ message: "listingCode is required." });
    }
    if (body.userId === undefined || !body.bidder) {
      return res.status(400).json({ message: "userId and bidder are required." });
    }
    if (!(rateUsd > 0)) {
      return res.status(400).json({ message: "Rate must be a USD amount above $0." });
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: "Quantity must be a whole number of 1 or more." });
    }

    const listing = await Listing.findOne({ listingCode: String(body.listingCode).toUpperCase() });
    if (!listing) {
      return res.status(404).json({ message: `Listing ${body.listingCode} was not found.` });
    }
    if (listing.status !== "Open") {
      return res.status(409).json({ message: `Listing ${listing.listingCode} is ${listing.status}, so bids are not accepted.` });
    }
    if (quantity > listing.quantity) {
      return res.status(400).json({ message: `Only ${listing.quantity} ${listing.unit} available for ${listing.listingCode}.` });
    }

    const seq = await nextSequence("bidRef");
    const bid = await Bid.create({
      bidRef: "BID-" + seq,
      userId: Number(body.userId),
      bidder: body.bidder,
      listingCode: listing.listingCode,
      title: listing.title,
      rateUsd,
      quantity,
      totalUsd: toUsd(rateUsd * quantity),
      status: "Submitted",
      timestamp: nowText(),
    });

    res.status(201).json(bid);
  } catch (error) {
    next(error);
  }
});

router.patch("/:bidRef", async (req, res, next) => {
  try {
    const body = req.body || {};
    const bid = await Bid.findOne({ bidRef: req.params.bidRef });

    if (!bid) {
      return res.status(404).json({ message: `Bid ${req.params.bidRef} was not found.` });
    }

    if (body.status !== undefined) {
      if (!BID_STATUSES.includes(body.status)) {
        return res.status(400).json({ message: `Status must be one of: ${BID_STATUSES.join(", ")}.` });
      }
      bid.status = body.status;
    }

    if (body.counterRateUsd !== undefined) {
      if (body.counterRateUsd !== null && !(Number(body.counterRateUsd) > 0)) {
        return res.status(400).json({ message: "Counter rate must be a USD amount above $0." });
      }
      bid.counterRateUsd = body.counterRateUsd === null ? null : toUsd(body.counterRateUsd);
    }

    if (body.rateUsd !== undefined) {
      if (!(Number(body.rateUsd) > 0)) {
        return res.status(400).json({ message: "Rate must be a USD amount above $0." });
      }
      bid.rateUsd = toUsd(body.rateUsd);
    }

    bid.totalUsd = toUsd(bid.rateUsd * bid.quantity);
    await bid.save();

    res.json(bid);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
