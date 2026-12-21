import { useState } from "react";
import { formatUsd, statusColors } from "../data/mockBiddingData.js";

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
    { id: "schedules", label: "Schedules", count: schedules.length },
    { id: "listings", label: "Listings", count: listings.length },
    { id: "bids", label: "Bids", count: bids.length },
    { id: "results", label: "Results", count: results.length },
  ];

  const fieldClass =
    "min-h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors focus:border-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900/10";
  const labelClass = "mb-1 block text-xs font-medium text-neutral-600";

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
          Admin Panel
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Manage schedules, stock listings, bids, and published results (USD only).
        </p>
      </div>

      {/* Compact overview counters */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {navItems.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-neutral-200 bg-white px-4 py-3.5 shadow-xs"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-500">
              {item.label}
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-neutral-900">
              {item.count}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        {/* Left Sidebar Navigation */}
        <aside className="md:col-span-3">
          <div className="flex gap-1.5 overflow-x-auto rounded-xl border border-neutral-200 bg-white p-2 shadow-xs md:sticky md:top-20 md:flex-col md:overflow-visible">
            {navItems.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex shrink-0 items-center justify-between gap-2 whitespace-nowrap rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                    isActive
                      ? "bg-neutral-900 text-white shadow-xs"
                      : "text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                      isActive
                        ? "bg-white/15 text-white"
                        : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Content Area */}
        <section className="min-w-0 space-y-5 md:col-span-9">
          {activeTab === "schedules" && (
            <>
              <form
                onSubmit={handleAddSchedule}
                className="space-y-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6"
              >
                <div>
                  <h2 className="text-base font-semibold tracking-tight text-neutral-900">
                    Create Schedule
                  </h2>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    New rounds start with an Upcoming status.
                  </p>
                </div>
                <div className="grid gap-3.5 sm:grid-cols-3">
                  <div>
                    <label className={labelClass}>Round Name</label>
                    <input
                      type="text"
                      value={schName}
                      onChange={(e) => setSchName(e.target.value)}
                      placeholder="e.g. Round 5"
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Opens</label>
                    <input
                      type="text"
                      value={schOpens}
                      onChange={(e) => setSchOpens(e.target.value)}
                      placeholder="e.g. Jan 12, 2027 - 9 AM"
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Closes</label>
                    <input
                      type="text"
                      value={schCloses}
                      onChange={(e) => setSchCloses(e.target.value)}
                      placeholder="e.g. Jan 18, 2027 - 5 PM"
                      className={fieldClass}
                    />
                  </div>
                </div>
                <div className="pt-1">
                  <button
                    type="submit"
                    className="min-h-10 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
                  >
                    Add Schedule
                  </button>
                </div>
              </form>

              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                    <thead className="bg-neutral-50 text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-500">
                      <tr>
                        <th className="whitespace-nowrap px-4 py-3.5">ID</th>
                        <th className="whitespace-nowrap px-4 py-3.5">Name</th>
                        <th className="whitespace-nowrap px-4 py-3.5">Opens</th>
                        <th className="whitespace-nowrap px-4 py-3.5">Closes</th>
                        <th className="whitespace-nowrap px-4 py-3.5">Status</th>
                        <th className="whitespace-nowrap px-4 py-3.5 text-right">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {schedules.map((s) => (
                        <tr
                          key={s.id}
                          className="transition-colors hover:bg-neutral-50/80"
                        >
                          <td className="whitespace-nowrap px-4 py-3.5 font-medium tabular-nums text-neutral-900">
                            {s.id}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 font-medium text-neutral-800">
                            {s.name}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-neutral-600">
                            {s.opens}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-neutral-600">
                            {s.closes}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5">
                            <span
                              className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-5 ring-1 ring-inset ring-black/5 ${
                                statusColors[s.status] || "bg-neutral-100 text-neutral-700"
                              }`}
                            >
                              {s.status}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right">
                            <select
                              value={s.status}
                              onChange={(e) => handleScheduleStatus(s.id, e.target.value)}
                              className="rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors focus:border-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900/10"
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
              </div>
            </>
          )}

          {activeTab === "listings" && (
            <>
              <form
                onSubmit={handleAddListing}
                className="space-y-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6"
              >
                <div>
                  <h2 className="text-base font-semibold tracking-tight text-neutral-900">
                    Add Stock Listing
                  </h2>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    Starting rates are entered and published strictly in USD ($).
                  </p>
                </div>
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className={labelClass}>Listing Code</label>
                    <input
                      type="text"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder="e.g. STK-3009"
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Title</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. iPhone 13 128GB"
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Starting Rate (USD)</label>
                    <input
                      type="number"
                      value={startingRateUsd}
                      onChange={(e) => setStartingRateUsd(e.target.value)}
                      placeholder="e.g. 250"
                      className={`${fieldClass} tabular-nums`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Quantity (pcs)</label>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="e.g. 50"
                      className={`${fieldClass} tabular-nums`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className={fieldClass}
                    >
                      <option value="Phones">Phones</option>
                      <option value="Tablets">Tablets</option>
                      <option value="Laptops">Laptops</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Manufacturer</label>
                    <select
                      value={manufacturer}
                      onChange={(e) => setManufacturer(e.target.value)}
                      className={fieldClass}
                    >
                      <option value="Apple">Apple</option>
                      <option value="Samsung">Samsung</option>
                      <option value="Google">Google</option>
                      <option value="Lenovo">Lenovo</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Grade</label>
                    <select
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      className={fieldClass}
                    >
                      <option value="A+">A+</option>
                      <option value="A">A</option>
                      <option value="B">B</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Warehouse</label>
                    <select
                      value={warehouse}
                      onChange={(e) => setWarehouse(e.target.value)}
                      className={fieldClass}
                    >
                      <option value="W04">W04</option>
                      <option value="W12">W12</option>
                      <option value="W23">W23</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Lock Status</label>
                    <select
                      value={lockStatus}
                      onChange={(e) => setLockStatus(e.target.value)}
                      className={fieldClass}
                    >
                      <option value="Unlocked">Unlocked</option>
                      <option value="Locked">Locked</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Schedule</label>
                    <select
                      value={scheduleId}
                      onChange={(e) => setScheduleId(e.target.value)}
                      className={fieldClass}
                    >
                      {schedules.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.id}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="pt-1">
                  <button
                    type="submit"
                    className="min-h-10 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
                  >
                    Add Listing
                  </button>
                </div>
              </form>

              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                    <thead className="bg-neutral-50 text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-500">
                      <tr>
                        <th className="whitespace-nowrap px-4 py-3.5">Code</th>
                        <th className="px-4 py-3.5">Title</th>
                        <th className="whitespace-nowrap px-4 py-3.5 text-right">
                          Rate (USD)
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5 text-right">
                          Qty
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5">Status</th>
                        <th className="whitespace-nowrap px-4 py-3.5 text-right">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {listings.map((item) => (
                        <tr
                          key={item.id}
                          className="transition-colors hover:bg-neutral-50/80"
                        >
                          <td className="whitespace-nowrap px-4 py-3.5 font-medium tabular-nums text-neutral-900">
                            {item.listingCode}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 font-medium text-neutral-800">
                            {item.title}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right font-medium tabular-nums text-neutral-900">
                            {formatUsd(item.startingRateUsd)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums text-neutral-700">
                            {item.quantity}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5">
                            <span
                              className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-5 ring-1 ring-inset ring-black/5 ${
                                statusColors[item.status] || "bg-neutral-100 text-neutral-700"
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right">
                            <button
                              onClick={() => handleToggleListingStatus(item.id)}
                              className="rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                            >
                              {item.status === "Open" ? "Close" : "Reopen"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === "bids" && (
            <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                  <thead className="bg-neutral-50 text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-500">
                    <tr>
                      <th className="whitespace-nowrap px-4 py-3.5">Ref</th>
                      <th className="whitespace-nowrap px-4 py-3.5">Bidder</th>
                      <th className="whitespace-nowrap px-4 py-3.5">Listing</th>
                      <th className="whitespace-nowrap px-4 py-3.5 text-right">
                        Rate (USD)
                      </th>
                      <th className="whitespace-nowrap px-4 py-3.5 text-right">
                        Qty
                      </th>
                      <th className="whitespace-nowrap px-4 py-3.5">Status</th>
                      <th className="whitespace-nowrap px-4 py-3.5 text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {bids.map((b) => (
                      <tr
                        key={b.bidRef}
                        className="transition-colors hover:bg-neutral-50/80"
                      >
                        <td className="whitespace-nowrap px-4 py-3.5 font-medium tabular-nums text-neutral-900">
                          {b.bidRef}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-neutral-800">
                          {b.bidder}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-neutral-700">
                          {b.listingCode}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums text-neutral-900">
                          <div className="font-medium">{formatUsd(b.rateUsd)}</div>
                          {b.counterRateUsd ? (
                            <div className="text-xs font-medium text-blue-700">
                              Counter: {formatUsd(b.counterRateUsd)}
                            </div>
                          ) : null}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums text-neutral-700">
                          {b.quantity}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span
                            className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-5 ring-1 ring-inset ring-black/5 ${
                              statusColors[b.status] || "bg-neutral-100 text-neutral-700"
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="space-x-2 whitespace-nowrap px-4 py-3.5 text-right">
                          <button
                            onClick={() => handleCounterBid(b.bidRef)}
                            className="rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                          >
                            Counter
                          </button>
                          <button
                            onClick={() => handleDeclineBid(b.bidRef)}
                            className="rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                          >
                            Decline
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "results" && (
            <>
              <form
                onSubmit={handlePublishResult}
                className="space-y-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6"
              >
                <div>
                  <h2 className="text-base font-semibold tracking-tight text-neutral-900">
                    Publish Result
                  </h2>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    Select a closed listing and its winning bid to finalize the award.
                  </p>
                </div>

                {closedListings.length === 0 ? (
                  <p className="rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-3 text-sm text-neutral-500">
                    No closed listings are waiting for a result. Close a listing first.
                  </p>
                ) : (
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Closed Listing</label>
                      <select
                        value={selectedListingCode}
                        onChange={(e) => {
                          setSelectedListingCode(e.target.value);
                          setSelectedBidRef("");
                        }}
                        className={fieldClass}
                      >
                        <option value="">Select closed listing</option>
                        {closedListings.map((l) => (
                          <option key={l.listingCode} value={l.listingCode}>
                            {l.listingCode} — {l.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Winning Bid</label>
                      <select
                        value={selectedBidRef}
                        onChange={(e) => setSelectedBidRef(e.target.value)}
                        className={fieldClass}
                      >
                        <option value="">Select winning bid</option>
                        {eligibleBids.map((b) => (
                          <option key={b.bidRef} value={b.bidRef}>
                            {b.bidRef} — {b.bidder} ({formatUsd(b.rateUsd)})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={!selectedListingCode || !selectedBidRef}
                    className="min-h-10 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500 disabled:shadow-none"
                  >
                    Publish Result
                  </button>
                </div>
              </form>

              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                    <thead className="bg-neutral-50 text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-500">
                      <tr>
                        <th className="px-4 py-3.5">Listing</th>
                        <th className="whitespace-nowrap px-4 py-3.5">
                          Winning Bid
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5 text-right">
                          Rate (USD)
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5 text-right">
                          Qty
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {results.map((r) => (
                        <tr
                          key={r.listingCode}
                          className="transition-colors hover:bg-neutral-50/80"
                        >
                          <td className="px-4 py-3.5 font-medium text-neutral-900">
                            <span className="tabular-nums">{r.listingCode}</span>
                            <span className="mx-1.5 text-neutral-300">—</span>
                            <span>{r.title}</span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-neutral-700">
                            {r.winningBidRef}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold tabular-nums text-neutral-900">
                            {formatUsd(r.winningRateUsd)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums text-neutral-700">
                            {r.winningQuantity}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}