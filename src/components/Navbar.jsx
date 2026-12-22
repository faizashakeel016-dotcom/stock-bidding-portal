import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  LogOut,
  Home,
  Package,
  ShoppingCart,
  ClipboardList,
  Trophy,
  Shield,
  HelpCircle,
  CalendarDays,
} from "lucide-react";

export default function Navbar({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    setMenuOpen(false);
    navigate("/");
    if (onLogout) onLogout();
  };

  const links = [
    { to: "/", label: "Home", icon: Home },
    { to: "/listings", label: "Stocklist", icon: Package },
    { to: "/schedules", label: "Schedules", icon: CalendarDays },
    { to: "/help", label: "Help", icon: HelpCircle },
  ];

  if (user) {
    links.push(
      { to: "/my-bids", label: "Cart & Offers", icon: ShoppingCart },
      { to: "/orders", label: "Orders", icon: ClipboardList },
      { to: "/results", label: "Results", icon: Trophy }
    );
  }

  if (user?.role === "admin") {
    links.push({ to: "/admin", label: "Admin", icon: Shield });
  }

  const inlineNav = user ? "hidden xl:flex" : "hidden md:flex";
  const menuButton = user ? "xl:hidden" : "md:hidden";

  const desktopLinkClass = ({ isActive }) =>
    `whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm font-medium ${
      isActive ? "bg-emerald-50 text-emerald-800" : "text-neutral-600 hover:text-neutral-900"
    }`;

  const drawerLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 ${
      isActive ? "bg-emerald-700 text-white" : "text-neutral-700 hover:bg-neutral-100"
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4">
          <div className="flex min-w-0 items-center gap-2">
            <button
              onClick={() => setMenuOpen(true)}
              className={`rounded-lg p-1.5 text-neutral-700 hover:bg-neutral-100 ${menuButton}`}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link to="/" className="flex items-center gap-2 font-semibold text-neutral-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-sm font-bold text-white">
                S
              </span>
              <span className="hidden sm:inline">Stock Bidding Portal</span>
            </Link>
          </div>

          <nav className={`${inlineNav} items-center gap-0.5`}>
            {links.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === "/"} className={desktopLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {user ? (
              <>
                <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 sm:inline">
                  USD Only
                </span>
                <span className="hidden max-w-36 truncate text-sm text-neutral-600 lg:inline">{user.name}</span>
                <button
                  onClick={handleLogout}
                  className="hidden items-center gap-1.5 rounded-lg border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100 sm:inline-flex"
                >
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-1.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-100"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-emerald-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  Register
                </Link>
              </>
            )}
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
              <div className="m-3 rounded-xl bg-emerald-900 p-4 text-white">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-emerald-900">
                    {(user.name || user.email).charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{user.name || user.email}</p>
                    <p className="truncate text-xs text-emerald-200">{user.email}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-emerald-800 px-2.5 py-0.5 capitalize">{user.role || "bidder"}</span>
                  <span className="rounded-full bg-emerald-800 px-2.5 py-0.5">All prices in USD ($)</span>
                </div>
              </div>
            )}

            <nav className="flex-1 space-y-1 overflow-y-auto p-3 text-sm font-medium">
              {links.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    onClick={() => setMenuOpen(false)}
                    className={drawerLinkClass}
                  >
                    <Icon className="h-4 w-4" /> {item.label}
                  </NavLink>
                );
              })}
            </nav>

            <div className="space-y-2 border-t border-neutral-200 p-3 text-sm font-medium">
              {user ? (
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-center font-semibold text-neutral-800"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg bg-emerald-700 px-3 py-2 text-center font-semibold text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
