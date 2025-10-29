import React, { useEffect } from "react";
import * as XLSX from "xlsx";
import { useDispatch, useSelector } from "react-redux";
import { setRows } from "./features/data/dataSlice.js";
import {
  loadData,
  selectFilteredRows,
  selectOffices,
  selectSourcesList,
  selectTaxPeriods,
  setOffices,
  setSources,
  setTaxPeriod,
  setSearch,
  resetFilters,
  selectSort,
  setSort,
  selectKpis,
  selectOfficeCounts,
  selectPieSplit,
  selectAllOffices,
} from "./features/data/dataSlice.js";
import Filters from "./components/Filters.jsx";
import KpiCards from "./components/KpiCards.jsx";
import Charts from "./components/Charts.jsx";
import DataTable from "./components/DataTable.jsx";

export default function App() {
  const d = useDispatch();
  const status = useSelector((s) => s.data.status);
  const error = useSelector((s) => s.data.error);
  const rows = useSelector(selectFilteredRows);
  const offices = useSelector(selectAllOffices);
  const sources = useSelector(selectSourcesList);
  const taxPeriods = useSelector(selectTaxPeriods);
  const filters = useSelector((s) => s.data.filters);
  const sort = useSelector(selectSort);
  const kpis = useSelector(selectKpis);
  const officeCounts = useSelector(selectOfficeCounts);
  const pie = useSelector(selectPieSplit);

  useEffect(() => {
    d(loadData());
  }, [d]);

  const toggleSource = (src) => {
    const arr = filters.sources.includes(src)
      ? filters.sources.filter((s) => s !== src)
      : [...filters.sources, src];
    d(setSources(arr));
  };
  const changeSort = (col) => {
    if (sort.column === col)
      d(
        setSort({
          column: col,
          direction: sort.direction === "asc" ? "desc" : "asc",
        })
      );
    else d(setSort({ column: col, direction: "asc" }));
  };

  function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = new Uint8Array(evt.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const sheet = workbook.Sheets["DCCT(A)-3.2"];
      if (!sheet) {
        alert('Sheet "DCCT(A)-3.2" not found!');
        return;
      }
      const json = XLSX.utils.sheet_to_json(sheet, { header: 1 });
      const records = parseSheet(json); // helper to map data columns
      dispatch(setRows(records));
    };
    reader.readAsArrayBuffer(file);
  }

  return (
    <div className="container py-6 space-y-4">
      <div className="h1">SEC-65 Merged Dashboard (DCCT(A)-3.2)</div>
      <Filters
        offices={offices}
        sources={sources}
        taxPeriods={taxPeriods}
        filters={filters}
        onOffice={(v) => d(setOffice(v))}
        onToggleSource={toggleSource}
        onTaxPeriod={(v) => d(setTaxPeriod(v))}
        onSearch={(v) => d(setSearch(v))}
        onReset={() => d(resetFilters())}
      />
      {status === "loading" && <div className="card card-pad">Loading...</div>}
      {status === "failed" && (
        <div className="card card-pad text-red-600">Error: {error}</div>
      )}
      {status === "succeeded" && (
        <>
          <KpiCards kpis={kpis} />
          <Charts officeCounts={officeCounts} pie={pie} />
          <DataTable rows={rows} onSort={changeSort} sort={sort} />
        </>
      )}
    </div>
  );
}
