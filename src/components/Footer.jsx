import { Link } from "react-router-dom";


const currentYear = new Date().getFullYear();

export default function Footer({ user }) {
  const quickLinks = [{ to: "/", label: "Home" }];
  if (user) quickLinks.push({ to: "/listings", label: "Stocklist" });
  quickLinks.push({ to: "/schedules", label: "Bidding Schedules" }, { to: "/help", label: "How Bidding Works" });

  const accountLinks = user
    ? [
        { to: "/my-bids", label: "Cart & Offers" },
        { to: "/orders", label: "Orders" },
        { to: "/results", label: "Results / Winners" },
      ]
    : [{ to: "/login", label: "Login" }];

  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2 font-semibold text-neutral-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-sm font-bold text-white">
              S
            </span>
            Stock Bidding Portal
          </Link>
          <p className="mt-3 text-sm text-neutral-600">
            A B2B portal for wholesale buyers to bid on verified warehouse stock lots in scheduled rounds.
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Quick Links</p>
          <ul className="mt-3 space-y-2 text-sm">
            {quickLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-neutral-700 hover:text-emerald-700">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Account</p>
          <ul className="mt-3 space-y-2 text-sm">
            {accountLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-neutral-700 hover:text-emerald-700">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Contact</p>
          <ul className="mt-3 space-y-2 text-sm text-neutral-700">
            <li>support@your-company.com</li>
            <li>+1 (000) 000-0000</li>
            <li>Mon–Fri, 9:00 AM – 5:00 PM</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-neutral-200">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} Stock Bidding Portal. All rights reserved.</p>
          <p className="font-semibold text-emerald-800">All prices in USD ($)</p>
        </div>
      </div>
    </footer>
  );
}
