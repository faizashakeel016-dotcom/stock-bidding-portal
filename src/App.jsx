import { startTransition, useCallback, useEffect, useState } from "react";
import { Routes, Route, Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AlertTriangle, CheckCircle2, ShieldAlert, X } from "lucide-react";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ListingsPage from "./pages/ListingsPage.jsx";
import MyBidsPage from "./pages/MyBidsPage.jsx";
import OrdersPage from "./pages/OrdersPage.jsx";
import ResultsPage from "./pages/ResultsPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import HelpPage from "./pages/HelpPage.jsx";
import SchedulesPage from "./pages/SchedulesPage.jsx";
import {
  initialSchedules,
  initialOrders,
} from "./data/mockBiddingData.js";
import {
  fetchListings,
  createListing,
  updateListingStatus,
  fetchBids,
  createBid,
  updateBidByRef,
  getToken,
  loginUser,
  fetchCurrentUser,
  logoutUser,
  fetchUsers,
  createUserAsAdmin,
  fetchResults,
  createResult,
  deleteResult,
  uploadResultsFile,
  downloadResultTemplate,
} from "./api/portalApi.js";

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

function ErrorBanner({ message, onRetry, onClose }) {
  return (
    <div className="sticky top-14 z-30 border-b border-red-200 bg-red-50 text-red-900" role="alert">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <p className="text-sm font-semibold">
            {message}
            <span className="block text-xs font-normal text-red-700">
              Nothing was saved for this action. The page shows what is stored in the database.
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={onRetry}
            className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-semibold text-red-800 hover:bg-red-100"
          >
            Reload data
          </button>
          <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-red-100" aria-label="Dismiss error">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function RequireAuth({ user, authChecking, adminOnly = false, children }) {
  const location = useLocation();

  if (authChecking) {
    return <p className="mx-auto max-w-7xl px-4 py-10 text-sm text-neutral-500">Checking your session...</p>;
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname, message: "Please log in to open this page." }}
      />
    );
  }

  if (adminOnly && user.role !== "admin") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <ShieldAlert className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-xl font-bold text-neutral-900">Access denied</h1>
        <p className="mt-2 text-sm text-neutral-600">The Admin Panel is only available to admin accounts.</p>
        <Link
          to="/listings"
          className="mt-6 inline-block rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Back to Stocklist
        </Link>
      </div>
    );
  }

  return children;
}

export default function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(() => Boolean(getToken()));
  const [schedules, setSchedules] = useState(initialSchedules);
  const [listings, setListings] = useState([]);
  const [bids, setBids] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [results, setResults] = useState([]);
  const [orders] = useState(initialOrders);
  const [confirmedBid, setConfirmedBid] = useState(null);
  const [newBidRef, setNewBidRef] = useState("");
  const [notice, setNotice] = useState("");

  const loadFromServer = async () => {
    try {
      if (!getToken()) {
        setListings([]);
        setBids([]);
        setResults([]);
        return;
      }
      const [serverListings, serverBids, serverResults] = await Promise.all([
        fetchListings(),
        fetchBids(),
        fetchResults(),
      ]);
      setListings(serverListings);
      setBids(serverBids);
      setResults(serverResults);
    } catch (error) {
      setApiError("Could not load data from the server: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const restoreSession = async () => {
    if (getToken()) {
      try {
        setUser(await fetchCurrentUser());
      } catch (error) {
        if (error.status === 401) logoutUser();
        else setApiError("Could not restore your session: " + error.message);
      } finally {
        setAuthChecking(false);
      }
    }
    await loadFromServer();
  };

  useEffect(() => {
    restoreSession();
  }, []);

  const replaceBid = (savedBid) => {
    setBids((current) => current.map((b) => (b.bidRef === savedBid.bidRef ? savedBid : b)));
  };

  const saveListingsFromAdmin = async (nextListings) => {
    const added = nextListings.filter((n) => !listings.some((l) => l.id === n.id));
    const statusChanged = nextListings.filter((n) => {
      const old = listings.find((l) => l.id === n.id);
      return old && old.status !== n.status;
    });

    try {
      for (const listing of added) {
        await createListing(listing);
      }
      for (const listing of statusChanged) {
        await updateListingStatus(listing.listingCode, listing.status);
      }
      setListings(await fetchListings());
    } catch (error) {
      setApiError("Listing change was not saved: " + error.message);
      loadFromServer();
    }
  };

  const saveBidsFromAdmin = async (nextBids) => {
    const changed = nextBids.filter((n) => {
      const old = bids.find((b) => b.bidRef === n.bidRef);
      return (
        old &&
        (old.status !== n.status || old.counterRateUsd !== n.counterRateUsd || old.rateUsd !== n.rateUsd)
      );
    });

    try {
      for (const bid of changed) {
        await updateBidByRef(bid.bidRef, {
          status: bid.status,
          counterRateUsd: bid.counterRateUsd ?? null,
          rateUsd: bid.rateUsd,
        });
      }
      setBids(await fetchBids());
    } catch (error) {
      setApiError("Bid change was not saved: " + error.message);
      loadFromServer();
    }
  };

  const login = async (email, password) => {
    try {
      const loggedInUser = await loginUser(email, password);
      setUser(loggedInUser);
      const [serverListings, serverBids, serverResults] = await Promise.all([
        fetchListings(),
        fetchBids(),
        fetchResults(),
      ]);
      setListings(serverListings);
      setBids(serverBids);
      setResults(serverResults);
      return { user: loggedInUser };
    } catch (error) {
      return { error: error.message };
    }
  };

  const loadUsers = useCallback(async () => {
    try {
      return { users: await fetchUsers() };
    } catch (error) {
      return { error: error.message };
    }
  }, []);

  const getResultTemplate = async () => {
    try {
      await downloadResultTemplate();
      return {};
    } catch (error) {
      return { error: error.message };
    }
  };

  const uploadResults = async (file) => {
    try {
      const summary = await uploadResultsFile(file);
      setResults(await fetchResults());
      if (summary.insertedCount > 0) notify(`${summary.insertedCount} results published`);
      return { summary };
    } catch (error) {
      return { error: error.message };
    }
  };

  const addResult = async (resultData) => {
    try {
      const saved = await createResult(resultData);
      setResults(await fetchResults());
      notify(`Result published for ${saved.stockCode}`);
      return { result: saved };
    } catch (error) {
      return { error: error.message };
    }
  };

  const removeResult = async (id) => {
    try {
      await deleteResult(id);
      setResults((current) => current.filter((item) => item.id !== id));
      notify("Result deleted");
      return {};
    } catch (error) {
      return { error: error.message };
    }
  };

  const createUser = async (details) => {
    try {
      const newUser = await createUserAsAdmin(details);
      notify(`Account created for ${newUser.email}`);
      return { user: newUser };
    } catch (error) {
      return { error: error.message };
    }
  };

  const logout = () => {
    logoutUser();
    startTransition(() => {
      setUser(null);
      setListings([]);
      setBids([]);
      setResults([]);
      setConfirmedBid(null);
      setNewBidRef("");
    });
  };

  const notify = (message) => {
    setNotice(message);
    setTimeout(() => setNotice(""), 3000);
  };

  const placeBid = async (bidPayload) => {
    if (!user) {
      navigate("/login", { state: { from: "/listings", message: "Please log in to place a bid." } });
      return;
    }

    try {
      const savedBid = await createBid({
        listingCode: bidPayload.listingCode,
        rateUsd: bidPayload.rateUsd,
        quantity: bidPayload.quantity,
      });
      setBids((current) => [savedBid, ...current]);
      setNewBidRef(savedBid.bidRef);
      setConfirmedBid(savedBid);
      setApiError("");
    } catch (error) {
      setConfirmedBid(null);
      setApiError("Bid was not saved: " + error.message);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const acceptCounter = async (bidRef) => {
    const bid = bids.find((b) => b.bidRef === bidRef);
    if (!bid || !bid.counterRateUsd) return;
    try {
      const savedBid = await updateBidByRef(bidRef, { status: "In Cart", rateUsd: bid.counterRateUsd });
      replaceBid(savedBid);
      notify(`Counter accepted for ${bidRef}`);
    } catch (error) {
      setApiError("Counter was not accepted: " + error.message);
    }
  };

  const declineCounter = async (bidRef) => {
    try {
      const savedBid = await updateBidByRef(bidRef, { status: "Declined" });
      replaceBid(savedBid);
      notify(`Counter declined for ${bidRef}`);
    } catch (error) {
      setApiError("Counter was not declined: " + error.message);
    }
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

  const listingsPage = (
    <ListingsPage listings={listings} schedules={schedules} onPlaceBid={placeBid} onNotify={notify} />
  );

  const adminPage = (
    <RequireAuth user={user} authChecking={authChecking} adminOnly>
      <AdminPage
        schedules={schedules}
        setSchedules={setSchedules}
        listings={listings}
        setListings={saveListingsFromAdmin}
        bids={bids}
        setBids={saveBidsFromAdmin}
        results={results}
        onNotify={notify}
        onLoadUsers={loadUsers}
        onDownloadResultTemplate={getResultTemplate}
        onUploadResults={uploadResults}
        onAddResult={addResult}
        onDeleteResult={removeResult}
        onCreateUser={createUser}
      />
    </RequireAuth>
  );

  const protect = (page) => (
    <RequireAuth user={user} authChecking={authChecking}>
      {page}
    </RequireAuth>
  );

  const signedInHome = user?.role === "admin" ? "/admin" : "/listings";

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} onLogout={logout} />

      {apiError && (
        <ErrorBanner
          message={apiError}
          onRetry={() => {
            setApiError("");
            setIsLoading(true);
            loadFromServer();
          }}
          onClose={() => setApiError("")}
        />
      )}

      {confirmedBid && <BidConfirmedBanner bid={confirmedBid} onClose={() => setConfirmedBid(null)} />}

      {isLoading && (
        <p className="mx-auto max-w-7xl px-4 pt-4 text-sm text-neutral-500">Loading data from the server...</p>
      )}

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage user={user} listings={listings} schedules={schedules} />} />
          <Route
            path="/login"
            element={user ? <Navigate to={signedInHome} replace /> : <LoginPage onLogin={login} />}
          />
          <Route
            path="/register"
            element={
              <Navigate
                to={user ? signedInHome : "/login"}
                replace
                state={{ message: "Accounts are created by the portal admin. Ask your admin for login details." }}
              />
            }
          />
          <Route path="/listings" element={protect(listingsPage)} />
          <Route
            path="/my-bids"
            element={protect(
              <MyBidsPage
                bids={bids}
                user={user}
                newBidRef={newBidRef}
                onAcceptCounter={acceptCounter}
                onDeclineCounter={declineCounter}
              />
            )}
          />
          <Route
            path="/orders"
            element={protect(<OrdersPage orders={awardedOrders} bids={bids} user={user} only="orders" />)}
          />
          <Route
            path="/results"
            element={protect(<ResultsPage results={results} isLoading={isLoading} />)}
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

      <Footer user={user} />
    </div>
  );
}
