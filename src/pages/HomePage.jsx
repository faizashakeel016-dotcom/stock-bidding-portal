import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, CalendarClock, CircleDollarSign, UserPlus, Gavel, Trophy } from "lucide-react";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1684695749267-233af13276d0?fm=jpg&q=70&w=2000&auto=format&fit=crop";
const STOCK_IMAGE =
  "https://images.unsplash.com/photo-1620486240034-d69ee14142b8?fm=jpg&q=70&w=1200&auto=format&fit=crop";
const WAREHOUSE_IMAGE =
  "https://images.unsplash.com/photo-1642055514517-7b52288890ec?fm=jpg&q=70&w=1200&auto=format&fit=crop";

const reasons = [
  {
    icon: BadgeCheck,
    title: "Verified stock lots",
    text: "Every lot lists its warehouse, grade, lock status and exact quantity before you bid.",
  },
  {
    icon: CircleDollarSign,
    title: "Transparent USD pricing",
    text: "Starting rates, offers, counters and totals are all shown in USD ($). No currency guesswork.",
  },
  {
    icon: CalendarClock,
    title: "Scheduled bidding rounds",
    text: "Clear open and close times for each round, so your team can plan offers ahead.",
  },
];

const steps = [
  {
    icon: UserPlus,
    title: "Get your account",
    text: "Your portal admin creates your verified buyer account and shares your login.",
  },
  {
    icon: Gavel,
    title: "Place USD offers",
    text: "Pick a lot, enter your rate per unit and quantity, and confirm your offer.",
  },
  {
    icon: Trophy,
    title: "Review counters & win lots",
    text: "Accept or decline admin counters, then track awarded lots in Orders & Results.",
  },
];

function hideBrokenImage(event) {
  event.currentTarget.style.display = "none";
}

export default function HomePage({ user, listings = [], schedules = [] }) {
  const openLots = listings.filter((item) => item.status === "Open").length;
  const openRound = schedules.find((s) => s.status === "Open");

  return (
    <div>
      <section
        className="relative isolate overflow-hidden bg-emerald-950"
        style={{
          backgroundImage: `linear-gradient(100deg, rgba(2, 44, 34, 0.94) 0%, rgba(6, 78, 59, 0.82) 45%, rgba(23, 23, 23, 0.55) 100%), url("${HERO_IMAGE}")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-emerald-300/40 bg-emerald-400/10 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-100">
              B2B wholesale electronics · USD only
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Bid Smarter. Source Verified Wholesale Stock.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-emerald-50/90 sm:text-lg">
              Browse verified warehouse lots, submit offers in USD ($), and track counters and awards in real
              time, all from one workspace.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to={user ? "/listings" : "/login"}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 text-sm font-semibold text-emerald-950 hover:bg-emerald-400"
              >
                {user ? "Browse Stocklist" : "Login to Start Bidding"} <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center rounded-lg border border-white/40 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                How Bidding Works
              </a>
            </div>
          </div>

          <dl className="mt-14 grid max-w-2xl grid-cols-3 gap-4 border-t border-white/20 pt-6 text-white">
            <div>
              <dt className="text-xs text-emerald-200">Open lots</dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums">{user ? openLots : "Login"}</dd>
            </div>
            <div>
              <dt className="text-xs text-emerald-200">Current round</dt>
              <dd className="mt-1 truncate text-base font-semibold sm:text-lg">{openRound ? openRound.name : "None open"}</dd>
            </div>
            <div>
              <dt className="text-xs text-emerald-200">Currency</dt>
              <dd className="mt-1 text-2xl font-bold">USD $</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 lg:grid-cols-2 lg:py-24">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-800 to-neutral-800">
            <img
              src={STOCK_IMAGE}
              alt="Smartphones and earbuds ready for wholesale buyers"
              onError={hideBrokenImage}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">Why buyers use this portal</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
              Wholesale buying without the back-and-forth
            </h2>
            <p className="mt-4 text-neutral-600">
              Retailers, refurbishers and resellers use the portal to source phones, tablets and laptops in bulk
              with clear terms on every lot.
            </p>
            <ul className="mt-8 space-y-5">
              {reasons.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.title} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-semibold text-neutral-900">{item.title}</p>
                      <p className="mt-1 text-sm text-neutral-600">{item.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-16 bg-neutral-50">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 lg:grid-cols-2 lg:py-24">
          <div className="order-2 lg:order-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">How it works</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
              From sign-up to awarded lot in three steps
            </h2>
            <ol className="mt-8 space-y-4">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li key={step.title} className="flex gap-4 rounded-xl border border-neutral-200 bg-white p-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-sm font-bold text-white">
                      {index + 1}
                    </span>
                    <div>
                      <p className="flex items-center gap-2 font-semibold text-neutral-900">
                        <Icon className="h-4 w-4 text-emerald-700" /> {step.title}
                      </p>
                      <p className="mt-1 text-sm text-neutral-600">{step.text}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {user ? (
                <Link
                  to="/my-bids"
                  className="inline-flex items-center justify-center rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  Go to Cart & Offers
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  Login
                </Link>
              )}
              <Link
                to="/help"
                className="inline-flex items-center justify-center rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-800 hover:bg-neutral-100"
              >
                Read the FAQ
              </Link>
            </div>
          </div>
          <div className="order-1 aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-neutral-800 to-emerald-800 lg:order-2">
            <img
              src={WAREHOUSE_IMAGE}
              alt="Warehouse shelves stocked with boxed inventory"
              onError={hideBrokenImage}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      <section className="bg-emerald-800">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-12 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">Ready for the next bidding round?</h2>
            <p className="mt-1 text-emerald-100">
              {!user
                ? "Log in with the account your admin created to see open lots."
                : openLots > 0
                  ? `${openLots} lots are open for offers right now.`
                  : "Check the schedule for upcoming rounds."}
            </p>
          </div>
          <Link
            to={!user ? "/login" : openLots > 0 ? "/listings" : "/schedules"}
            className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
          >
            {!user ? "Login" : openLots > 0 ? "Browse Stocklist" : "View Schedules"} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
