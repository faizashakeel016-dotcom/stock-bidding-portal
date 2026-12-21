import { useState } from "react";
import { Routes, Route, Link } from "react-router-dom";
import { CheckCircle2, X } from "lucide-react";
import Navbar from "./components/Navbar.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ListingsPage from "./pages/ListingsPage.jsx";
import MyBidsPage from "./pages/MyBidsPage.jsx";
import OrdersPage from "./pages/OrdersPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import HelpPage from "./pages/HelpPage.jsx";
import SchedulesPage from "./pages/SchedulesPage.jsx";
import {
  users,
  initialSchedules,
  initialListings,
  initialBids,
  initialResults,
  initialOrders,
} from "./data/mockBiddingData.js";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function nowText() {
  const date = new Date();
  const hours = date.getHours() % 12 || 12;
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const amPm = date.getHours() < 12 ? "AM" : "PM";
  return months[date.getMonth()] + " " + date.getDate() + ", " + date.getFullYear() + " - " + hours + ":" + minutes + " " + amPm;
}

function BidConfirmedBanner({ bid, onClose }) {
  return (
    <div className="sticky top-14 z-30 bg-neutral-900 text-white shadow-lg" role="status">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-400" />
          <p className="text-sm font-semibold">
            Bid Confirmed for {bid.listingCode} — Ref: {bid.bidRef}
            <span className="block text-xs font-normal text-neutral-300">
              {bid.title} · Total {"$" + Number(bid.totalUsd).toFixed(2)}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <Link
            to="/my-bids"
            onClick={onClose}
            className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-neutral-900 hover:bg-neutral-200"
          >
            View in Cart & Offers
          </Link>
          <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-neutral-800" aria-label="Dismiss">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [schedules, setSchedules] = useState(initialSchedules);
  const [listings, setListings] = useState(initialListings);
  const [bids, setBids] = useState(initialBids);
  const [results, setResults] = useState(initialResults);
  const [orders] = useState(initialOrders);
  const [confirmedBid, setConfirmedBid] = useState(null);
  const [newBidRef, setNewBidRef] = useState("");
  const [notice, setNotice] = useState("");

  const login = (email, password) => {
    const found = users.find((u) => u.email === email.trim().toLowerCase() && u.password === password);
    if (found) setUser(found);
    return found;
  };

  const logout = () => {
    setUser(null);
    setConfirmedBid(null);
    setNewBidRef("");
  };

  const notify = (message) => {
    setNotice(message);
    setTimeout(() => setNotice(""), 3000);
  };

  const placeBid = (bidPayload) => {
    const bidRef = "BID-" + (1001 + bids.length);
    const newBid = {
      ...bidPayload,
      bidRef,
      userId: user.id,
      bidder: user.name,
      status: "Submitted",
      timestamp: nowText(),
    };
    setBids([newBid, ...bids]);
    setNewBidRef(bidRef);
    setConfirmedBid(newBid);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const acceptCounter = (bidRef) => {
    setBids(
      bids.map((b) =>
        b.bidRef === bidRef && b.counterRateUsd
          ? { ...b, rateUsd: b.counterRateUsd, totalUsd: b.counterRateUsd * b.quantity, status: "In Cart" }
          : b
      )
    );
    notify(`Counter accepted for ${bidRef}`);
  };

  const declineCounter = (bidRef) => {
    setBids(bids.map((b) => (b.bidRef === bidRef ? { ...b, status: "Declined" } : b)));
    notify(`Counter declined for ${bidRef}`);
  };

  const wonBidsWithoutOrder = bids.filter(
    (b) => b.status === "Won" && !orders.some((o) => o.bidRef === b.bidRef)
  );
  const awardedOrders = [
    ...orders,
    ...wonBidsWithoutOrder.map((b, index) => ({
      orderRef: "PO-" + (5001 + orders.length + index),
      userId: b.userId,
      bidRef: b.bidRef,
      listingCode: b.listingCode,
      title: b.title,
      rateUsd: b.rateUsd,
      quantity: b.quantity,
      totalUsd: b.totalUsd,
      status: "Awarded",
    })),
  ];

  if (!user) {
    return <LoginPage onLogin={login} />;
  }

  const listingsPage = (
    <ListingsPage listings={listings} schedules={schedules} onPlaceBid={placeBid} onNotify={notify} />
  );

  const adminPage =
    user.role === "admin" ? (
      <AdminPage
        schedules={schedules}
        setSchedules={setSchedules}
        listings={listings}
        setListings={setListings}
        bids={bids}
        setBids={setBids}
        results={results}
        setResults={setResults}
        onNotify={notify}
      />
    ) : (
      <p className="p-6 text-sm text-neutral-600">Only admins can open this page.</p>
    );

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} onLogout={logout} />

      {confirmedBid && <BidConfirmedBanner bid={confirmedBid} onClose={() => setConfirmedBid(null)} />}

      <main className="flex-1">
        <Routes>
          <Route path="/" element={user.role === "admin" ? adminPage : listingsPage} />
          <Route path="/login" element={user.role === "admin" ? adminPage : listingsPage} />
          <Route path="/listings" element={listingsPage} />
          <Route
            path="/my-bids"
            element={
              <MyBidsPage
                bids={bids}
                user={user}
                newBidRef={newBidRef}
                onAcceptCounter={acceptCounter}
                onDeclineCounter={declineCounter}
              />
            }
          />
          <Route
            path="/orders"
            element={<OrdersPage orders={awardedOrders} results={results} bids={bids} user={user} />}
          />
          <Route
            path="/results"
            element={<OrdersPage orders={awardedOrders} results={results} bids={bids} user={user} only="results" />}
          />
          <Route path="/schedules" element={<SchedulesPage schedules={schedules} />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/admin" element={adminPage} />
          <Route path="*" element={<p className="p-6 text-sm text-neutral-600">Page not found.</p>} />
        </Routes>
      </main>

      {notice && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-neutral-800 px-4 py-2 text-sm text-white shadow-lg">
          {notice}
        </div>
      )}

      <footer className="border-t border-neutral-200 bg-white py-4 text-center text-xs text-neutral-500">
        Stock Bidding Portal · All prices in USD ($)
      </footer>
    </div>
  );
}
