// Boots The Deal Ledger: renders the route, wires the filter bar, and
// keeps the filtered view in the URL hash so it is a real address.

import { DEALS, dealById } from "./data.js";
import { dealCard } from "./deal-card.js";
import { renderHome, renderDetail, renderNotFound } from "./views.js";
import { defaultState, stateFromParams, stateToParams, applyFilters } from "./filters.js";
import { parseRoute } from "./router.js";

const root = document.getElementById("app");
let state = defaultState();

function currentFiltered() {
  return applyFilters(DEALS, state);
}

function render() {
  const route = parseRoute();
  if (route.view === "detail") {
    const deal = dealById(route.id);
    root.innerHTML = deal ? renderDetail(deal) : renderNotFound(route.id);
    window.scrollTo(0, 0);
    return;
  }
  state = stateFromParams(route.params);
  root.innerHTML = renderHome(state, currentFiltered());
  wireFilterBar();
  window.scrollTo(0, 0);
}

function updateGrid() {
  const filtered = currentFiltered();
  const grid = document.getElementById("deal-grid");
  const count = document.getElementById("results-count");
  if (!grid || !count) return;
  grid.innerHTML = filtered.map(dealCard).join("") || `<p class="empty">No deals match those filters. Clear the search or loosen a filter.</p>`;
  count.innerHTML = `Showing <strong>${filtered.length}</strong> of ${DEALS.length} deals`;
  const qs = stateToParams(state).toString();
  history.replaceState(null, "", "#/" + (qs ? "?" + qs : ""));
}

function wireFilterBar() {
  const bar = document.getElementById("filter-bar");
  if (!bar) return;
  const q = document.getElementById("f-q");
  const category = document.getElementById("f-category");
  const store = document.getElementById("f-store");
  const min = document.getElementById("f-min");
  const sort = document.getElementById("f-sort");
  const clear = document.getElementById("f-clear");
  q.addEventListener("input", () => { state.q = q.value; updateGrid(); });
  category.addEventListener("change", () => { state.category = category.value; updateGrid(); });
  store.addEventListener("change", () => { state.store = store.value; updateGrid(); });
  min.addEventListener("change", () => { state.min = Number(min.value); updateGrid(); });
  sort.addEventListener("change", () => { state.sort = sort.value; updateGrid(); });
  bar.querySelectorAll('input[name="verdict"]').forEach((r) => {
    r.addEventListener("change", () => {
      state.verdict = r.value;
      bar.querySelectorAll(".chip").forEach((c) => c.classList.remove("on"));
      r.closest(".chip").classList.add("on");
      updateGrid();
    });
  });
  clear.addEventListener("click", () => {
    state = defaultState();
    history.replaceState(null, "", "#/");
    render();
  });
}

render();
window.addEventListener("hashchange", render);
