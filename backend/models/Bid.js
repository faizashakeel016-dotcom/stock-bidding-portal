const mongoose = require("mongoose");

const BID_STATUSES = ["Submitted", "Countered", "In Cart", "Ordered", "Declined", "Won", "Lost"];

const bidSchema = new mongoose.Schema(
  {
    bidRef: { type: String, required: true, unique: true, trim: true },
    userId: { type: String, required: true },
    bidder: { type: String, required: true, trim: true },
    listingCode: { type: String, required: true, trim: true, uppercase: true },
    title: { type: String, required: true },
    rateUsd: { type: Number, required: true, min: 0.01 },
    counterRateUsd: { type: Number, default: null },
    quantity: { type: Number, required: true, min: 1 },
    totalUsd: { type: Number, required: true, min: 0 },
    status: { type: String, enum: BID_STATUSES, default: "Submitted" },
    timestamp: { type: String, required: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const Bid = mongoose.model("Bid", bidSchema);

module.exports = Bid;
module.exports.BID_STATUSES = BID_STATUSES;
