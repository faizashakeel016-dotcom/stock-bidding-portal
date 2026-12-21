import { useState } from "react";
import { X } from "lucide-react";
import { formatUsd } from "../data/mockBiddingData.js";

export default function BidConfirmModal({ listing, onClose, onConfirm }) {
  const [rateUsd, setRateUsd] = useState(String(listing.startingRateUsd || ""));
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const numericRate = Number(rateUsd);
  const numericQty = Number(quantity);
  const totalUsd =
    numericRate > 0 && numericQty > 0 ? numericRate * numericQty : 0;

  const startingRate = Number(listing.startingRateUsd) || 0;
  const rateDiff = numericRate - startingRate;
  const unit = listing.unit || "pcs";

  let rateHint = "";
  let rateHintColor = "text-neutral-500";
  if (rateUsd !== "" && numericRate > 0) {
    if (rateDiff > 0) {
      rateHint = "+" + formatUsd(rateDiff) + " / " + unit + " vs starting";
      rateHintColor = "text-green-700";
    } else if (rateDiff < 0) {
      rateHint = "-" + formatUsd(-rateDiff) + " / " + unit + " below starting";
      rateHintColor = "text-amber-700";
    } else {
      rateHint = "Same as starting rate";
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!numericRate || numericRate <= 0) {
      setError("Please enter a valid USD rate.");
      return;
    }
    if (!numericQty || numericQty <= 0 || numericQty > listing.quantity) {
      setError(`Quantity must be between 1 and ${listing.quantity}.`);
      return;
    }

    setError("");
    setIsSubmitting(true);
    onConfirm({
      listingCode: listing.listingCode,
      title: listing.title,
      rateUsd: numericRate,
      quantity: numericQty,
      totalUsd,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} />

      <div className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-4 shadow-xl sm:p-5">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">Buy or Make Offer</h2>
            <p className="text-xs text-neutral-500">
              {listing.listingCode} • {listing.title}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-neutral-50 p-3 text-xs">
          <div>
            <p className="text-neutral-500">Starting Rate</p>
            <p className="text-sm font-semibold text-neutral-900 tabular-nums">{formatUsd(listing.startingRateUsd)}</p>
          </div>
          <div>
            <p className="text-neutral-500">Available</p>
            <p className="text-sm font-semibold text-neutral-900 tabular-nums">
              {listing.quantity} {listing.unit || "pcs"}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-medium text-neutral-700">
              Offer Rate (USD per {listing.unit || "pcs"})
            </label>
            <input
              type="number"
              step="0.01"
              value={rateUsd}
              onChange={(e) => setRateUsd(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm tabular-nums outline-none focus:border-neutral-900"
            />
            {rateHint && <p className={`mt-1 text-xs font-medium tabular-nums ${rateHintColor}`}>{rateHint}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700">
              Quantity (Max: {listing.quantity})
            </label>
            <input
              type="number"
              min="1"
              max={listing.quantity}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm tabular-nums outline-none focus:border-neutral-900"
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-neutral-200 px-3 py-2.5 text-sm">
            <span className="text-neutral-600">Estimated Total (USD)</span>
            <span className="font-bold text-neutral-900 tabular-nums">{formatUsd(totalUsd)}</span>
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-400"
            >
              {isSubmitting ? "Submitting..." : "Confirm Bid"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}