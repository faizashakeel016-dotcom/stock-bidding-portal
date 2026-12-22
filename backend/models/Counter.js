const mongoose = require("mongoose");

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.model("Counter", counterSchema);

async function nextSequence(name) {
  const counter = await Counter.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return counter.seq;
}

async function ensureSequenceAtLeast(name, value) {
  await Counter.updateOne({ _id: name }, { $max: { seq: value } }, { upsert: true });
}

module.exports = { Counter, nextSequence, ensureSequenceAtLeast };
