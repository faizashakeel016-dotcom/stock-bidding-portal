import { X } from "lucide-react";
import { formatUsd, statusColors } from "../data/mockBiddingData.js";

export default function LotDetailModal({ listing, onClose, onBuy }) {
  const details = [
    { label: "Warehouse", value: listing.warehouse },
    { label: "Lock Status", value: listing.lockStatus },
    { label: "Grade", value: listing.grade },
    { label: "Category", value: listing.category },
    { label: "Manufacturer", value: listing.manufacturer },
    { label: "Quantity", value: listing.quantity + " " + (listing.unit || "pcs") },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} />

      <div className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-4 shadow-xl sm:p-5">
        <div className="flex items-start justify-between gap-3 border-b border-neutral-200 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-neutral-500">{listing.listingCode}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  statusColors[listing.status] || "bg-neutral-100 text-neutral-700"
                }`}
              >
                {listing.status}
              </span>
            </div>
            <h2 className="mt-1 text-lg font-semibold text-neutral-900">{listing.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
            aria-label="Close lot details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 rounded-lg bg-neutral-900 p-4 text-white">
          <p className="text-xs text-neutral-400">Starting Rate</p>
          <p className="text-2xl font-bold tabular-nums">
            {formatUsd(listing.startingRateUsd)}
            <span className="ml-1 text-sm font-normal text-neutral-400">/ {listing.unit || "pcs"}</span>
          </p>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3">
          {details.map((item) => (
            <div key={item.label} className="rounded-lg border border-neutral-200 p-3">
              <dt className="text-xs text-neutral-500">{item.label}</dt>
              <dd className="mt-0.5 text-sm font-semibold text-neutral-900 tabular-nums">{item.value || "—"}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            Close
          </button>
          <button
            onClick={() => onBuy(listing)}
            disabled={listing.status !== "Open"}
            className="flex-1 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
          >
            {listing.status === "Open" ? "Buy or Make Offer" : `${listing.status} Lot`}
          </button>
        </div>
      </div>
    </div>
  );
}
