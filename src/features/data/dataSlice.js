import {
  createSlice,
  createAsyncThunk,
  createSelector,
} from "@reduxjs/toolkit";

const initialState = {
  rows: [],
  status: "idle",
  error: null,
  filters: { offices: [], sources: [], taxPeriod: "All", search: "" },
  sort: { column: null, direction: "asc" },
};

export const loadData = createAsyncThunk("data/load", async () => {
  const res = await fetch("/dcct_a3_2.json");
  if (!res.ok) throw new Error("Failed to load data");
  return res.json();
});

const slice = createSlice({
  name: "data",
  initialState,
  reducers: {
    setOffices: (s, a) => {
      s.filters.offices = a.payload;
    },
    setSources: (s, a) => {
      s.filters.sources = a.payload;
    },
    setTaxPeriod: (s, a) => {
      s.filters.taxPeriod = a.payload;
    },
    setSearch: (s, a) => {
      s.filters.search = a.payload;
    },
    resetFilters: (s) => {
      s.filters = initialState.filters;
    },
    setSort: (s, a) => {
      s.sort = a.payload;
    },
    setRows: (s, a) => {
      s.rows = a.payload;
    },
  },
  extraReducers: (b) => {
    b.addCase(loadData.pending, (s) => {
      s.status = "loading";
    })
      .addCase(loadData.fulfilled, (s, a) => {
        s.status = "succeeded";
        s.rows = a.payload;
      })
      .addCase(loadData.rejected, (s, a) => {
        s.status = "failed";
        s.error = a.error.message;
      });
  },
});

export const {
  setOffices,
  setSources,
  setTaxPeriod,
  setSearch,
  resetFilters,
  setSort,
  setRows,
} = slice.actions;
export default slice.reducer;

export const selectRows = (s) => s.data.rows;
export const selectFilters = (s) => s.data.filters;
export const selectSort = (s) => s.data.sort;

export const selectOffices = createSelector([selectRows], (rows) => {
  const set = new Set(rows.map((r) => r.ALLOTED_OFFICE).filter(Boolean));
  return Array.from(set).sort();
});
export const selectSourcesList = createSelector([selectRows], (rows) => {
  const set = new Set(rows.map((r) => r.SOURCE).filter(Boolean));
  return Array.from(set).sort();
});
export const selectTaxPeriods = createSelector([selectRows], (rows) => {
  const set = new Set(rows.map((r) => r.TAX_PERIOD).filter(Boolean));
  return ["All", ...Array.from(set).sort()];
});

const cmp = (a, b) => {
  const na = typeof a === "number" ? a : parseFloat(a);
  const nb = typeof b === "number" ? b : parseFloat(b);
  const aIsNum = !isNaN(na) && isFinite(na);
  const bIsNum = !isNaN(nb) && isFinite(nb);
  if (aIsNum && bIsNum) return na - nb;
  const sa = (a ?? "").toString().toLowerCase();
  const sb = (b ?? "").toString().toLowerCase();
  if (sa < sb) return -1;
  if (sa > sb) return 1;
  return 0;
};

export const selectFilteredRows = createSelector(
  [selectRows, selectFilters, selectSort],
  (rows, f, sort) => {
    let filtered = rows.filter((r) => {
      const officeOk =
        !f.offices.length || f.offices.includes(r.ALLOTED_OFFICE);
      const sourceOk = f.sources.length === 0 || f.sources.includes(r.SOURCE);
      const taxOk = f.taxPeriod === "All" || r.TAX_PERIOD === f.taxPeriod;
      const q = f.search.toLowerCase();
      const searchOk =
        !q ||
        (r.TRADE_NAME || "").toLowerCase().includes(q) ||
        (r.GSTIN || "").toLowerCase().includes(q);
      return officeOk && sourceOk && taxOk && searchOk;
    });
    if (sort.column) {
      const dir = sort.direction === "asc" ? 1 : -1;
      filtered = [...filtered].sort(
        (A, B) => dir * cmp(A[sort.column], B[sort.column])
      );
    }
    return filtered;
  }
);

export const selectKpis = createSelector([selectFilteredRows], (rows) => {
  const total = rows.length;
  const neg = rows.filter((r) => (r.LIABILITY_DIFF ?? 0) < 0).length;
  const zero = rows.filter((r) => (r.LIABILITY_DIFF ?? 0) === 0).length;
  const pos = rows.filter((r) => (r.LIABILITY_DIFF ?? 0) > 0).length;
  const sumTaxInvolved = rows.reduce(
    (acc, r) => acc + (r.TAX_INVOLVED || 0),
    0
  );
  return { total, neg, zero, pos, sumTaxInvolved };
});

export const selectOfficeCounts = createSelector(
  [selectFilteredRows],
  (rows) => {
    const map = {};
    rows.forEach((r) => {
      const k = r.ALLOTED_OFFICE || "Unknown";
      map[k] = (map[k] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }
);

export const selectAllOffices = createSelector([selectRows], (rows) => {
  const set = new Set(rows.map((r) => r.ALLOTED_OFFICE).filter(Boolean));
  return Array.from(set).sort();
});

export const selectPieSplit = createSelector([selectFilteredRows], (rows) => {
  const pos = rows.filter((r) => (r.LIABILITY_DIFF ?? 0) > 0).length;
  const zero = rows.filter((r) => (r.LIABILITY_DIFF ?? 0) === 0).length;
  const neg = rows.filter((r) => (r.LIABILITY_DIFF ?? 0) < 0).length;
  return [
    { name: "Positive Diff", value: pos },
    { name: "Zero Diff", value: zero },
    { name: "Negative Diff", value: neg },
  ];
});
