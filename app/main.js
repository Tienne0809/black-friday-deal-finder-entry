// The Bargain Board: a Black Friday deal finder on hash routes.
//   #/                              the board: search, category chips, store and discount filters, sorting
//   #/?cat=Audio&min=50&sort=saving the board with filters already applied (the toolbar writes these)
//   #/deal/<id>                     one deal: its verdict, the evidence, and its price at other stores
// The deals live in data.js, so the board needs no network to show them; each deal links out to
// its store. window.__shotReady is false while a page renders and true once it is on screen, so a
// screenshot script knows when to capture.

import { deals } from './data.js';
import { percentOff, saving } from './format.js';
import { boardPage, dealPage, missingPage, resultsHtml } from './views.js';

const app = document.getElementById('app');
const BOARD_TITLE = 'The Bargain Board — Black Friday deals, checked and graded';

const state = { query: '', category: 'All', store: 'All stores', minOff: 0, sort: 'verdict' };

function applyFilters() {
  const q = state.query.trim().toLowerCase();
  const shown = deals.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All stores' && d.store !== state.store) return false;
    if (percentOff(d) < state.minOff) return false;
    if (q !== '' && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    verdict: (a, b) => b.verdict - a.verdict || percentOff(b) - percentOff(a),
    discount: (a, b) => percentOff(b) - percentOff(a),
    saving: (a, b) => saving(b) - saving(a),
    'price-low': (a, b) => a.price - b.price,
    'price-high': (a, b) => b.price - a.price,
  }[state.sort];
  return shown.sort(by);
}

function syncHash() {
  const params = new URLSearchParams();
  if (state.query) params.set('q', state.query);
  if (state.category !== 'All') params.set('cat', state.category);
  if (state.store !== 'All stores') params.set('store', state.store);
  if (state.minOff) params.set('min', String(state.minOff));
  if (state.sort !== 'verdict') params.set('sort', state.sort);
  const text = params.toString();
  history.replaceState(null, '', text ? `#/?${text}` : '#/');
}

function refreshResults() {
  const shown = applyFilters();
  document.getElementById('results').innerHTML = resultsHtml(shown);
  document.getElementById('count').innerHTML =
    `<strong>${shown.length}</strong> of ${deals.length} checked deals shown`;
}

function wireToolbar() {
  const q = document.getElementById('q');
  q.addEventListener('input', () => {
    state.query = q.value;
    syncHash();
    refreshResults();
  });
  document.getElementById('store').addEventListener('change', (e) => {
    state.store = e.target.value;
    syncHash();
    refreshResults();
  });
  document.getElementById('minoff').addEventListener('change', (e) => {
    state.minOff = Number(e.target.value);
    syncHash();
    refreshResults();
  });
  document.getElementById('sort').addEventListener('change', (e) => {
    state.sort = e.target.value;
    syncHash();
    refreshResults();
  });
  app.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.category = chip.dataset.cat;
      syncHash();
      render();
    });
  });
}

function readHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, query] = raw.split('?');
  const params = new URLSearchParams(query ?? '');
  return { path, params };
}

function render() {
  window.__shotReady = false;
  const { path, params } = readHash();
  const dealMatch = path.match(/^deal\/([^/]+)$/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = found ? `${found.title} | The Bargain Board` : 'Not found | The Bargain Board';
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    state.query = params.get('q') ?? '';
    state.category = params.get('cat') ?? 'All';
    state.store = params.get('store') ?? 'All stores';
    state.minOff = Number(params.get('min') ?? 0);
    state.sort = params.get('sort') ?? 'verdict';
    document.title = BOARD_TITLE;
    app.innerHTML = boardPage(state, applyFilters(), deals.length);
    wireToolbar();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
