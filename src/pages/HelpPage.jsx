import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronUp, ArrowLeft } from "lucide-react";

const faqs = [
  {
    q: "How do I place a bid on a stock lot?",
    a: "Go to the Stocklist page, choose an open listing, and click 'Buy or Make Offer'. Enter your USD rate and quantity, check the calculated total, and confirm your bid.",
  },
  {
    q: "Which currency is supported?",
    a: "All listings, bids, totals, and published results are strictly in USD ($). No multi-currency conversion is handled in the portal.",
  },
  {
    q: "Where can I see my submitted bids and results?",
    a: "Open 'Cart & Offers' from the side menu to view your submitted bids, and open 'Orders' to see published auction results.",
  },
  {
    q: "How do I change my password or account details?",
    a: "Account and password updates are managed by the Admin. Please contact your portal administrator if you need changes.",
  },
];

export default function HelpPage() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
            About & Help
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Learn how the USD-only Stock Bidding Portal works.
          </p>
        </div>
        <Link
          to="/listings"
          className="inline-flex min-h-10 items-center gap-1.5 self-start rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 shadow-xs transition-colors hover:bg-neutral-50 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 sm:self-auto"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Stocklist</span>
        </Link>
      </div>

      <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="text-base font-semibold tracking-tight text-neutral-900">
          How It Works
        </h2>
        <div className="mt-4 grid gap-3.5 sm:grid-cols-3">
          <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/80 p-4">
            <span className="inline-flex h-6 items-center rounded-md bg-neutral-900 px-2 text-[11px] font-semibold tabular-nums text-white">
              01
            </span>
            <p className="mt-3 text-sm font-semibold text-neutral-900">
              Browse Stocklist
            </p>
            <p className="mt-1 text-sm leading-relaxed text-neutral-600">
              Filter available stock by warehouse, category, grade, or manufacturer.
            </p>
          </div>
          <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/80 p-4">
            <span className="inline-flex h-6 items-center rounded-md bg-neutral-900 px-2 text-[11px] font-semibold tabular-nums text-white">
              02
            </span>
            <p className="mt-3 text-sm font-semibold text-neutral-900">
              Submit Offer (USD)
            </p>
            <p className="mt-1 text-sm leading-relaxed text-neutral-600">
              Enter your rate and quantity. Total is automatically calculated in USD.
            </p>
          </div>
          <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/80 p-4">
            <span className="inline-flex h-6 items-center rounded-md bg-neutral-900 px-2 text-[11px] font-semibold tabular-nums text-white">
              03
            </span>
            <p className="mt-3 text-sm font-semibold text-neutral-900">
              Track Results
            </p>
            <p className="mt-1 text-sm leading-relaxed text-neutral-600">
              Review submitted bids in Cart & Offers and final awards in Orders.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="text-base font-semibold tracking-tight text-neutral-900">
          Frequently Asked Questions
        </h2>
        <div className="mt-3 divide-y divide-neutral-200">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="py-1">
                <button
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 rounded-lg px-2 py-3 text-left text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                >
                  <span>{item.q}</span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-neutral-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-neutral-400" />
                  )}
                </button>
                {isOpen && (
                  <p className="px-2 pb-3.5 text-sm leading-relaxed text-neutral-600">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-5 shadow-xs sm:p-6">
        <h2 className="text-base font-semibold tracking-tight text-neutral-900">
          Need Account Help?
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-neutral-600">
          All user accounts, password resets, and schedule updates are handled by the portal Admin.
          Please reach out to your assigned administrator for access support.
        </p>
      </section>
    </div>
  );
}