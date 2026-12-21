import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { statusColors } from "../data/mockBiddingData.js";

const groups = [
  { status: "Open", title: "Open Rounds", empty: "No round is open right now." },
  { status: "Upcoming", title: "Upcoming Rounds", empty: "No upcoming rounds yet." },
  { status: "Closed", title: "Closed Rounds", empty: "No closed rounds yet." },
];

export default function SchedulesPage({ schedules = [] }) {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Bidding Schedules</h1>
          <p className="text-sm text-neutral-600">Open, upcoming and closed bidding rounds. All prices in USD ($).</p>
        </div>
        <Link
          to="/listings"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Stocklist
        </Link>
      </div>

      {groups.map((group) => {
        const rounds = schedules.filter((s) => s.status === group.status);
        return (
          <section key={group.status} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-neutral-900">{group.title}</h2>
              <span className="rounded-full bg-neutral-200 px-2.5 py-0.5 text-xs font-semibold text-neutral-700 tabular-nums">
                {rounds.length}
              </span>
            </div>

            {rounds.length === 0 ? (
              <p className="rounded-xl border border-dashed border-neutral-300 bg-white p-5 text-sm text-neutral-500">
                {group.empty}
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {rounds.map((s) => (
                  <div key={s.id} className="rounded-xl border border-neutral-200 bg-white p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-neutral-500">{s.id}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          statusColors[s.status] || "bg-neutral-100 text-neutral-700"
                        }`}
                      >
                        {s.status}
                      </span>
                    </div>
                    <p className="mt-2 font-semibold text-neutral-900">{s.name}</p>
                    <div className="mt-3 grid grid-cols-2 gap-3 border-t border-neutral-100 pt-3 text-sm">
                      <div>
                        <p className="text-xs text-neutral-500">Opens</p>
                        <p className="font-medium text-neutral-800 tabular-nums">{s.opens}</p>
                      </div>
                      <div>
                        <p className="text-xs text-neutral-500">Closes</p>
                        <p className="font-medium text-neutral-800 tabular-nums">{s.closes}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
