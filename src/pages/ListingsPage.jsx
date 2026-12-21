import { useState } from "react";
import { SlidersHorizontal, Search, Bookmark, BookmarkCheck } from "lucide-react";
import FilterDrawer from "../components/FilterDrawer.jsx";
import BidConfirmModal from "../components/BidConfirmModal.jsx";
import LotDetailModal from "../components/LotDetailModal.jsx";
import {
  emptyListingFilters,
  formatUsd,
  statusColors,
} from "../data/mockBiddingData.js";

export default function ListingsPage({ listings = [], schedules = [], onPlaceBid, onNotify }) {
  const [filters, setFilters] = useState({ ...emptyListingFilters });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [selectedListing, setSelectedListing] = useState(null);
  const [detailListing, setDetailListing] = useState(null);
  const [savedCodes, setSavedCodes] = useState([]);
  const [savedOnly, setSavedOnly] = useState(false);

  const toggleSaved = (code) => {
    if (savedCodes.includes(code)) {
      setSavedCodes(savedCodes.filter((c) => c !== code));
    } else {
      setSavedCodes([...savedCodes, code]);
    }
  };

  const openSchedule = schedules.find((s) => s.status === "Open");

  const activeFilterCount =
    filters.warehouses.length +
    filters.categories.length +
    filters.grades.length +
    filters.manufacturers.length +
    filters.lockStatuses.length;

  const filteredListings = listings
    .filter((item) => {
      const q = searchText.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.listingCode.toLowerCase().includes(q) ||
        item.manufacturer.toLowerCase().includes(q);

      const matchesWarehouse =
        filters.warehouses.length === 0 || filters.warehouses.includes(item.warehouse);
      const matchesCategory =
        filters.categories.length === 0 || filters.categories.includes(item.category);
      const matchesGrade =
        filters.grades.length === 0 || filters.grades.includes(item.grade);
      const matchesManufacturer =
        filters.manufacturers.length === 0 || filters.manufacturers.includes(item.manufacturer);
      const matchesLock =
        filters.lockStatuses.length === 0 || filters.lockStatuses.includes(item.lockStatus);

      return (
        matchesSearch &&
        matchesWarehouse &&
        matchesCategory &&
        matchesGrade &&
        matchesManufacturer &&
        matchesLock
      );
    })
    .filter((item) => !savedOnly || savedCodes.includes(item.listingCode))
    .sort((a, b) => {
      if (sortBy === "price-asc") return a.startingRateUsd - b.startingRateUsd;
      if (sortBy === "price-desc") return b.startingRateUsd - a.startingRateUsd;
      if (sortBy === "qty-desc") return b.quantity - a.quantity;
      return 0;
    });

  const handleClearFilters = () => {
    setFilters({ ...emptyListingFilters });
    setSearchText("");
    setSortBy("default");
    setSavedOnly(false);
    if (onNotify) onNotify("Filters cleared");
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Stocklist</h1>
          <p className="text-sm text-neutral-600">
            Browse available lots and place offers in USD ($).
          </p>
        </div>

        {openSchedule && (
          <div className="inline-flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs font-medium text-green-800">
            <span>{openSchedule.name} Open</span>
            <span>•</span>
            <span>Closes: {openSchedule.closes}</span>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search by code, title, or brand..."
            className="w-full rounded-lg border border-neutral-300 bg-white py-2 pl-9 pr-3 text-sm text-neutral-900 outline-none focus:border-neutral-900"
          />
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-700 outline-none focus:border-neutral-900"
        >
          <option value="default">Sort: Default</option>
          <option value="price-asc">Lowest Price (USD)</option>
          <option value="price-desc">Highest Price (USD)</option>
          <option value="qty-desc">Highest Quantity</option>
        </select>

        <button
          onClick={() => setSavedOnly(!savedOnly)}
          aria-pressed={savedOnly}
          className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium ${
            savedOnly
              ? "border-neutral-900 bg-neutral-900 text-white"
              : "border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100"
          }`}
        >
          <BookmarkCheck className="h-4 w-4" />
          <span>Saved Only</span>
          <span className="tabular-nums">({savedCodes.length})</span>
        </button>

        <button
          onClick={() => setDrawerOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-100"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-xs text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      <p className="text-sm text-neutral-500">
        {filteredListings.length} of {listings.length} lots shown
      </p>

      {filteredListings.length === 0 ? (
        <div className="rounded-xl border border-neutral-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-neutral-900">
            {savedOnly && savedCodes.length === 0 ? "You have no saved lots yet" : "No matching stock lots found"}
          </p>
          <p className="mt-1 text-sm text-neutral-500">
            {savedOnly && savedCodes.length === 0
              ? "Tap the bookmark icon on any lot to save it here."
              : "Try changing your search keyword or clearing active filters."}
          </p>
          <button
            onClick={handleClearFilters}
            className="mt-4 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredListings.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-5 transition hover:border-neutral-400"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-neutral-500">
                    {item.listingCode}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        statusColors[item.status] || "bg-neutral-100 text-neutral-700"
                      }`}
                    >
                      {item.status}
                    </span>
                    <button
                      onClick={() => toggleSaved(item.listingCode)}
                      aria-pressed={savedCodes.includes(item.listingCode)}
                      aria-label={savedCodes.includes(item.listingCode) ? "Remove from saved" : "Save lot"}
                      className="rounded-md p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
                    >
                      {savedCodes.includes(item.listingCode) ? (
                        <BookmarkCheck className="h-4 w-4 text-neutral-900" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => setDetailListing(item)}
                  className="mt-2 text-left text-base font-semibold text-neutral-900 hover:underline"
                >
                  {item.title}
                </button>
                <div className="mt-2 flex flex-wrap gap-1.5 text-xs text-neutral-600">
                  <span className="rounded-md bg-neutral-100 px-2 py-0.5">{item.category}</span>
                  <span className="rounded-md bg-neutral-100 px-2 py-0.5">{item.manufacturer}</span>
                  <span className="rounded-md bg-neutral-100 px-2 py-0.5">Grade {item.grade}</span>
                  <span className="rounded-md bg-neutral-100 px-2 py-0.5">{item.warehouse}</span>
                  <span className="rounded-md bg-neutral-100 px-2 py-0.5">{item.lockStatus}</span>
                </div>

                <div className="mt-4 flex items-baseline justify-between border-t border-neutral-100 pt-3">
                  <div>
                    <p className="text-xs text-neutral-500">Starting Rate</p>
                    <p className="text-lg font-bold text-neutral-900 tabular-nums">
                      {formatUsd(item.startingRateUsd)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-neutral-500">Available</p>
                    <p className="text-sm font-semibold text-neutral-800 tabular-nums">
                      {item.quantity} {item.unit}
                    </p>
                  </div>
                </div>
              </div>

              <button
                disabled={item.status !== "Open"}
                onClick={() => setSelectedListing(item)}
                className="mt-4 w-full rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
              >
                {item.status === "Open" ? "Buy or Make Offer" : `${item.status} Lot`}
              </button>
            </div>
          ))}
        </div>
      )}

      <FilterDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        filters={filters}
        onChange={setFilters}
      />

      {detailListing && (
        <LotDetailModal
          listing={detailListing}
          onClose={() => setDetailListing(null)}
          onBuy={(listing) => {
            setDetailListing(null);
            setSelectedListing(listing);
          }}
        />
      )}

      {selectedListing && (
        <BidConfirmModal
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
          onConfirm={(bidPayload) => {
            if (onPlaceBid) onPlaceBid(bidPayload);
            setSelectedListing(null);
          }}
        />
      )}
    </div>
  );
}