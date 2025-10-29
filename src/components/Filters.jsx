import React from "react";
export default function Filters({
  offices,
  sources,
  filters,
  onToggleOffice,
  onToggleSource,
  onSelectAllOffices,
  onClearOffices,
  taxPeriods,
  onTaxPeriod,
  onSearch,
  onReset,
}) {
  return (
    <div className="card card-pad flex flex-col md:flex-row gap-3 items-stretch md:items-end">
      <div className="flex-1">
        <label className="block text-sm text-gray-600 mb-1">
          Search (GSTIN / Trade Name)
        </label>
        <input
          value={filters.search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="e.g. 29ABCDE1234F1Z5 or ZUNO"
          className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm text-gray-600 mb-1">Office</label>
        <select
          value={filters.office}
          onChange={(e) => onOffice(e.target.value)}
          className="rounded-xl border border-gray-300 px-3 py-2"
        >
          {offices.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>
      <div className="flex-1">
        <label className="block text-sm text-gray-600 mb-1">
          Source (multi-select)
        </label>
        <div className="flex flex-wrap gap-2 border rounded-xl p-2 max-h-32 overflow-auto bg-white">
          {sources.map((src) => (
            <button
              key={src}
              onClick={() => onToggleSource(src)}
              className={
                "px-2 py-1 rounded-lg text-sm border " +
                (filters.sources.includes(src)
                  ? "bg-blue-600 text-white"
                  : "bg-white")
              }
            >
              {src}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-sm text-gray-600 mb-1">Tax Period</label>
        <select
          value={filters.taxPeriod}
          onChange={(e) => onTaxPeriod(e.target.value)}
          className="rounded-xl border border-gray-300 px-3 py-2"
        >
          {taxPeriods.map((tp) => (
            <option key={tp} value={tp}>
              {tp}
            </option>
          ))}
        </select>
      </div>
      <button
        onClick={onReset}
        className="rounded-xl px-4 py-2 bg-gray-900 text-white hover:opacity-90"
      >
        Reset
      </button>
    </div>
  );
}
