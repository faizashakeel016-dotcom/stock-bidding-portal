const mongoose = require("mongoose");

const LISTING_STATUSES = ["Open", "Upcoming", "Closed"];

const listingSchema = new mongoose.Schema(
  {
    id: { type: Number },
    listingCode: { type: String, required: true, unique: true, trim: true, uppercase: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, default: "" },
    manufacturer: { type: String, default: "" },
    grade: { type: String, default: "" },
    warehouse: { type: String, default: "" },
    lockStatus: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 1 },
    unit: { type: String, default: "pcs" },
    startingRateUsd: { type: Number, required: true, min: 0.01 },
    status: { type: String, enum: LISTING_STATUSES, default: "Open" },
    scheduleId: { type: String, default: "" },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        if (ret.id === undefined || ret.id === null) ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const Listing = mongoose.model("Listing", listingSchema);

module.exports = Listing;
module.exports.LISTING_STATUSES = LISTING_STATUSES;
