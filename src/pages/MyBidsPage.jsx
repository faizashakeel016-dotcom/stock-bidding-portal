import { useState } from "react";
import { Link } from "react-router-dom";
import { Download } from "lucide-react";
import { formatUsd, statusColors } from "../data/mockBiddingData.js";
import { exportCsv } from "../utils/exportCsv.js";

const filterPills = ["All", "Submitted", "Countered", "Won"];
const activeStatuses = ["Submitted", "Countered", "In Cart"];

function StatusBadge({ status }) {
  return (
    <span
      className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${
        statusColors[status] || "bg-neutral-100 text-neutral-700"
      }`}
    >
      {status}
    </span>
  );
}

function NewBadge() {
  return (
    <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] font-bold uppercase text-white">New</span>
  );
}

export default function MyBidsPage({ bids = [], user, newBidRef = "", onAcceptCounter, onDeclineCounter }) {
  const [statusFilter, setStatusFilter] = useState("All");

  const userBids = user?.role === "admin"
    ? bids
    : bids.filter((b) => b.userId === user?.id || b.bidder === user?.name);

  const newBid = userBids.filter((b) => b.bidRef === newBidRef);
  const otherBids = userBids.filter((b) => b.bidRef !== newBidRef);
  const sortedBids = [...newBid, ...otherBids];

  const visibleBids = sortedBids.filter((b) => statusFilter === "All" || b.status === statusFilter);

  const activeBids = userBids.filter((b) => activeStatuses.includes(b.status));
  const counteredCount = userBids.filter((b) => b.status === "Countered").length;
  const estimatedTotal = activeBids.reduce((sum, b) => sum + Number(b.totalUsd ?? b.rateUsd * b.quantity), 0);

  const stats = [
    { label: "Active Bids", value: activeBids.length },
    { label: "Countered", value: counteredCount },
    { label: "Estimated USD Total", value: formatUsd(estimatedTotal) },
  ];

  const canRespond = Boolean(onAcceptCounter || onDeclineCounter);

  const handleExport = () => {
    exportCsv("my-bids.csv", visibleBids, [
      { key: "bidRef", label: "Bid Ref" },
      { key: "listingCode", label: "Listing Code" },
      { key: "title", label: "Title" },
      { key: "rateUsd", label: "Rate (USD)" },
      { key: "counterRateUsd", label: "Counter Rate (USD)" },
      { key: "quantity", label: "Quantity" },
      { key: "totalUsd", label: "Total (USD)" },
      { key: "status", label: "Status" },
      { key: "timestamp", label: "Submitted At" },
    ]);
  };

  const renderCounterActions = (bid) => {
    if (bid.status !== "Countered" || !canRespond) return null;
    return (
      <div className="flex gap-2">
        {onAcceptCounter && (
          <button
            onClick={() => onAcceptCounter(bid.bidRef)}
            className="rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-neutral-800"
          >
            Accept Counter
          </button>
        )}
        {onDeclineCounter && (
          <button
            onClick={() => onDeclineCounter(bid.bidRef)}
            className="rounded-md border border-neutral-300 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
          >
            Decline
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Cart & Offers</h1>
          <p className="text-sm text-neutral-600">
            Review your submitted bids and counter offers in USD ($). Newest bids are shown first.
          </p>
        </div>
        <button
          onClick={handleExport}
          disabled={visibleBids.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-100 disabled:cursor-not-allowed disabled:text-neutral-400"
        >
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </div>

      <div className="grid grid-cols-3 divide-x divide-neutral-200 rounded-xl border border-neutral-200 bg-white">
        {stats.map((item) => (
          <div key={item.label} className="p-3 sm:p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">{item.label}</p>
            <p className="mt-1 text-lg font-bold text-neutral-900 tabular-nums sm:text-2xl">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {filterPills.map((pill) => {
          const count = pill === "All" ? userBids.length : userBids.filter((b) => b.status === pill).length;
          const isActive = statusFilter === pill;
          return (
            <button
              key={pill}
              onClick={() => setStatusFilter(pill)}
              aria-pressed={isActive}
              className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium ${
                isActive
                  ? "border-neutral-900 bg-neutral-900 text-white"
                  : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100"
              }`}
            >
              {pill} <span className="tabular-nums opacity-70">{count}</span>
            </button>
          );
        })}
      </div>

      {userBids.length === 0 ? (
        <div className="rounded-xl border border-neutral-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-neutral-900">No bids submitted yet</p>
          <p className="mt-1 text-sm text-neutral-500">
            Explore open warehouse stock lots to submit your first USD offer.
          </p>
          <Link
            to="/listings"
            className="mt-4 inline-block rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Browse Stocklist
          </Link>
        </div>
      ) : visibleBids.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
          No bids with status "{statusFilter}".
        </div>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {visibleBids.map((bid) => {
              const isNew = bid.bidRef === newBidRef;
              return (
                <div
                  key={bid.bidRef}
                  className={`rounded-xl border bg-white p-4 ${isNew ? "border-neutral-900" : "border-neutral-200"}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-neutral-900">{bid.bidRef}</span>
                        {isNew && <NewBadge />}
                      </div>
                      <p className="mt-0.5 text-sm text-neutral-800">{bid.title}</p>
                      <p className="text-xs text-neutral-500">{bid.listingCode}</p>
                    </div>
                    <StatusBadge status={bid.status} />
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 border-t border-neutral-100 pt-3 text-sm">
                    <div>
                      <p className="text-xs text-neutral-500">Rate</p>
                      <p className="font-medium tabular-nums">{formatUsd(bid.rateUsd)}</p>
                      {bid.counterRateUsd ? (
                        <p className="text-xs text-blue-700 tabular-nums">Counter {formatUsd(bid.counterRateUsd)}</p>
                      ) : null}
                    </div>
                    <div>
                      <p className="text-xs text-neutral-500">Qty</p>
                      <p className="font-medium tabular-nums">{bid.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-neutral-500">Total</p>
                      <p className="font-semibold tabular-nums">{formatUsd(bid.totalUsd ?? bid.rateUsd * bid.quantity)}</p>
                    </div>
                  </div>
                  {bid.status === "Countered" && canRespond && <div className="mt-3">{renderCounterActions(bid)}</div>}
                </div>
              );
            })}
          </div>

          <div className="hidden max-h-[70vh] overflow-auto rounded-xl border border-neutral-200 bg-white md:block">
            <table className="min-w-full text-left text-sm">
              <thead className="sticky top-0 z-10 bg-neutral-50 text-xs font-semibold uppercase text-neutral-500 shadow-[0_1px_0_#e5e5e5]">
                <tr>
                  <th className="px-4 py-3">Ref</th>
                  <th className="px-4 py-3">Listing</th>
                  <th className="px-4 py-3 text-right">Rate (USD)</th>
                  <th className="px-4 py-3 text-right">Qty</th>
                  <th className="px-4 py-3 text-right">Total (USD)</th>
                  <th className="px-4 py-3">Status</th>
                  {canRespond && <th className="px-4 py-3">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {visibleBids.map((bid) => {
                  const isNew = bid.bidRef === newBidRef;
                  return (
                    <tr key={bid.bidRef} className={isNew ? "bg-neutral-100" : ""}>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-neutral-900">{bid.bidRef}</span>
                          {isNew && <NewBadge />}
                        </div>
                        {bid.timestamp && <p className="text-xs text-neutral-500 tabular-nums">{bid.timestamp}</p>}
                      </td>
                      <td className="min-w-44 px-4 py-3">
                        <p className="font-medium text-neutral-900">{bid.title}</p>
                        <p className="text-xs text-neutral-500">{bid.listingCode}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                        {formatUsd(bid.rateUsd)}
                        {bid.counterRateUsd ? (
                          <p className="text-xs text-blue-700">Counter: {formatUsd(bid.counterRateUsd)}</p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">{bid.quantity}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-neutral-900 tabular-nums">
                        {formatUsd(bid.totalUsd ?? bid.rateUsd * bid.quantity)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={bid.status} />
                      </td>
                      {canRespond && <td className="whitespace-nowrap px-4 py-3">{renderCounterActions(bid)}</td>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-neutral-500">
            Showing <span className="tabular-nums">{visibleBids.length}</span> of{" "}
            <span className="tabular-nums">{userBids.length}</span> bids · All amounts in USD ($)
          </p>
        </>
      )}
    </div>
  );
}
