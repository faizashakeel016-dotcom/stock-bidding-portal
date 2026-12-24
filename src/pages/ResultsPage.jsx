import { Trophy } from "lucide-react";
import { formatUsd } from "../data/mockBiddingData.js";
import { formatDate } from "../utils/formatDate.js";
import { resultStatusColors } from "../utils/resultStatus.js";

function StatusBadge({ status }) {
  return (
    <span
      className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${
        resultStatusColors[status] || "bg-neutral-100 text-neutral-700"
      }`}
    >
      {status}
    </span>
  );
}

export default function ResultsPage({ results = [], isLoading = false }) {
  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white">
          <Trophy className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Results / Winners</h1>
          <p className="text-sm text-neutral-600">Official results published by the portal admin. All amounts in USD ($).</p>
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-neutral-500">Loading results...</p>
      ) : results.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-neutral-900">No results published yet</p>
          <p className="mt-1 text-sm text-neutral-500">Winners appear here once the admin publishes them.</p>
        </div>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {results.map((item) => (
              <div key={item.id} className="rounded-xl border border-neutral-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">{item.stockCode}</p>
                    <p className="text-sm text-neutral-700">{item.winnerName || "—"}</p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-neutral-100 pt-3 text-sm">
                  <div>
                    <p className="text-xs text-neutral-500">Winning Bid</p>
                    <p className="font-semibold tabular-nums">{item.winningBidUsd > 0 ? formatUsd(item.winningBidUsd) : "—"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-neutral-500">Date</p>
                    <p className="tabular-nums">{formatDate(item.resultDate)}</p>
                  </div>
                </div>
                {item.notes && <p className="mt-2 text-xs text-neutral-500">{item.notes}</p>}
              </div>
            ))}
          </div>

          <div className="hidden max-h-[70vh] overflow-auto rounded-xl border border-neutral-200 bg-white md:block">
            <table className="min-w-full text-left text-sm">
              <thead className="sticky top-0 bg-neutral-50 text-xs font-semibold uppercase text-neutral-500 shadow-[0_1px_0_#e5e5e5]">
                <tr>
                  <th className="px-4 py-3">Stock Code</th>
                  <th className="px-4 py-3">Winner Name</th>
                  <th className="px-4 py-3 text-right">Winning Bid (USD)</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {results.map((item) => (
                  <tr key={item.id}>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-neutral-900">{item.stockCode}</td>
                    <td className="px-4 py-3 text-neutral-800">{item.winnerName || "—"}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums">
                      {item.winningBidUsd > 0 ? formatUsd(item.winningBidUsd) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 tabular-nums text-neutral-600">{formatDate(item.resultDate)}</td>
                    <td className="max-w-64 px-4 py-3 text-xs text-neutral-600">{item.notes || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-neutral-500">
            <span className="tabular-nums">{results.length}</span> published results · All amounts in USD ($)
          </p>
        </>
      )}
    </div>
  );
}
