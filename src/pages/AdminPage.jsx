import { useState } from "react";
import { formatUsd, statusColors } from "../data/mockBiddingData.js";
import CreateUserPanel from "../components/CreateUserPanel.jsx";

export default function AdminPage({
  schedules = [],
  setSchedules,
  listings = [],
  setListings,
  bids = [],
  setBids,
  results = [],
  setResults,
  onNotify,
  onLoadUsers,
  onCreateUser,
}) {
  const [activeTab, setActiveTab] = useState("schedules");

  // New Schedule form state
  const [schName, setSchName] = useState("");
  const [schOpens, setSchOpens] = useState("");
  const [schCloses, setSchCloses] = useState("");

  // New Listing form state
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Phones");
  const [manufacturer, setManufacturer] = useState("Apple");
  const [grade, setGrade] = useState("A");
  const [warehouse, setWarehouse] = useState("W23");
  const [lockStatus, setLockStatus] = useState("Unlocked");
  const [quantity, setQuantity] = useState("");
  const [startingRateUsd, setStartingRateUsd] = useState("");
  const [scheduleId, setScheduleId] = useState("SCH-03");

  // Publish Result state
  const [selectedListingCode, setSelectedListingCode] = useState("");
  const [selectedBidRef, setSelectedBidRef] = useState("");

  const notify = (msg) => {
    if (onNotify) onNotify(msg);
  };

  // 1. Schedules actions
  const handleAddSchedule = (e) => {
    e.preventDefault();
    if (!schName.trim() || !schOpens.trim() || !schCloses.trim()) return;

    const nextId = `SCH-0${schedules.length + 5}`;
    const newSchedule = {
      id: nextId,
      name: schName.trim(),
      opens: schOpens.trim(),
      closes: schCloses.trim(),
      status: "Upcoming",
    };

    setSchedules([newSchedule, ...schedules]);
    setSchName("");
    setSchOpens("");
    setSchCloses("");
    notify(`Schedule ${nextId} added`);
  };

  const handleScheduleStatus = (id, status) => {
    const updated = schedules.map((s) => (s.id === id ? { ...s, status } : s));
    setSchedules(updated);
    notify(`Schedule ${id} marked as ${status}`);
  };

  // 2. Listings actions
  const handleAddListing = (e) => {
    e.preventDefault();
    if (!code.trim() || !title.trim() || !quantity || !startingRateUsd) return;

    const newItem = {
      id: Date.now(),
      listingCode: code.trim().toUpperCase(),
      title: title.trim(),
      category,
      manufacturer,
      grade,
      warehouse,
      lockStatus,
      quantity: Number(quantity),
      unit: "pcs",
      startingRateUsd: Number(startingRateUsd),
      status: "Open",
      scheduleId,
    };

    setListings([newItem, ...listings]);
    setCode("");
    setTitle("");
    setQuantity("");
    setStartingRateUsd("");
    notify(`Listing ${newItem.listingCode} added`);
  };

  const handleToggleListingStatus = (id) => {
    const updated = listings.map((item) => {
      if (item.id !== id) return item;
      const nextStatus = item.status === "Open" ? "Closed" : "Open";
      return { ...item, status: nextStatus };
    });
    setListings(updated);
    notify("Listing status updated");
  };

  // 3. Bids actions
  const handleCounterBid = (bidRef) => {
    const updated = bids.map((b) => {
      if (b.bidRef !== bidRef) return b;
      const counterRate = Number(b.rateUsd) + 4;
      return { ...b, status: "Countered", counterRateUsd: counterRate };
    });
    setBids(updated);
    notify(`Counter offer sent for ${bidRef}`);
  };

  const handleDeclineBid = (bidRef) => {
    const updated = bids.map((b) =>
      b.bidRef === bidRef ? { ...b, status: "Declined" } : b
    );
    setBids(updated);
    notify(`Bid ${bidRef} declined`);
  };

  // 4. Publish Result action
  const closedListings = listings.filter((l) => l.status === "Closed");
  const eligibleBids = bids.filter((b) => b.listingCode === selectedListingCode);

  const handlePublishResult = (e) => {
    e.preventDefault();
    const chosenListing = listings.find((l) => l.listingCode === selectedListingCode);
    const chosenBid = bids.find((b) => b.bidRef === selectedBidRef);
    if (!chosenListing || !chosenBid) return;

    const newResult = {
      listingCode: chosenListing.listingCode,
      title: chosenListing.title,
      winningBidRef: chosenBid.bidRef,
      winningRateUsd: Number(chosenBid.rateUsd),
      winningQuantity: Number(chosenBid.quantity),
    };

    const filteredOld = results.filter((r) => r.listingCode !== chosenListing.listingCode);
    setResults([newResult, ...filteredOld]);

    const updatedBids = bids.map((b) => {
      if (b.listingCode !== chosenListing.listingCode) return b;
      return b.bidRef === chosenBid.bidRef
        ? { ...b, status: "Won" }
        : { ...b, status: "Lost" };
    });
    setBids(updatedBids);

    setSelectedListingCode("");
    setSelectedBidRef("");
    notify(`Result published for ${chosenListing.listingCode}`);
  };

  const navItems = [
    { id: "schedules", label: "Schedules" },
    { id: "listings", label: "Listings" },
    { id: "bids", label: "Bids" },
    { id: "results", label: "Results" },
    { id: "users", label: "Users" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-neutral-900">Admin Panel</h1>
        <p className="text-sm text-neutral-600">
          Manage schedules, stock listings, bids, and published results (USD only).
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        {/* Left Sidebar Navigation */}
        <aside className="md:col-span-3">
          <div className="flex gap-2 overflow-x-auto rounded-xl border border-neutral-200 bg-white p-2 md:flex-col md:overflow-visible">
            {navItems.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition ${
                  activeTab === tab.id
                    ? "bg-neutral-900 text-white"
                    : "text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </aside>

        {/* Main Content Area */}
        <section className="space-y-5 md:col-span-9">
          {activeTab === "users" && <CreateUserPanel onLoadUsers={onLoadUsers} onCreateUser={onCreateUser} />}

          {activeTab === "schedules" && (
            <>
              <form
                onSubmit={handleAddSchedule}
                className="space-y-3 rounded-xl border border-neutral-200 bg-white p-5"
              >
                <h2 className="text-base font-semibold text-neutral-900">Create Schedule</h2>
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={schName}
                    onChange={(e) => setSchName(e.target.value)}
                    placeholder="Round name (e.g. Round 5)"
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={schOpens}
                    onChange={(e) => setSchOpens(e.target.value)}
                    placeholder="Opens (e.g. Jan 12, 2027 - 9 AM)"
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={schCloses}
                    onChange={(e) => setSchCloses(e.target.value)}
                    placeholder="Closes (e.g. Jan 18, 2027 - 5 PM)"
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
                >
                  Add Schedule
                </button>
              </form>

              <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
                <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                  <thead className="bg-neutral-50 text-xs font-semibold uppercase text-neutral-500">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Opens</th>
                      <th className="px-4 py-3">Closes</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {schedules.map((s) => (
                      <tr key={s.id}>
                        <td className="px-4 py-3 font-medium">{s.id}</td>
                        <td className="px-4 py-3">{s.name}</td>
                        <td className="px-4 py-3 text-neutral-600">{s.opens}</td>
                        <td className="px-4 py-3 text-neutral-600">{s.closes}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              statusColors[s.status] || "bg-neutral-100 text-neutral-700"
                            }`}
                          >
                            {s.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={s.status}
                            onChange={(e) => handleScheduleStatus(s.id, e.target.value)}
                            className="rounded-md border border-neutral-300 px-2 py-1 text-xs"
                          >
                            <option value="Upcoming">Upcoming</option>
                            <option value="Open">Open</option>
                            <option value="Closed">Closed</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeTab === "listings" && (
            <>
              <form
                onSubmit={handleAddListing}
                className="space-y-3 rounded-xl border border-neutral-200 bg-white p-5"
              >
                <h2 className="text-base font-semibold text-neutral-900">Add Stock Listing</h2>
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Code (e.g. STK-3009)"
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Title (e.g. iPhone 13 128GB)"
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    value={startingRateUsd}
                    onChange={(e) => setStartingRateUsd(e.target.value)}
                    placeholder="Starting Rate (USD)"
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="Quantity (pcs)"
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  >
                    <option value="Phones">Phones</option>
                    <option value="Tablets">Tablets</option>
                    <option value="Laptops">Laptops</option>
                  </select>
                  <select
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  >
                    <option value="Apple">Apple</option>
                    <option value="Samsung">Samsung</option>
                    <option value="Google">Google</option>
                    <option value="Lenovo">Lenovo</option>
                  </select>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  >
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                  </select>
                  <select
                    value={warehouse}
                    onChange={(e) => setWarehouse(e.target.value)}
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  >
                    <option value="W04">W04</option>
                    <option value="W12">W12</option>
                    <option value="W23">W23</option>
                  </select>
                  <select
                    value={lockStatus}
                    onChange={(e) => setLockStatus(e.target.value)}
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  >
                    <option value="Unlocked">Unlocked</option>
                    <option value="Locked">Locked</option>
                  </select>
                  <select
                    value={scheduleId}
                    onChange={(e) => setScheduleId(e.target.value)}
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  >
                    {schedules.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.id}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
                >
                  Add Listing
                </button>
              </form>

              <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
                <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                  <thead className="bg-neutral-50 text-xs font-semibold uppercase text-neutral-500">
                    <tr>
                      <th className="px-4 py-3">Code</th>
                      <th className="px-4 py-3">Title</th>
                      <th className="px-4 py-3">Rate (USD)</th>
                      <th className="px-4 py-3">Qty</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {listings.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-3 font-medium">{item.listingCode}</td>
                        <td className="px-4 py-3">{item.title}</td>
                        <td className="px-4 py-3">{formatUsd(item.startingRateUsd)}</td>
                        <td className="px-4 py-3">{item.quantity}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              statusColors[item.status] || "bg-neutral-100 text-neutral-700"
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleToggleListingStatus(item.id)}
                            className="rounded-md border border-neutral-300 px-2.5 py-1 text-xs font-medium hover:bg-neutral-100"
                          >
                            {item.status === "Open" ? "Close" : "Reopen"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeTab === "bids" && (
            <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
              <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                <thead className="bg-neutral-50 text-xs font-semibold uppercase text-neutral-500">
                  <tr>
                    <th className="px-4 py-3">Ref</th>
                    <th className="px-4 py-3">Bidder</th>
                    <th className="px-4 py-3">Listing</th>
                    <th className="px-4 py-3">Rate (USD)</th>
                    <th className="px-4 py-3">Qty</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {bids.map((b) => (
                    <tr key={b.bidRef}>
                      <td className="px-4 py-3 font-medium">{b.bidRef}</td>
                      <td className="px-4 py-3">{b.bidder}</td>
                      <td className="px-4 py-3">{b.listingCode}</td>
                      <td className="px-4 py-3">
                        {formatUsd(b.rateUsd)}
                        {b.counterRateUsd ? (
                          <span className="ml-1 text-xs text-blue-700">
                            (Counter: {formatUsd(b.counterRateUsd)})
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">{b.quantity}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            statusColors[b.status] || "bg-neutral-100 text-neutral-700"
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="space-x-2 whitespace-nowrap px-4 py-3">
                        <button
                          onClick={() => handleCounterBid(b.bidRef)}
                          className="rounded-md border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100"
                        >
                          Counter
                        </button>
                        <button
                          onClick={() => handleDeclineBid(b.bidRef)}
                          className="rounded-md border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                        >
                          Decline
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "results" && (
            <>
              <form
                onSubmit={handlePublishResult}
                className="space-y-3 rounded-xl border border-neutral-200 bg-white p-5"
              >
                <h2 className="text-base font-semibold text-neutral-900">Publish Result</h2>
                {closedListings.length === 0 ? (
                  <p className="text-sm text-neutral-500">
                    No closed listings are waiting for a result. Close a listing first.
                  </p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <select
                      value={selectedListingCode}
                      onChange={(e) => {
                        setSelectedListingCode(e.target.value);
                        setSelectedBidRef("");
                      }}
                      className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                    >
                      <option value="">Select closed listing</option>
                      {closedListings.map((l) => (
                        <option key={l.listingCode} value={l.listingCode}>
                          {l.listingCode} — {l.title}
                        </option>
                      ))}
                    </select>

                    <select
                      value={selectedBidRef}
                      onChange={(e) => setSelectedBidRef(e.target.value)}
                      className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                    >
                      <option value="">Select winning bid</option>
                      {eligibleBids.map((b) => (
                        <option key={b.bidRef} value={b.bidRef}>
                          {b.bidRef} — {b.bidder} ({formatUsd(b.rateUsd)})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={!selectedListingCode || !selectedBidRef}
                  className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:bg-neutral-300"
                >
                  Publish Result
                </button>
              </form>

              <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
                <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                  <thead className="bg-neutral-50 text-xs font-semibold uppercase text-neutral-500">
                    <tr>
                      <th className="px-4 py-3">Listing</th>
                      <th className="px-4 py-3">Winning Bid</th>
                      <th className="px-4 py-3">Rate (USD)</th>
                      <th className="px-4 py-3">Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {results.map((r) => (
                      <tr key={r.listingCode}>
                        <td className="px-4 py-3 font-medium">
                          {r.listingCode} — {r.title}
                        </td>
                        <td className="px-4 py-3">{r.winningBidRef}</td>
                        <td className="px-4 py-3">{formatUsd(r.winningRateUsd)}</td>
                        <td className="px-4 py-3">{r.winningQuantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}