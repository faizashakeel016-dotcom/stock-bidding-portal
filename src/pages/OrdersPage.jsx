import { Link } from "react-router-dom";
import { ClipboardList, Download, Trophy } from "lucide-react";
import { formatUsd, statusColors } from "../data/mockBiddingData.js";
import { exportCsv } from "../utils/exportCsv.js";

function SectionHeader({ icon, title, count, text, onExport }) {
  const Icon = icon;
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-900 text-white">
          <Icon className="h-4 w-4" />
        </span>
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-neutral-900">
            {title}
            <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-xs font-semibold text-neutral-700 tabular-nums">
              {count}
            </span>
          </h2>
          <p className="text-sm text-neutral-500">{text}</p>
        </div>
      </div>
      <button
        onClick={onExport}
        disabled={count === 0}
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-800 hover:bg-neutral-100 disabled:cursor-not-allowed disabled:text-neutral-400"
      >
        <Download className="h-4 w-4" /> Export CSV
      </button>
    </div>
  );
}

function EmptyState({ title, text }) {
  return (
    <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-8 text-center">
      <p className="text-base font-semibold text-neutral-900">{title}</p>
      <p className="mt-1 text-sm text-neutral-500">{text}</p>
      <Link
        to="/listings"
        className="mt-4 inline-block rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
      >
        Browse Stocklist
      </Link>
    </div>
  );
}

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

const tableBox = "hidden max-h-[60vh] overflow-auto rounded-xl border border-neutral-200 bg-white md:block";
const headRow = "sticky top-0 z-10 bg-neutral-50 text-xs font-semibold uppercase text-neutral-500 shadow-[0_1px_0_#e5e5e5]";

export default function OrdersPage({ orders = [], results = [], bids = [], user, only = "all" }) {
  const visibleOrders =
    user?.role === "admin"
      ? orders
      : orders.filter((o) => o.userId === user?.id || !o.userId);

  const myBidRefs = bids.filter((b) => b.userId === user?.id).map((b) => b.bidRef);
  const myListingCodes = bids.filter((b) => b.userId === user?.id).map((b) => b.listingCode);

  const getMyResult = (result) => {
    if (myBidRefs.includes(result.winningBidRef)) return "Won";
    if (myListingCodes.includes(result.listingCode)) return "Lost";
    return "";
  };

  const resultRows = results.map((r) => ({ ...r, myResult: getMyResult(r) }));

  const showOrders = only !== "results";
  const showResults = only !== "orders";

  const exportOrders = () => {
    exportCsv(
      "awarded-orders.csv",
      visibleOrders.map((o) => ({ ...o, totalUsd: o.totalUsd ?? o.rateUsd * o.quantity })),
      [
        { key: "orderRef", label: "Order Ref" },
        { key: "bidRef", label: "Bid Ref" },
        { key: "listingCode", label: "Listing Code" },
        { key: "title", label: "Title" },
        { key: "rateUsd", label: "Rate (USD)" },
        { key: "quantity", label: "Quantity" },
        { key: "totalUsd", label: "Total (USD)" },
        { key: "status", label: "Status" },
      ]
    );
  };

  const exportResults = () => {
    exportCsv("published-results.csv", resultRows, [
      { key: "listingCode", label: "Listing Code" },
      { key: "title", label: "Title" },
      { key: "winningBidRef", label: "Winning Bid" },
      { key: "winningRateUsd", label: "Winning Rate (USD)" },
      { key: "winningQuantity", label: "Winning Quantity" },
      { key: "myResult", label: "Your Result" },
    ]);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">
          {only === "results" ? "Published Results" : only === "orders" ? "Awarded Orders" : "Orders & Results"}
        </h1>
        <p className="text-sm text-neutral-600">
          {only === "results"
            ? "Final auction results for closed lots in USD ($)."
            : only === "orders"
              ? "Lots awarded to you, in USD ($). Official winners are listed on the Results page."
              : "Awarded purchase orders and published auction results in USD ($)."}
        </p>
      </div>

      {showOrders && (
        <section className="space-y-3">
          <SectionHeader
            icon={ClipboardList}
            title="Awarded Orders"
            count={visibleOrders.length}
            text="Lots awarded to you. No payment is taken in the portal."
            onExport={exportOrders}
          />

          {visibleOrders.length === 0 ? (
            <EmptyState title="No awarded orders yet" text="When Admin awards you a lot, the order appears here." />
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {visibleOrders.map((order) => (
                  <div key={order.orderRef} className="rounded-xl border border-neutral-200 bg-white p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-neutral-900">{order.orderRef}</p>
                        <p className="mt-0.5 text-sm text-neutral-800">{order.title}</p>
                        <p className="text-xs text-neutral-500">
                          {order.listingCode} · {order.bidRef}
                        </p>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 border-t border-neutral-100 pt-3 text-sm">
                      <div>
                        <p className="text-xs text-neutral-500">Rate</p>
                        <p className="font-medium tabular-nums">{formatUsd(order.rateUsd)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-neutral-500">Qty</p>
                        <p className="font-medium tabular-nums">{order.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-neutral-500">Total</p>
                        <p className="font-semibold tabular-nums">
                          {formatUsd(order.totalUsd ?? order.rateUsd * order.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className={tableBox}>
                <table className="min-w-full text-left text-sm">
                  <thead className={headRow}>
                    <tr>
                      <th className="px-4 py-3">Order Ref</th>
                      <th className="px-4 py-3">Bid Ref</th>
                      <th className="px-4 py-3">Listing</th>
                      <th className="px-4 py-3 text-right">Rate (USD)</th>
                      <th className="px-4 py-3 text-right">Qty</th>
                      <th className="px-4 py-3 text-right">Total (USD)</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {visibleOrders.map((order) => (
                      <tr key={order.orderRef}>
                        <td className="whitespace-nowrap px-4 py-3 font-medium text-neutral-900">{order.orderRef}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-neutral-600">{order.bidRef}</td>
                        <td className="min-w-44 px-4 py-3">
                          <p className="font-medium text-neutral-900">{order.title}</p>
                          <p className="text-xs text-neutral-500">{order.listingCode}</p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">{formatUsd(order.rateUsd)}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{order.quantity}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-neutral-900 tabular-nums">
                          {formatUsd(order.totalUsd ?? order.rateUsd * order.quantity)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={order.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      )}

      {showResults && (
        <section className="space-y-3">
          <SectionHeader
            icon={Trophy}
            title="Published Results"
            count={resultRows.length}
            text="Final winning rate and quantity for each closed lot."
            onExport={exportResults}
          />

          {resultRows.length === 0 ? (
            <EmptyState title="No results published yet" text="Results appear here after Admin closes a lot and publishes the winner." />
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {resultRows.map((r) => (
                  <div key={r.listingCode} className="rounded-xl border border-neutral-200 bg-white p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-neutral-900">{r.title}</p>
                        <p className="text-xs text-neutral-500">
                          {r.listingCode} · Winner {r.winningBidRef}
                        </p>
                      </div>
                      {r.myResult ? <StatusBadge status={r.myResult} /> : <span className="text-xs text-neutral-400">No bid</span>}
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 border-t border-neutral-100 pt-3 text-sm">
                      <div>
                        <p className="text-xs text-neutral-500">Winning Rate</p>
                        <p className="font-medium tabular-nums">{formatUsd(r.winningRateUsd)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-neutral-500">Qty</p>
                        <p className="font-medium tabular-nums">{r.winningQuantity}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className={tableBox}>
                <table className="min-w-full text-left text-sm">
                  <thead className={headRow}>
                    <tr>
                      <th className="px-4 py-3">Listing</th>
                      <th className="px-4 py-3">Winning Bid</th>
                      <th className="px-4 py-3 text-right">Rate (USD)</th>
                      <th className="px-4 py-3 text-right">Qty</th>
                      <th className="px-4 py-3">Your Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {resultRows.map((r) => (
                      <tr key={r.listingCode}>
                        <td className="min-w-44 px-4 py-3">
                          <p className="font-medium text-neutral-900">{r.title}</p>
                          <p className="text-xs text-neutral-500">{r.listingCode}</p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-neutral-700">{r.winningBidRef}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">{formatUsd(r.winningRateUsd)}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{r.winningQuantity}</td>
                        <td className="px-4 py-3">
                          {r.myResult ? <StatusBadge status={r.myResult} /> : <span className="text-xs text-neutral-400">No bid</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
