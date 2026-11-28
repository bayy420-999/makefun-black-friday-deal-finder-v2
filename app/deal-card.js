// Renders one deal as a card, and the verdict badges.
// Every number shown comes from the deal record; discounts are computed
// from sale vs usual so they always match the two prices.

import { CATEGORY_CODES, VERDICT_LABELS } from "./data.js";

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export function saveAmount(deal) {
  return deal.usual - deal.sale;
}

export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 1000) / 10;
}

export function verdictBadge(deal) {
  const label = VERDICT_LABELS[deal.verdict];
  return `<span class="verdict verdict-${deal.verdict}" title="${verdictTitle(deal)}">${label}</span>`;
}

export function verdictTitle(deal) {
  if (deal.verdict === "new-low") return "New low: " + deal.evidence;
  if (deal.verdict === "strong") return "Strong price: " + deal.evidence;
  return "Routine: " + deal.evidence;
}

export function categoryTile(deal) {
  const code = CATEGORY_CODES[deal.category] || "DL";
  return `<span class="tile tile-${deal.category.toLowerCase().replace(/[^a-z]+/g, "-")}" aria-hidden="true">${code}</span>`;
}

export function storeLink(deal) {
  return `<a class="store-link" href="${deal.url}" target="_blank" rel="noopener">View at ${deal.store} &#8599;</a>`;
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  return `<article class="deal-card" data-id="${deal.id}">
    <div class="card-top">
      ${categoryTile(deal)}
      <div class="card-names">
        <h3 class="card-product"><a href="#/deal/${deal.id}">${escapeHtml(deal.product)}</a></h3>
        <p class="card-meta">${escapeHtml(deal.brand)} &middot; ${escapeHtml(deal.store)} &middot; ${escapeHtml(deal.category)}</p>
      </div>
      <span class="pct-badge">-${pct}%</span>
    </div>
    <p class="card-prices"><span class="sale">${money(deal.sale)}</span> <s class="usual">${money(deal.usual)}</s> <span class="save">save ${money(saveAmount(deal))}</span></p>
    <p class="card-verdict">${verdictBadge(deal)} <span class="evidence">${escapeHtml(deal.evidence)}</span></p>
    <p class="card-foot"><span class="checked">Checked ${escapeHtml(deal.checked)}</span> ${storeLink(deal)} <a class="details-link" href="#/deal/${deal.id}">Details &rarr;</a></p>
  </article>`;
}

export function heroCard(deal) {
  const pct = discountPct(deal);
  return `<article class="hero-card" data-id="${deal.id}">
    <span class="hero-pct">-${pct}%</span>
    <h3 class="hero-product"><a href="#/deal/${deal.id}">${escapeHtml(deal.product)}</a></h3>
    <p class="hero-prices"><span class="sale">${money(deal.sale)}</span> <s class="usual">${money(deal.usual)}</s></p>
    <p class="hero-verdict">${verdictBadge(deal)}</p>
    <p class="hero-foot">${escapeHtml(deal.store)} &middot; Checked Nov 28</p>
  </article>`;
}

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
