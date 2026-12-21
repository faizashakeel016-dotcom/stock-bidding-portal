import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  LogOut,
  Package,
  ShoppingCart,
  ClipboardList,
  Trophy,
  CalendarDays,
  Shield,
  HelpCircle,
} from "lucide-react";

export default function Navbar({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    setMenuOpen(false);
    if (onLogout) onLogout();
    navigate("/login");
  };

  const menuLinks = [
    { to: "/listings", label: "Stocklist", icon: Package },
    { to: "/my-bids", label: "Cart & Offers", icon: ShoppingCart },
    { to: "/orders", label: "Orders", icon: ClipboardList },
    { to: "/results", label: "Results", icon: Trophy },
    { to: "/schedules", label: "Schedules", icon: CalendarDays },
  ];

  if (user?.role === "admin") {
    menuLinks.push({ to: "/admin", label: "Admin Panel", icon: Shield });
  }

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 ${
      isActive ? "bg-neutral-900 text-white" : "text-neutral-700 hover:bg-neutral-100"
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              className="rounded-lg p-1.5 text-neutral-700 hover:bg-neutral-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link to="/listings" className="flex items-center gap-2 font-semibold text-neutral-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-neutral-900 text-xs font-bold text-white">
                S
              </span>
              <span className="hidden sm:inline">Stock Bidding Portal</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <span className="hidden text-sm text-neutral-600 md:inline">{user.name}</span>
            )}
            <span className="rounded-full border border-neutral-300 px-2.5 py-1 text-xs font-semibold text-neutral-700">
              USD Only
            </span>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMenuOpen(false)} />

          <aside className="relative z-10 flex w-72 max-w-[80vw] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3.5">
              <span className="font-semibold text-neutral-900">Menu</span>
              <button
                onClick={() => setMenuOpen(false)}
                className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {user && (
              <div className="m-3 rounded-xl bg-neutral-900 p-4 text-white">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-neutral-900">
                    {(user.name || user.email).charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{user.name || user.email}</p>
                    <p className="truncate text-xs text-neutral-400">{user.email}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-neutral-700 px-2.5 py-0.5 capitalize">
                    {user.role || "bidder"}
                  </span>
                  <span className="rounded-full bg-neutral-700 px-2.5 py-0.5">All prices in USD ($)</span>
                </div>
                <p className="mt-3 text-xs text-neutral-400">
                  Account details are read-only. Contact Admin for changes.
                </p>
              </div>
            )}

            <nav className="flex-1 space-y-1 overflow-y-auto p-3 text-sm font-medium">
              {menuLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink key={item.to} to={item.to} onClick={() => setMenuOpen(false)} className={linkClass}>
                    <Icon className="h-4 w-4" /> {item.label}
                  </NavLink>
                );
              })}
            </nav>

            <div className="space-y-1 border-t border-neutral-200 p-3 text-sm font-medium">
              <NavLink to="/help" onClick={() => setMenuOpen(false)} className={linkClass}>
                <HelpCircle className="h-4 w-4" /> About & Help
              </NavLink>
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
