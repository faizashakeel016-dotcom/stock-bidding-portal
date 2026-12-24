const mongoose = require("mongoose");

const RESULT_STATUSES = ["Awarded", "Closed", "No Sale"];

const resultSchema = new mongoose.Schema(
  {
    stockCode: { type: String, required: true, trim: true, uppercase: true },
    winnerName: { type: String, trim: true, default: "" },
    bidderEmail: { type: String, trim: true, lowercase: true, default: "" },
    winningBidUsd: { type: Number, min: 0, default: 0 },
    status: { type: String, enum: RESULT_STATUSES, default: "Awarded" },
    resultDate: { type: Date, default: Date.now },
    notes: { type: String, trim: true, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const Result = mongoose.model("Result", resultSchema);

module.exports = Result;
module.exports.RESULT_STATUSES = RESULT_STATUSES;
