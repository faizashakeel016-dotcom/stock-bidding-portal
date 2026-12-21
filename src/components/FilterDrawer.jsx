import { X } from "lucide-react";
import {
  WAREHOUSES,
  CATEGORIES,
  GRADES,
  MANUFACTURERS,
  LOCK_STATUSES,
  emptyListingFilters,
} from "../data/mockBiddingData.js";

export default function FilterDrawer({ isOpen, onClose, filters, onChange }) {
  if (!isOpen) return null;

  const toggleItem = (key, value) => {
    const current = filters[key] || [];
    const updated = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];
    onChange({ ...filters, [key]: updated });
  };

  const totalSelected =
    (filters.warehouses || []).length +
    (filters.categories || []).length +
    (filters.grades || []).length +
    (filters.manufacturers || []).length +
    (filters.lockStatuses || []).length;

  const renderGroup = (title, key, options) => {
    const selectedCount = (filters[key] || []).length;

    return (
      <div className="border-b border-neutral-200 py-4 last:border-b-0">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-500">
            {title}
          </h3>
          {selectedCount > 0 && (
            <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-neutral-700">
              {selectedCount}
            </span>
          )}
        </div>
        <div className="space-y-0.5">
          {options.map((option) => {
            const checked = (filters[key] || []).includes(option);
            return (
              <label
                key={option}
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors ${
                  checked
                    ? "bg-neutral-100 font-medium text-neutral-900"
                    : "text-neutral-700 hover:bg-neutral-50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleItem(key, option)}
                  className="h-4 w-4 rounded border-neutral-300 accent-neutral-900 focus:ring-neutral-900"
                />
                <span>{option}</span>
              </label>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-neutral-950/40 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <aside className="relative z-10 flex h-full w-80 max-w-[90vw] flex-col border-l border-neutral-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight text-neutral-900">
              Filters
            </h2>
            {totalSelected > 0 && (
              <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white">
                {totalSelected}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
            aria-label="Close filters"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5">
          {renderGroup("Warehouse", "warehouses", WAREHOUSES)}
          {renderGroup("Category", "categories", CATEGORIES)}
          {renderGroup("Grade", "grades", GRADES)}
          {renderGroup("Manufacturer", "manufacturers", MANUFACTURERS)}
          {renderGroup("Lock Status", "lockStatuses", LOCK_STATUSES)}
        </div>

        <div className="flex items-center gap-2.5 border-t border-neutral-200 bg-neutral-50/70 p-4">
          <button
            onClick={() => onChange({ ...emptyListingFilters })}
            className="min-h-10 flex-1 rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
          >
            Clear All
          </button>
          <button
            onClick={onClose}
            className="min-h-10 flex-1 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
          >
            Apply
          </button>
        </div>
      </aside>
    </div>
  );
}