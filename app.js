'use strict';

const UNITS = { rupees: 1, lakhs: 1e5, crores: 1e7 };
const MAX_BYTES = 2e6, MAX_FILINGS = 2000, SHOWN_YEARS = 10;
const $ = (id) => document.getElementById(id);

// Build elements with textContent only, so file contents can never run as code.
function el(tag, cls, ...children) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  node.append(...children.filter((c) => c !== null && c !== ''));
  return node;
}

/* ---------- formatting ---------- */
function money(n) {
  const a = Math.abs(n);
  const [div, unit] = a >= 1e7 ? [1e7, ' crore'] : a >= 1e5 ? [1e5, ' lakh'] : [1, ''];
  return (n < 0 ? '−₹' : '₹') + (a / div).toLocaleString('en-IN', { maximumFractionDigits: 2 }) + unit;
}
const yearName = (y) => `${y}-\u2060${String((y + 1) % 100).padStart(2, '0')}`;
const dateName = (d) => d ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'date unknown';

/* ---------- reading ---------- */
// Accepts 2019-10-29 or 29/10/2019 (day first). Rejects impossible dates.
function parseDate(text) {
  let m, y, mo, d;
  if ((m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text))) [, y, mo, d] = m.map(Number);
  else if ((m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text))) [, d, mo, y] = m.map(Number);
  else return null;
  const date = new Date(y, mo - 1, d);
  return date.getMonth() === mo - 1 && date.getDate() === d && y >= 1900 && y <= 2100 ? date : null;
}
// Indian financial year, named by its starting calendar year (April to March).
function filingYear(f, date) {
  const m = /^(\d{4})-\d{2}$/.exec(f.financial_year || '');
  if (m && +m[1] >= 1900 && +m[1] <= 2100) return +m[1];
  return date ? date.getFullYear() - (date.getMonth() < 3 ? 1 : 0) : null;
}

function read(text) {
  if (!text.trim()) throw new Error('This is empty. Choose a file or paste the JSON.');
  if (text.length > MAX_BYTES) throw new Error('This is larger than 2 MB. Load one company at a time.');
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('This is not valid JSON. Check that the whole file was copied.'); }
  if (!data || !Array.isArray(data.filings)) throw new Error('There is no "filings" list in this file.');
  if (!data.filings.length) throw new Error('The "filings" list is empty, so there is no story to show.');
  if (data.filings.length > MAX_FILINGS) throw new Error(`This has more than ${MAX_FILINGS} filings. Split it by company.`);
  return data;
}

/* ---------- checking ---------- */
function analyse(data, today = new Date()) {
  const issues = [];
  const issue = (title, what, handled) => issues.push({ title, what, handled });

  // 1. Clean dates and remove exact repeats.
  const seen = new Map(), filings = [];
  for (const raw of data.filings) {
    if (!raw || typeof raw !== 'object' || !raw.form) { issue('Unreadable entry', 'One entry has no form type.', 'Left out.'); continue; }
    const date = parseDate(raw.filed);
    const f = { ...raw, id: String(raw.id || 'no ID'), date, year: filingYear(raw, date) };
    const key = JSON.stringify({ ...raw, filed: date ? date.getTime() : raw.filed });
    if (seen.has(key)) { issue('Filing listed twice', `${f.id} appears more than once.`, 'Counted once.'); continue; }
    if ([...seen.values()].includes(f.id)) issue('Same ID, different details', `${f.id} is used for two different entries.`, 'Both are shown. Please check them.');
    seen.set(key, f.id);
    if (!date) issue('Date cannot be read', `${f.id}: “${raw.filed ?? 'missing'}”.`, 'No date is shown for it.');
    else if (String(raw.filed).includes('/')) issue('Different date style', `${f.id} is dated ${raw.filed}.`, 'Read as day/month/year.');
    if (f.year === null) issue('Filing has no year', `${f.id} (${f.form}).`, 'Left out of the year-by-year story.');
    filings.push(f);
  }

  // 2. Convert money to rupees.
  let accounts = [];
  for (const f of filings.filter((x) => x.form === 'Accounts' && x.year !== null)) {
    const mult = UNITS[f.unit];
    if (!mult || !Number.isFinite(f.revenue) || !Number.isFinite(f.profit)) {
      issue('Figures cannot be used', `${f.id}: the unit, revenue or profit is missing or not recognised.`, 'Left out of the charts. We do not guess.');
      continue;
    }
    accounts.push({ ...f, rev: f.revenue * mult, pro: f.profit * mult });
  }
  if (new Set(accounts.map((a) => a.unit)).size > 1) issue('Mixed money units', 'The file uses more than one of rupees, lakhs and crores.', 'All converted to the same scale.');

  // 3. One set of accounts per year: the latest filing wins.
  const byYear = new Map();
  for (const a of accounts.sort((p, q) => (p.date || 0) - (q.date || 0))) {
    const old = byYear.get(a.year);
    if (old) {
      issue(`Two sets of accounts for ${yearName(a.year)}`, `${old.id} and ${a.id}${a.note ? ` (marked “${a.note}”)` : ''}.`,
        `Using ${a.id}, filed later. ${old.id} showed revenue ${money(old.rev)} and profit ${money(old.pro)}.`);
      a.earlier = old;
    }
    byYear.set(a.year, a);
  }
  accounts = [...byYear.values()].sort((p, q) => p.year - q.year);

  // 4. Wrong unit: correct only if the years on BOTH sides clearly support exactly one other unit.
  const near = (a, b) => b && Math.abs(a.year - b.year) <= 2 && b.rev > 0;
  accounts.forEach((a, i) => {
    const prev = accounts[i - 1], next = accounts[i + 1];
    if (!near(a, prev) || !near(a, next) || a.rev <= 0) return;
    const lo = Math.min(prev.rev, next.rev), hi = Math.max(prev.rev, next.rev);
    if (a.rev > lo / 20 && a.rev < hi * 20) return;
    const fits = Object.keys(UNITS).filter((u) => { const v = a.revenue * UNITS[u]; return v >= lo / 2 && v <= hi * 2; });
    if (fits.length !== 1) return;
    a.filedText = `Filed as ${a.revenue} ${a.unit} revenue, ${a.profit} ${a.unit} profit`;
    a.rev = a.revenue * UNITS[fits[0]];
    a.pro = a.profit * UNITS[fits[0]];
    a.corrected = true;
    a.readAs = fits[0];
    issue(`${yearName(a.year)} is probably in the wrong unit`, `${a.id}. ${a.filedText}.`,
      `Our assumption: it means ${fits[0]} (revenue ${money(a.rev)}, profit ${money(a.pro)}), judging by the years on both sides. Please confirm.`);
  });
  // Anything still far from its neighbours is flagged, not changed.
  accounts.forEach((a, i) => {
    const others = [accounts[i - 1], accounts[i + 1]].filter((b) => near(a, b));
    if (!a.corrected && others.length && others.every((b) => a.rev > b.rev * 20 || a.rev < b.rev / 20)) {
      a.doubt = true;
      issue(`${yearName(a.year)} revenue looks unusual`, `${a.id} shows ${money(a.rev)}, far from the years next to it.`, 'Shown as filed. Please check the unit.');
    }
  });

  // 5. Gaps.
  if (accounts.length) {
    const first = accounts[0].year, last = accounts.at(-1).year;
    const noAccounts = [], noReturn = [];
    for (let y = first; y <= last; y++) {
      if (!byYear.has(y)) noAccounts.push(yearName(y));
      if (!filings.some((f) => f.form === 'Annual return' && f.year === y)) noReturn.push(yearName(y));
    }
    if (noAccounts.length) issue('Accounts missing', `None for ${noAccounts.join(', ')}.`, 'Left empty. Nothing is estimated.');
    if (noReturn.length) issue('Annual returns not in this data', `None for ${noReturn.join(', ')}.`, 'This does not prove they were never filed.');
    if (today > new Date(last + 2, 9, 31)) issue('Newer accounts not in this data', `Nothing after ${yearName(last)}.`, 'The figures here may be out of date. Extensions to due dates are not checked.');
  }

  // 6. Loans: a repayment dated before its loan.
  const loans = filings.filter((f) => f.form === 'Loan registered');
  const used = new Set();
  for (const r of filings.filter((f) => f.form === 'Loan repaid')) {
    const same = (l) => !used.has(l) && l.lender === r.lender && l.amount_inr === r.amount_inr;
    const before = loans.find((l) => same(l) && l.date && r.date && l.date <= r.date);
    const loan = before || loans.find(same);
    if (loan) used.add(loan);
    if (before) continue;
    r.check = true;
    if (loan) r.year = loan.year;
    issue('Loan repayment needs confirming',
      loan ? `${r.id} is filed ${dateName(r.date)}, but the loan (${loan.id}) was only registered on ${dateName(loan.date)}.` : `${r.id} has no matching loan in this file.`,
      'The filed date is left unchanged. Confirm the repayment with the lender or the official charge records.');
  }

  return { filings, accounts, issues };
}

/* ---------- showing ---------- */
function change(now, before, key) {
  if (!before) return 'No earlier year to compare';
  const since = now.year - before.year === 1 ? 'the year before' : yearName(before.year);
  if (before[key] <= 0) return `Was ${money(before[key])} in ${since}`;
  const pct = Math.round((now[key] / before[key] - 1) * 100);
  return `${pct < 0 ? 'Down' : 'Up'} ${Math.abs(pct)}% on ${since}`;
}

function summary(data, { filings, accounts, issues }) {
  const box = el('header', '', el('p', 'company', `${data.company || 'Unnamed company'}`),
    data.note ? el('small', '', `${data.note}`) : null);
  const first = accounts[0], last = accounts.at(-1);
  if (!last) box.append(el('h1', '', 'There are no usable accounts in this file'));
  else {
    const verb = last.rev >= first.rev ? 'grew' : 'fell';
    box.append(el('h1', '', accounts.length > 1
      ? `Sales ${verb} from ${money(first.rev)} in ${yearName(first.year)} to ${money(last.rev)} in ${yearName(last.year)}`
      : `Sales were ${money(last.rev)} in ${yearName(last.year)}`));
    const start = filings.find((f) => f.form === 'Incorporation' && f.date && f.year === first.year);
    const partYear = start && !(start.date.getMonth() === 3 && start.date.getDate() === 1)
      ? ` ${yearName(first.year)} is a part year (incorporated ${start.date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}).` : '';
    const losses = accounts.filter((a) => a.pro < 0).map((a) => yearName(a.year));
    box.append(el('p', '', losses.length ? `It made a loss in ${losses.length} of ${accounts.length} reported years: ${losses.join(', ')}.` : 'No reported year shows a loss.', partYear));
    const before = accounts.at(-2);
    const tile = (label, value, note) => el('div', 'tile', label, el('strong', '', value), el('small', '', note));
    box.append(el('div', 'tiles',
      tile(`Revenue, ${yearName(last.year)}`, money(last.rev), change(last, before, 'rev')),
      tile(`${last.pro < 0 ? 'Loss' : 'Profit'}, ${yearName(last.year)}`, money(last.pro), change(last, before, 'pro')),
      tile('Kept from each ₹100 of sales', last.rev > 0 ? `₹${(last.pro / last.rev * 100).toFixed(1)}` : 'Not known', 'Profit margin')));
    const assumed = [last, before].find((a) => a && a.corrected);
    if (before && assumed) box.append(el('small', 'flag assumption', `Growth assumes ${yearName(assumed.year)} figures are in ${assumed.readAs}, not ${assumed.unit}.`));
  }
  if (issues.length) {
    const link = el('a', 'jump', `${issues.length} things to check in this data`);
    link.href = '#issues';
    box.append(link);
  }
  return box;
}

function chart(title, rows, key) {
  const values = rows.filter((r) => r.a).map((r) => r.a[key]);
  const min = Math.min(0, ...values), span = Math.max(0, ...values) - min || 1;
  const zero = -min / span * 100;
  const box = el('div', '', el('h2', '', title));
  for (const { year, a } of rows) {
    const row = el('div', 'row', el('span', '', yearName(year)));
    if (!a) row.append(el('span', 'full soft', 'No accounts here'));
    else {
      const v = a[key];
      const bar = el('div', `bar ${key === 'pro' ? (v < 0 ? 'loss' : 'profit') : ''} ${a.corrected ? 'corrected' : ''}`);
      bar.style.left = `${v < 0 ? zero - (-v / span * 100) : zero}%`;
      bar.style.width = `${Math.abs(v) / span * 100}%`;
      const track = el('div', 'track', bar);
      if (min < 0) { const line = el('i', 'zero'); line.style.left = `${zero}%`; track.append(line); }
      row.append(track, el('span', 'value', money(v) + (a.corrected ? '*' : a.doubt ? ' ?' : '')));
    }
    box.append(row);
    if (a && a.corrected) box.append(el('small', 'flag', `* Our assumption. ${a.filedText}.`));
  }
  return box;
}

function describe(f) {
  const amount = (n) => Number.isFinite(n) ? money(n) : 'an unstated amount';
  switch (f.form) {
    case 'Incorporation': return `Company started with ${amount(f.capital_inr)} capital. Directors: ${[].concat(f.directors || 'not stated').join(', ')}.`;
    case 'Annual return': return `Annual return: ${f.shareholders ?? 'unknown number of'} shareholders.`;
    case 'Share allotment': return `New shares issued (${f.shares ?? 'number not stated'}), raising ${amount(f.raised_inr)}.`;
    case 'Loan registered': return `Loan of ${amount(f.amount_inr)} registered, from ${f.lender || 'an unnamed lender'}.`;
    case 'Loan repaid': return `Repayment filing for ${amount(f.amount_inr)} to ${f.lender || 'an unnamed lender'}.`;
    case 'Director joined': return `${f.name || 'A director'} joined as director.`;
    case 'Director left': return `${f.name || 'A director'} left as director.`;
    default: return `${f.form} filed.`;
  }
}

// Shows the newest years first, with a button for the rest of a long history.
function limited(title, items, draw) {
  const box = draw(items.slice(-SHOWN_YEARS));
  const wrap = el('section', '', title ? el('h2', '', title) : null, box);
  if (items.length > SHOWN_YEARS) {
    const more = el('button', '', `Show all ${items.length} years`);
    more.onclick = () => { box.replaceWith(draw(items)); more.remove(); };
    wrap.append(more);
  }
  return wrap;
}

function show(data) {
  const result = analyse(data);
  const { filings, accounts, issues } = result;
  const page = [summary(data, result)];

  if (accounts.length) {
    const rows = [];
    for (let y = accounts[0].year; y <= accounts.at(-1).year; y++) rows.push({ year: y, a: accounts.find((a) => a.year === y) });
    page.push(limited(null, rows, (r) => el('div', 'charts', chart('Revenue', r, 'rev'), chart('Profit and loss', r, 'pro'))));
  }

  const dated = filings.filter((f) => f.year !== null).sort((a, b) => (a.date || 0) - (b.date || 0));
  const years = [...new Set(dated.map((f) => f.year))].sort((a, b) => a - b);
  page.push(limited('Year by year', years, (list) => el('div', '', ...[...list].reverse().map((y) => {
    const items = [];
    const a = accounts.find((x) => x.year === y);
    if (a) items.push(el('li', a.corrected ? 'flag' : '', `${a.pro < 0 ? 'Loss' : 'Profit'} of ${money(Math.abs(a.pro))} on sales of ${money(a.rev)}.`,
      el('small', '', `Accounts filed ${dateName(a.date)}.${a.corrected ? ` Our assumption. ${a.filedText}.` : ''}${a.earlier ? ' Revised figures.' : ''}`)));
    for (const f of dated.filter((x) => x.year === y && x.form !== 'Accounts')) {
      items.push(el('li', f.check ? 'flag' : '', describe(f),
        el('small', '', `Filed ${dateName(f.date)}.${f.check ? ' The date does not add up. Please confirm this repayment.' : ''}`)));
    }
    return el('div', 'year', el('h3', '', yearName(y)), el('ul', '', ...items));
  }))));

  const list = el('section', '', el('h2', '', 'Things to check, and what we did'),
    ...issues.map((i) => el('details', 'issue', el('summary', '', i.title), el('div', '', el('p', '', i.what), el('p', 'soft', i.handled)))));
  list.id = 'issues';
  if (!issues.length) list.append(el('p', '', 'Our checks found no problems. That does not mean the filings are verified.'));
  page.push(list);
  $('story').replaceChildren(...page);
}

/* ---------- loading ---------- */
function fail(error) {
  $('message').textContent = error.message;
  $('message').hidden = false;
  $('message').scrollIntoView({ block: 'center' });
}
function load(text) {
  try {
    show(read(text));
    $('message').hidden = true;
    window.scrollTo(0, 0);
  } catch (error) {
    fail(error); // the previous story stays on screen
  }
}
async function loadSample() {
  // sample.js works even when index.html is double-clicked; fetch needs a web server.
  if (typeof SAMPLE !== 'undefined') return load(JSON.stringify(SAMPLE));
  try {
    const response = await fetch('filings.json');
    if (!response.ok) throw new Error();
    load(await response.text());
  } catch {
    $('story').textContent = '';
    fail(new Error('The sample company could not be loaded. Choose or paste a file below.'));
  }
}

$('file').onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  if (file.size > MAX_BYTES) return fail(new Error('This is larger than 2 MB. Load one company at a time.'));
  try { load(await file.text()); } catch { fail(new Error('This file could not be read.')); }
};
$('read').onclick = () => load($('paste').value);
$('sample').onclick = loadSample;
loadSample();

/* ---------- light and dark theme ---------- */
function setTheme(name) {
  document.documentElement.dataset.theme = name;
  $('theme').textContent = name === 'dark' ? '☀ Light theme' : '☾ Dark theme';
}
let saved = null;
try { saved = localStorage.getItem('theme'); } catch { /* storage can be blocked */ }
setTheme(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
$('theme').onclick = () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  try { localStorage.setItem('theme', next); } catch { /* still works for this visit */ }
};
