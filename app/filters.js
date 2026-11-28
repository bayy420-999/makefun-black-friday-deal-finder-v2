// Search, category / store / discount / verdict filters and sorting.
// The state lives in the URL hash (see router.js) so a filtered view is
// a real address: #/?category=Audio&min=50&verdict=new-low

import { DEALS } from "./data.js";

export const SORTS = {
  "best": "Best deals first",
  "pct": "Biggest % off",
  "save": "Biggest $ saved",
  "price": "Lowest price",
};

export function defaultState() {
  return { q: "", category: "All", store: "All", min: 0, verdict: "all", sort: "best" };
}

export function stateFromParams(params) {
  const s = defaultState();
  if (params.has("q")) s.q = params.get("q") || "";
  if (params.has("category")) s.category = params.get("category");
  if (params.has("store")) s.store = params.get("store");
  if (params.has("min")) s.min = Number(params.get("min")) || 0;
  if (params.has("verdict")) s.verdict = params.get("verdict");
  if (params.has("sort") && SORTS[params.get("sort")]) s.sort = params.get("sort");
  return s;
}

export function stateToParams(s) {
  const p = new URLSearchParams();
  if (s.q) p.set("q", s.q);
  if (s.category !== "All") p.set("category", s.category);
  if (s.store !== "All") p.set("store", s.store);
  if (s.min > 0) p.set("min", String(s.min));
  if (s.verdict !== "all") p.set("verdict", s.verdict);
  if (s.sort !== "best") p.set("sort", s.sort);
  return p;
}

export function applyFilters(deals, s) {
  const q = s.q.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q && !(d.product + " " + d.brand + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    if (s.category !== "All" && d.category !== s.category) return false;
    if (s.store !== "All" && d.store !== s.store) return false;
    if (s.min > 0 && d.pct < s.min) return false;
    if (s.verdict !== "all" && d.verdict !== s.verdict) return false;
    return true;
  });
  return sortDeals(out, s.sort);
}

export function sortDeals(deals, sort) {
  const arr = [...deals];
  if (sort === "pct") arr.sort((a, b) => b.pct - a.pct || a.sale - b.sale);
  else if (sort === "save") arr.sort((a, b) => (b.usual - b.sale) - (a.usual - a.sale));
  else if (sort === "price") arr.sort((a, b) => a.sale - b.sale);
  else arr.sort((a, b) => verdictRank(a) - verdictRank(b) || b.pct - a.pct);
  return arr;
}

// Best deals first: new lows, then strongest prices, then routine cuts.
function verdictRank(d) {
  if (d.verdict === "new-low") return 0;
  if (d.verdict === "strong") return 1;
  return 2;
}

export function countByVerdict(deals) {
  const c = { "new-low": 0, strong: 0, routine: 0 };
  for (const d of deals) c[d.verdict]++;
  return c;
}

export function allDeals() {
  return DEALS;
}
