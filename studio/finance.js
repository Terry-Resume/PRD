// ─────────────────────────────────────────────────────────────────────────────
// Burnrate — calculation core
// Shared by the React UI (src/) and the Vercel API routes (api/), so every
// number on screen and every number another tool pulls over the API comes
// from the same code path.
//
// All dates are ISO day strings ("2026-10-08") and are handled in UTC so a
// transaction never drifts into the wrong month because of a time zone.
// ─────────────────────────────────────────────────────────────────────────────

export const PROJECTS = ['Ember Coast', 'Deepwell', 'Closing Shift', 'Shared'];

export const EXPENSE_CATEGORIES = [
  'Software & Tools',
  'Contractors',
  'Design & Content',
  'Marketing',
  'Legal & Admin',
  'Hardware',
  'Cloud & Hosting',
  'Events & Travel',
];

export const INCOME_CATEGORIES = ['Revenue', 'Investment', 'Grants', 'Other Income'];
// Financing raises cash but isn't operating income, so it never reduces net
// burn — otherwise an investor tranche would make runway look longer than the
// company's real operating pace supports.
export const FINANCING_CATEGORIES = ['Investment'];
const isFinancing = (t) => FINANCING_CATEGORIES.includes(t.category);

const DAY = 86400000;

// ── Date helpers ─────────────────────────────────────────────────────────────
export function parseDay(s) {
  if (s instanceof Date) return Date.UTC(s.getUTCFullYear(), s.getUTCMonth(), s.getUTCDate());
  const [y, m, d] = String(s).slice(0, 10).split('-').map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}
export function toDay(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}
export function todayISO() {
  const n = new Date();
  // Local calendar day, not UTC — "today" should match the viewer's wall clock.
  const y = n.getFullYear();
  const m = String(n.getMonth() + 1).padStart(2, '0');
  const d = String(n.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
export function monthKey(day) {
  return String(day).slice(0, 7);
}
export function addMonths(month, n) {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}
export function monthRange(from, to) {
  const out = [];
  let m = from;
  while (m <= to && out.length < 600) {
    out.push(m);
    m = addMonths(m, 1);
  }
  return out;
}
export function daysInMonth(month) {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}
export function monthLabel(month) {
  const [y, m] = month.split('-').map(Number);
  const mon = new Date(Date.UTC(y, m - 1, 1)).toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  return `${mon} \u2019${String(y).slice(2)}`;
}

// ── Number helpers ───────────────────────────────────────────────────────────
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const sum = (arr, f = (x) => x) => arr.reduce((a, x) => a + (Number(f(x)) || 0), 0);

export function fmtMoney(n, { compact = false, currency = 'USD' } = {}) {
  if (n == null || Number.isNaN(n)) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 0,
  }).format(n);
}

// ── Normalisation ────────────────────────────────────────────────────────────
// Accepts loosely-shaped records (CSV imports, API pushes) and returns clean ones.
export function normalizeTransaction(t, i = 0) {
  const amount = Math.abs(Number(String(t.amount ?? 0).replace(/[$,\s]/g, '')) || 0);
  const type = String(t.type || '').toLowerCase() === 'income' || INCOME_CATEGORIES.includes(t.category) ? 'income' : 'expense';
  return {
    id: t.id || `tx_${Date.now().toString(36)}_${i}`,
    date: toDay(parseDay(t.date || todayISO())),
    type,
    project: PROJECTS.includes(t.project) ? t.project : 'Shared',
    category: t.category || (type === 'income' ? 'Other Income' : 'Software & Tools'),
    vendor: t.vendor || '',
    description: t.description || '',
    amount: round2(amount),
  };
}

export function normalizeBudget(b, i = 0) {
  return {
    id: b.id || `bg_${Date.now().toString(36)}_${i}`,
    month: monthKey(b.month || todayISO()),
    project: PROJECTS.includes(b.project) ? b.project : 'Shared',
    category: b.category || 'Software & Tools',
    kind: b.kind === 'income' ? 'income' : 'expense',
    amount: round2(Math.abs(Number(b.amount) || 0)),
  };
}

export function normalizeSprint(s) {
  if (!s || !s.start || !s.end) return null;
  return {
    id: String(s.id || `sp_${s.start}`),
    name: String(s.name || 'Sprint'),
    start: toDay(parseDay(s.start)),
    end: toDay(parseDay(s.end)),
    project: PROJECTS.includes(s.project) ? s.project : 'All',
    source: s.source || 'pm-tracker',
  };
}

const matchProject = (project) => (r) => !project || project === 'All' || r.project === project;

// ── Monthly roll-up ──────────────────────────────────────────────────────────
// For the month containing `asOf`, `budgetToDate` pro-rates the budget by day
// so variance compares like with like; complete months use the full budget.
export function monthlySeries(data, { from, to, project, asOf = todayISO() } = {}) {
  const curMonth = monthKey(asOf);
  const curFrac = Number(asOf.slice(8, 10)) / daysInMonth(curMonth);
  const tx = data.transactions.filter(matchProject(project));
  const bg = data.budgets.filter(matchProject(project));
  const months = [...tx.map((t) => monthKey(t.date)), ...bg.map((b) => b.month)].sort();
  if (!months.length) return [];
  const start = from || months[0];
  const end = to || months[months.length - 1];
  return monthRange(start, end).map((month) => {
    const mt = tx.filter((t) => monthKey(t.date) === month && t.date <= asOf);
    const mb = bg.filter((b) => b.month === month);
    const expenses = sum(mt.filter((t) => t.type === 'expense'), (t) => t.amount);
    const income = sum(mt.filter((t) => t.type === 'income' && !isFinancing(t)), (t) => t.amount);
    const financing = sum(mt.filter((t) => t.type === 'income' && isFinancing(t)), (t) => t.amount);
    const budget = sum(mb.filter((b) => b.kind === 'expense'), (b) => b.amount);
    return {
      month,
      label: monthLabel(month),
      expenses: round2(expenses),
      income: round2(income),
      financing: round2(financing),
      netBurn: round2(expenses - income),
      budget: round2(budget),
      budgetToDate: round2(month === curMonth ? budget * curFrac : month > curMonth ? 0 : budget),
      partial: month === curMonth,
      variance: round2(month > curMonth ? 0 : expenses - (month === curMonth ? budget * curFrac : budget)),
    };
  });
}

// ── Cash position ────────────────────────────────────────────────────────────
// Cash on hand is entered as a balance "as of" a date; every transaction after
// that date moves it. Transactions on or before the as-of date are already in
// the balance and are not counted twice.
export function cashPosition(data, asOf = todayISO()) {
  const { cashOnHand = 0, cashAsOf = asOf } = data.settings || {};
  const after = data.transactions.filter((t) => t.date > cashAsOf && t.date <= asOf);
  const delta = sum(after, (t) => (t.type === 'income' ? t.amount : -t.amount));
  return round2(Number(cashOnHand) + delta);
}

// ── Summary (the numbers the Overview page and other tools rely on) ──────────
export function computeSummary(data, { asOf = todayISO(), project, trailingMonths = 3 } = {}) {
  const currentMonth = monthKey(asOf);
  const lastComplete = addMonths(currentMonth, -1);
  const trailFrom = addMonths(currentMonth, -trailingMonths);
  const trailing = monthlySeries(data, { from: trailFrom, to: lastComplete, project });

  const avgGrossBurn = trailing.length ? sum(trailing, (m) => m.expenses) / trailing.length : 0;
  const avgNetBurn = trailing.length ? sum(trailing, (m) => m.netBurn) / trailing.length : 0;

  const cash = cashPosition(data, asOf);
  // Runway is company-wide: cash isn't split by project, so a per-project view still
  // reports the company runway rather than inventing a per-project cash balance.
  const companyTrailing = project && project !== 'All' ? monthlySeries(data, { from: trailFrom, to: lastComplete }) : trailing;
  const companyNetBurn = companyTrailing.length ? sum(companyTrailing, (m) => m.netBurn) / companyTrailing.length : 0;
  const runwayMonths = companyNetBurn > 0 ? Math.max(0, cash) / companyNetBurn : null;
  const zeroCashDate = runwayMonths != null ? toDay(parseDay(asOf) + runwayMonths * 30.4375 * DAY) : null;

  // Month-to-date vs the month's budget, with the budget pro-rated to today so
  // day 8 of a $6,000 month compares against ~$1,550, not the full $6,000.
  const mtdTx = data.transactions.filter(matchProject(project)).filter((t) => monthKey(t.date) === currentMonth && t.date <= asOf && t.type === 'expense');
  const mtdSpend = sum(mtdTx, (t) => t.amount);
  const monthBudget = sum(data.budgets.filter(matchProject(project)).filter((b) => b.month === currentMonth && b.kind === 'expense'), (b) => b.amount);
  const dayOfMonth = Number(asOf.slice(8, 10));
  const mtdBudget = monthBudget * (dayOfMonth / daysInMonth(currentMonth));

  const ytdFrom = `${asOf.slice(0, 4)}-01`;
  const ytd = monthlySeries(data, { from: ytdFrom, to: currentMonth, project });

  const byProject = PROJECTS.map((g) => {
    const tx = data.transactions.filter((t) => t.project === g && t.type === 'expense' && t.date.slice(0, 4) === asOf.slice(0, 4) && t.date <= asOf);
    const budget = data.budgets.filter((b) => b.project === g && b.kind === 'expense' && b.month.slice(0, 4) === asOf.slice(0, 4) && b.month <= currentMonth);
    return { project: g, spend: round2(sum(tx, (t) => t.amount)), budget: round2(sum(budget, (b) => b.amount)) };
  });

  return {
    asOf,
    project: project || 'All',
    cashOnHand: cash,
    avgGrossBurn: round2(avgGrossBurn),
    avgNetBurn: round2(avgNetBurn),
    trailingMonths,
    runwayMonths: runwayMonths == null ? null : round2(runwayMonths),
    zeroCashDate,
    mtd: {
      month: currentMonth,
      spend: round2(mtdSpend),
      budgetToDate: round2(mtdBudget),
      monthBudget: round2(monthBudget),
      variance: round2(mtdSpend - mtdBudget),
    },
    ytd: {
      spend: round2(sum(ytd, (m) => m.expenses)),
      income: round2(sum(ytd, (m) => m.income)),
      financing: round2(sum(ytd, (m) => m.financing)),
      budget: round2(sum(ytd, (m) => m.budget)),
    },
    byProject,
  };
}

// ── Forward cash projection ─────────────────────────────────────────────────
// Planned spend per future month = that month's budget if one exists,
// otherwise the trailing average gross burn. Planned income comes only from
// income budget lines, never from guesses.
export function cashProjection(data, { asOf = todayISO(), months = 12 } = {}) {
  const summary = computeSummary(data, { asOf });
  const start = monthKey(asOf);
  let cash = summary.cashOnHand;
  const rows = [{ month: start, label: monthLabel(start), cash: round2(cash), plannedSpend: 0, plannedIncome: 0, source: 'actual' }];
  for (let i = 1; i <= months; i++) {
    const month = addMonths(start, i);
    const mb = data.budgets.filter((b) => b.month === month);
    const budgetSpend = sum(mb.filter((b) => b.kind === 'expense'), (b) => b.amount);
    const plannedIncome = sum(mb.filter((b) => b.kind === 'income'), (b) => b.amount);
    const plannedSpend = budgetSpend > 0 ? budgetSpend : summary.avgGrossBurn;
    cash = cash - plannedSpend + plannedIncome;
    rows.push({
      month,
      label: monthLabel(month),
      cash: round2(cash),
      plannedSpend: round2(plannedSpend),
      plannedIncome: round2(plannedIncome),
      source: budgetSpend > 0 ? 'budget' : 'trailing average',
    });
  }
  return rows;
}

// ── Budget vs actual ────────────────────────────────────────────────────────
export function varianceStatus(budget, actual) {
  if (budget <= 0) return actual > 0 ? 'unbudgeted' : 'none';
  const pct = actual / budget;
  if (pct > 1.1) return 'critical';
  if (pct > 1.0) return 'over';
  if (pct >= 0.9) return 'near';
  return 'good';
}

// Budget lines in the month containing `asOf` are pro-rated to date (day 8 of
// 31 → 8/31 of the line) unless prorate is false; future months count in full.
export function budgetVsActual(data, { from, to, groupBy = 'category', project, asOf = todayISO(), prorate = true } = {}) {
  const inRange = (m) => (!from || m >= from) && (!to || m <= to);
  const curMonth = monthKey(asOf);
  const curFrac = Number(asOf.slice(8, 10)) / daysInMonth(curMonth);
  const lineAmount = (b) => (prorate && b.month === curMonth ? b.amount * curFrac : b.amount);
  // Spend is counted through asOf only, matching the pro-rated budget.
  const tx = data.transactions.filter(matchProject(project)).filter((t) => t.type === 'expense' && inRange(monthKey(t.date)) && t.date <= asOf);
  const bg = data.budgets.filter(matchProject(project)).filter((b) => b.kind === 'expense' && inRange(b.month));
  const keyOf = (r) => (groupBy === 'project' ? r.project : groupBy === 'month' ? (r.month || monthKey(r.date)) : r.category);
  const keys = [...new Set([...tx.map(keyOf), ...bg.map(keyOf)])];
  const order = groupBy === 'project' ? PROJECTS : groupBy === 'category' ? EXPENSE_CATEGORIES : null;
  keys.sort((a, b) => (order ? order.indexOf(a) - order.indexOf(b) : a.localeCompare(b)));
  const rows = keys.map((key) => {
    const budget = sum(bg.filter((b) => keyOf(b) === key), lineAmount);
    const actual = sum(tx.filter((t) => keyOf(t) === key), (t) => t.amount);
    return {
      key,
      label: groupBy === 'month' ? monthLabel(key) : key,
      budget: round2(budget),
      actual: round2(actual),
      variance: round2(actual - budget),
      variancePct: budget > 0 ? round2(((actual - budget) / budget) * 100) : null,
      status: varianceStatus(budget, actual),
    };
  });
  const totals = {
    budget: round2(sum(rows, (r) => r.budget)),
    actual: round2(sum(rows, (r) => r.actual)),
  };
  totals.variance = round2(totals.actual - totals.budget);
  totals.status = varianceStatus(totals.budget, totals.actual);
  return { rows, totals };
}

// ── Pro-rated budget for an arbitrary date window (used for sprints) ────────
export function proratedBudget(budgets, start, end, project) {
  const s = parseDay(start);
  const e = parseDay(end);
  let total = 0;
  for (const b of budgets.filter(matchProject(project))) {
    if (b.kind !== 'expense') continue;
    const mStart = parseDay(`${b.month}-01`);
    const mEnd = mStart + (daysInMonth(b.month) - 1) * DAY;
    const overlap = Math.min(e, mEnd) - Math.max(s, mStart);
    if (overlap < 0) continue;
    const days = overlap / DAY + 1;
    total += b.amount * (days / daysInMonth(b.month));
  }
  return round2(total);
}

// ── Sprint cost — the contract the PM tracker's burn-down consumes ──────────
// Returns actual spend and pro-rated budget for the window, plus a daily
// cumulative series so the burn-down can plot "budget remaining" alongside
// "work remaining" on the same 0–100% scale.
export function sprintCost(data, { start, end, project, asOf = todayISO() }) {
  const s = parseDay(start);
  const e = parseDay(end);
  const budget = proratedBudget(data.budgets, start, end, project);
  const tx = data.transactions
    .filter(matchProject(project))
    .filter((t) => t.type === 'expense' && parseDay(t.date) >= s && parseDay(t.date) <= e);
  const totalDays = Math.round((e - s) / DAY) + 1;
  const asOfMs = parseDay(asOf);
  const daily = [];
  let cum = 0;
  for (let i = 0; i < totalDays; i++) {
    const day = toDay(s + i * DAY);
    cum += sum(tx.filter((t) => t.date === day), (t) => t.amount);
    const future = s + i * DAY > asOfMs;
    daily.push({
      date: day,
      spend: future ? null : round2(cum),
      plannedSpend: round2((budget * (i + 1)) / totalDays),
      budgetRemainingPct: future || budget <= 0 ? null : round2(Math.max(0, ((budget - cum) / budget) * 100)),
    });
  }
  const actual = round2(sum(tx, (t) => t.amount));
  // Pace: while a sprint is running, compare spend with the plan to date, not
  // the whole sprint budget — $738 of $1,734 on day 4 of 14 is running hot.
  const inProgress = asOfMs >= s && asOfMs < e;
  const elapsedDays = inProgress ? Math.round((asOfMs - s) / DAY) + 1 : totalDays;
  const plannedToDate = round2((budget * elapsedDays) / totalDays);
  const byCategory = EXPENSE_CATEGORIES.map((c) => ({ category: c, actual: round2(sum(tx.filter((t) => t.category === c), (t) => t.amount)) })).filter((r) => r.actual > 0);
  return {
    start: toDay(s),
    end: toDay(e),
    project: project || 'All',
    budget,
    actual,
    remaining: round2(budget - actual),
    inProgress,
    plannedToDate,
    status: varianceStatus(inProgress ? plannedToDate : budget, actual),
    finalStatus: varianceStatus(budget, actual),
    byCategory,
    daily,
  };
}

// ── Flat datasets for Prism ────────────────────────────────────────
export function datasets(data, name) {
  switch (name) {
    case 'transactions':
      return data.transactions.map((t) => ({ ...t, month: monthKey(t.date) }));
    case 'budgets':
      return data.budgets;
    case 'monthly':
      // Through the current month only; display-only fields left out.
      return monthlySeries(data, { to: monthKey(todayISO()) }).map(({ label, partial, budgetToDate, ...m }) => ({ ...m, partialMonth: partial ? 'yes' : 'no' })); // eslint-disable-line no-unused-vars
    case 'budget-vs-actual': {
      const months = [...new Set(data.budgets.map((b) => b.month).concat(data.transactions.map((t) => monthKey(t.date))))].sort();
      const rows = [];
      for (const month of months) {
        for (const project of PROJECTS) {
          const { rows: r } = budgetVsActual(data, { from: month, to: month, project, groupBy: 'category' });
          for (const x of r) rows.push({ month, project, category: x.key, budget: x.budget, actual: x.actual, variance: x.variance, status: x.status });
        }
      }
      return rows;
    }
    default:
      return null;
  }
}
export const DATASET_NAMES = ['transactions', 'budgets', 'monthly', 'budget-vs-actual'];

// ── CSV import (bank / card exports) ─────────────────────────────────────────
// Maps common header spellings onto the transaction shape. Negative amounts
// from bank exports are treated as expenses, positive as income, unless a
// type/category column says otherwise.
const HEADER_ALIASES = {
  date: ['date', 'transaction date', 'posted date', 'posting date'],
  amount: ['amount', 'value', 'total', 'debit', 'cost'],
  vendor: ['vendor', 'payee', 'merchant', 'name', 'counterparty'],
  description: ['description', 'memo', 'details', 'note', 'notes'],
  category: ['category', 'type of expense', 'account'],
  project: ['project', 'project', 'title'],
  type: ['type', 'direction', 'kind'],
};
export function mapCsvRows(rows) {
  if (!rows.length) return [];
  const headers = Object.keys(rows[0]);
  const find = (field) => headers.find((h) => HEADER_ALIASES[field].includes(h.trim().toLowerCase()));
  const col = Object.fromEntries(Object.keys(HEADER_ALIASES).map((f) => [f, find(f)]));
  // "-185.00", "($185.00)", "$-185" all mean −185.
  const parseAmt = (v) => {
    const s = String(v ?? '');
    const n = Number(s.replace(/[$,\s()\-]/g, ''));
    return /\(.*\)/.test(s) || s.includes('-') ? -n : n;
  };
  // Bank convention (signed amounts) if any row is negative; otherwise the
  // file is an expense report where every positive amount is a cost.
  const signed = col.amount && rows.some((r) => parseAmt(r[col.amount]) < 0);
  return rows
    .filter((r) => col.date && r[col.date] && col.amount && r[col.amount] !== '')
    .map((r, i) => {
      const raw = parseAmt(r[col.amount]);
      const explicitType = col.type ? String(r[col.type]).toLowerCase() : '';
      const type =
        explicitType.includes('income') || explicitType.includes('credit') || explicitType.includes('deposit')
          ? 'income'
          : explicitType.includes('expense') || explicitType.includes('debit')
            ? 'expense'
            : signed && raw > 0
              ? 'income'
              : 'expense';
      const d = new Date(r[col.date]);
      const date = Number.isNaN(d.getTime()) ? todayISO() : toDay(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
      return normalizeTransaction(
        {
          date,
          amount: Math.abs(raw),
          type: type,
          vendor: col.vendor ? r[col.vendor] : '',
          description: col.description ? r[col.description] : '',
          category: col.category ? r[col.category] : undefined,
          project: col.project ? r[col.project] : undefined,
        },
        i,
      );
    });
}
