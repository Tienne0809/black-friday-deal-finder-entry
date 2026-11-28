// The board's pages as HTML strings: the deal board (grid of cards under a working toolbar),
// one deal's detail page with its verdict and cross-store prices, and a not-found page.
// Every value from the data is escaped before it goes into the page.

import { CATEGORIES, STORES, VERDICT_LABELS } from './data.js';
import { checkedDay, checkedStamp, escapeHtml, percentOff, saving, usd, verdictDots } from './format.js';

const SORT_OPTIONS = [
  ['verdict', 'Best verdict first'],
  ['discount', 'Biggest % off'],
  ['saving', 'Biggest $ saving'],
  ['price-low', 'Price: low to high'],
  ['price-high', 'Price: high to low'],
];

export function verdictPill(deal) {
  return `<span class="pill pill-${deal.verdict}">${verdictDots(deal.verdict)} ${escapeHtml(VERDICT_LABELS[deal.verdict])}</span>`;
}

export function dealCard(deal) {
  return `<article class="card">
  <div class="card-top">
    <span class="store-chip">${escapeHtml(deal.store)}</span>
    <span class="off-badge">-${percentOff(deal)}%</span>
  </div>
  <h3><a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a></h3>
  <p class="price-row"><strong class="price">${usd(deal.price)}</strong> <s class="was">${usd(deal.was)}</s>
  <span class="save">save ${usd(saving(deal))}</span></p>
  ${verdictPill(deal)}
  <p class="card-meta">Checked ${checkedDay(deal.checked)} · ${escapeHtml(deal.category)}</p>
  <p class="card-actions">
    <a class="go" href="${escapeHtml(deal.url)}" rel="noopener">See it at ${escapeHtml(deal.store)} →</a>
    <a class="why" href="#/deal/${encodeURIComponent(deal.id)}">Why this verdict?</a>
  </p>
</article>`;
}

export function toolbar(state, shownCount, totalCount) {
  const chips = ['All', ...CATEGORIES]
    .map(
      (c) =>
        `<button type="button" class="chip${state.category === c ? ' chip-on' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`,
    )
    .join('');
  const storeOptions = ['All stores', ...STORES]
    .map(
      (s) =>
        `<option value="${escapeHtml(s)}"${state.store === s ? ' selected' : ''}>${escapeHtml(s)}</option>`,
    )
    .join('');
  const discountOptions = [
    [0, 'Any discount'],
    [30, '30% off or more'],
    [40, '40% off or more'],
    [50, '50% off or more'],
  ]
    .map(
      ([v, label]) =>
        `<option value="${v}"${state.minOff === v ? ' selected' : ''}>${label}</option>`,
    )
    .join('');
  const sortOptions = SORT_OPTIONS.map(
    ([v, label]) => `<option value="${v}"${state.sort === v ? ' selected' : ''}>${label}</option>`,
  ).join('');
  return `<section class="toolbar" aria-label="Search and filters">
  <div class="tool-row">
    <label class="search">Search deals <input id="q" type="search" placeholder="Try “headphones” or “Dyson”" value="${escapeHtml(state.query)}"></label>
    <label>Store <select id="store">${storeOptions}</select></label>
    <label>Discount <select id="minoff">${discountOptions}</select></label>
    <label>Sort <select id="sort">${sortOptions}</select></label>
  </div>
  <div class="chips" role="group" aria-label="Category">${chips}</div>
  <p class="count" id="count"><strong>${shownCount}</strong> of ${totalCount} checked deals shown</p>
</section>`;
}

export function boardPage(state, shown, totalCount) {
  const cards =
    shown.length === 0
      ? '<p class="empty">No checked deal matches that search. Loosen a filter — every deal on this board was price-checked on Nov 28, 2026.</p>'
      : `<div class="grid">${shown.map(dealCard).join('')}</div>`;
  return `<section class="hero">
  <p class="kicker">Black Friday weekend · Saturday, November 28, 2026</p>
  <h1>Every deal checked. Every “sale” graded.</h1>
  <p class="lede">31 Black Friday and Cyber Monday deals, each read at its store or in a named deals
  source today, and each graded with an honest verdict — so a genuine new low never hides
  next to a routine mark-up-and-mark-down.</p>
</section>
${toolbar(state, shown.length, totalCount)}
<div id="results">${cards}</div>`;
}

export function resultsHtml(shown) {
  if (shown.length === 0)
    return '<p class="empty">No checked deal matches that search. Loosen a filter — every deal on this board was price-checked on Nov 28, 2026.</p>';
  return `<div class="grid">${shown.map(dealCard).join('')}</div>`;
}

function alsoAtRows(deal) {
  if (!deal.alsoAt || deal.alsoAt.length === 0) return '';
  const rows = deal.alsoAt
    .map(
      (a) =>
        `<tr><td>${escapeHtml(a.store)}</td><td>${usd(a.price)}</td><td><a href="${escapeHtml(a.url)}" rel="noopener">See it at ${escapeHtml(a.store)} →</a></td></tr>`,
    )
    .join('');
  return `<h2>Same product, other stores</h2>
<table class="compare">
  <tr><th>Store</th><th>Price</th><th></th></tr>
  <tr class="best"><td>${escapeHtml(deal.store)} (this listing)</td><td>${usd(deal.price)}</td><td><a href="${escapeHtml(deal.url)}" rel="noopener">See it at ${escapeHtml(deal.store)} →</a></td></tr>
  ${rows}
</table>`;
}

export function dealPage(deal) {
  return `<p class="back"><a href="#/">← All checked deals</a></p>
<article class="detail">
  <div class="card-top">
    <span class="store-chip">${escapeHtml(deal.store)}</span>
    <span class="off-badge">-${percentOff(deal)}%</span>
  </div>
  <h1>${escapeHtml(deal.title)}</h1>
  <p class="price-row big"><strong class="price">${usd(deal.price)}</strong> <s class="was">${usd(deal.was)}</s>
  <span class="save">save ${usd(saving(deal))} (${percentOff(deal)}% off)</span></p>
  <section class="verdict-panel">
    <h2>Board verdict: ${escapeHtml(VERDICT_LABELS[deal.verdict])} <span class="dots">${verdictDots(deal.verdict)}</span></h2>
    <p>${escapeHtml(deal.evidence)}</p>
  </section>
  <dl class="facts">
    <dt>Store</dt><dd>${escapeHtml(deal.store)}</dd>
    <dt>Category</dt><dd>${escapeHtml(deal.category)}</dd>
    <dt>Sale price</dt><dd>${usd(deal.price)}</dd>
    <dt>Usual price</dt><dd>${usd(deal.was)}</dd>
    <dt>Price checked</dt><dd>${checkedStamp(deal.checked)}, 2026</dd>
    <dt>Read in</dt><dd>${escapeHtml(deal.source)}</dd>
  </dl>
  <p><a class="go big-go" href="${escapeHtml(deal.url)}" rel="noopener">See it at ${escapeHtml(deal.store)} →</a></p>
  ${alsoAtRows(deal)}
</article>`;
}

export function missingPage() {
  return `<p class="back"><a href="#/">← All checked deals</a></p>
<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all 31 checked deals</a>.</p>`;
}
