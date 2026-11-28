// Small formatting helpers shared by every view: money, percentages, dates and HTML escaping.
// The discount is always computed from the two prices, never stored, so a card can never show
// a percentage that disagrees with its own prices.

export const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  `$${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

export const percentOff = (deal) => Math.round((1 - deal.price / deal.was) * 100);

export const saving = (deal) => deal.was - deal.price;

export const checkedDay = (iso) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export const checkedStamp = (iso) =>
  `${new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  })} UTC`;

export const verdictDots = (score) => '●'.repeat(score) + '○'.repeat(5 - score);
