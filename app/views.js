// The two views: the finder home (hero rail + filters + grid) and one
// deal's detail page. Both render from the deal records only.

import { DEALS, HERO_IDS, VERDICT_LABELS, VERDICT_MEANING, CHECKED_DAY, dealById, categories, stores } from "./data.js";
import { dealCard, heroCard, verdictBadge, verdictTitle, money, saveAmount, discountPct, escapeHtml } from "./deal-card.js";
import { SORTS } from "./filters.js";

export function renderHome(state, filtered) {
  const hero = HERO_IDS.map((id) => dealById(id)).filter(Boolean);
  return `
  <section class="hero" aria-label="Best deals">
    <div class="section-head">
      <h2>Best deals &mdash; the deepest genuine cuts</h2>
      <p>Picked by discount and verdict — every price checked live on the store's page on ${CHECKED_DAY}.</p>
    </div>
    <div class="hero-rail">${hero.map(heroCard).join("")}</div>
  </section>
  <section class="finder" aria-label="All deals">
    <div class="section-head">
      <h2>All 45 deals</h2>
      <p>Search them, or filter by category, store, discount and verdict.</p>
    </div>
    ${filterBar(state)}
    <div class="toolbar">
      <p class="results-count" id="results-count">Showing <strong>${filtered.length}</strong> of ${DEALS.length} deals</p>
      <label class="sort-label">Sort <select id="f-sort">${Object.entries(SORTS).map(([v, l]) => `<option value="${v}"${v === state.sort ? " selected" : ""}>${l}</option>`).join("")}</select></label>
      <button type="button" class="clear-btn" id="f-clear">Clear filters</button>
    </div>
    <div class="deal-grid" id="deal-grid">${filtered.map(dealCard).join("") || emptyState()}</div>
  </section>`;
}

function emptyState() {
  return `<p class="empty">No deals match those filters. Clear the search or loosen a filter.</p>`;
}

export function filterBar(state) {
  const cats = categories();
  const sts = stores();
  const opt = (v, label, cur) => `<option value="${escapeHtml(v)}"${v === cur ? " selected" : ""}>${escapeHtml(label)}</option>`;
  return `<form class="filter-bar" id="filter-bar" onsubmit="return false">
    <label class="search-box"><span class="sr-only">Search deals</span><input id="f-q" type="search" placeholder="Search deals, brands, stores&hellip;" value="${escapeHtml(state.q)}" autocomplete="off"></label>
    <label>Category <select id="f-category">${opt("All", "All categories", state.category)}${cats.map((c) => opt(c, c + " (" + DEALS.filter((d) => d.category === c).length + ")", state.category)).join("")}</select></label>
    <label>Store <select id="f-store">${opt("All", "All stores", state.store)}${sts.map((s) => opt(s, s + " (" + DEALS.filter((d) => d.store === s).length + ")", state.store)).join("")}</select></label>
    <label>Discount <select id="f-min">
      ${opt("0", "Any discount", String(state.min))}
      ${opt("25", "25% off or more", String(state.min))}
      ${opt("40", "40% off or more", String(state.min))}
      ${opt("50", "50% off or more", String(state.min))}
    </select></label>
    <fieldset class="verdict-picks"><legend>Verdict</legend>
      ${["all", "new-low", "strong", "routine"].map((v) => `<label class="chip${state.verdict === v ? " on" : ""}"><input type="radio" name="verdict" value="${v}"${state.verdict === v ? " checked" : ""}> ${v === "all" ? "All verdicts" : VERDICT_LABELS[v]}</label>`).join("")}
    </fieldset>
  </form>`;
}

export function renderDetail(deal) {
  const pct = discountPct(deal);
  const similar = DEALS.filter((d) => d.category === deal.category && d.id !== deal.id)
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 4);
  return `
  <nav class="crumb"><a href="#/">&larr; All deals</a> <span>${escapeHtml(deal.category)}</span></nav>
  <article class="detail">
    <header class="detail-head">
      <h2>${escapeHtml(deal.product)}</h2>
      <p class="detail-meta">${escapeHtml(deal.brand)} &middot; ${escapeHtml(deal.store)} &middot; ${escapeHtml(deal.category)}</p>
    </header>
    <div class="verdict-banner verdict-${deal.verdict}">
      ${verdictBadge(deal)}
      <p><strong>Why this verdict:</strong> ${escapeHtml(deal.evidence)} <span class="verdict-meaning">(${escapeHtml(VERDICT_MEANING[deal.verdict])}.)</span></p>
    </div>
    <div class="price-block">
      <p class="detail-sale">${money(deal.sale)}</p>
      <p class="detail-usual">Usual price <s>${money(deal.usual)}</s> &middot; <strong>-${pct}%</strong> &middot; you save ${money(saveAmount(deal))}</p>
      <p class="detail-checked">Price checked ${escapeHtml(deal.checked)} on the ${escapeHtml(deal.store)} product page.</p>
      <p><a class="buy-button" href="${deal.url}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} &#8599;</a></p>
    </div>
    ${deal.note ? `<p class="worth-knowing">${escapeHtml(deal.note)}</p>` : ""}
    <section class="similar">
      <h3>More ${escapeHtml(deal.category)} deals</h3>
      <div class="deal-grid">${similar.map(dealCard).join("")}</div>
    </section>
  </article>`;
}

export function renderNotFound(id) {
  return `<p class="empty">No deal with that name here. <a href="#/">Back to all deals</a>.</p>`;
}
