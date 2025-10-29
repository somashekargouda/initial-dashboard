import React, { useMemo, useState } from "react";
import { Tooltip } from "react-tooltip";

export default function DataTable({ rows, onSort, sort }) {
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return rows.slice(start, start + pageSize);
  }, [rows, page]);

  const cols = [
    { key: "GSTIN", label: "GSTIN" },
    { key: "TRADE_NAME", label: "Trade Name" },
    { key: "ALLOTED_OFFICE", label: "Office" },
    { key: "SOURCE", label: "Source" },
    { key: "TAX_PERIOD", label: "Tax Period" },
    { key: "TAX_INVOLVED", label: "Tax Involved (L)" },
  ];

  return (
    <div className="card card-pad">
      <div className="h2 mb-2">Records ({rows.length})</div>
      <div className="overflow-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 sticky top-0">
            <tr>
              {cols.map((c) => (
                <th
                  key={c.key}
                  className="text-left p-2 cursor-pointer whitespace-nowrap"
                  onClick={() => onSort(c.key)}
                >
                  {c.label}{" "}
                  {sort.column === c.key
                    ? sort.direction === "asc"
                      ? "▲"
                      : "▼"
                    : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((r, i) => (
              <tr
                key={r.GSTIN + i}
                data-tooltip-id={"tip" + i}
                className={`odd:bg-white even:bg-gray-50 ${
                  (r.LIABILITY_DIFF ?? 0) < 0 ? "text-red-600" : ""
                }`}
              >
                <td className="p-2 font-mono">{r.GSTIN}</td>
                <td className="p-2">{r.TRADE_NAME}</td>
                <td className="p-2">{r.ALLOTED_OFFICE}</td>
                <td className="p-2">{r.SOURCE}</td>
                <td className="p-2">{r.TAX_PERIOD}</td>
                <td className="p-2">{r.TAX_INVOLVED}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {/* Render all tooltips outside the table for valid HTML */}
        {pageRows.map((r, i) => (
          <Tooltip key={i} id={"tip" + i} place="top">
            <div className="text-sm space-y-1">
              <div>
                <b>Tax Involved:</b> {r.TAX_INVOLVED} L
              </div>
              <div>
                <b>Proposed (Observation O–S):</b> T:{r.PROP_TAX} · I:
                {r.PROP_INT} · P:{r.PROP_PEN} · Tot:{r.PROP_TOT}
              </div>
              <div>
                <b>Detected (ADT-02 U–Y):</b> T:{r.ADT_TAX} · I:{r.ADT_INT} · P:
                {r.ADT_PEN} · Tot:{r.ADT_TOT}
              </div>
            </div>
          </Tooltip>
        ))}
      </div>
      <div className="flex items-center justify-between mt-4">
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="px-3 py-1 rounded-lg border border-gray-300"
        >
          Prev
        </button>
        <div className="text-sm">
          Page {page} / {pages}
        </div>
        <button
          onClick={() => setPage((p) => Math.min(pages, p + 1))}
          className="px-3 py-1 rounded-lg border border-gray-300"
        >
          Next
        </button>
      </div>
    </div>
  );
}
