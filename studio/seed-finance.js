// Demo data so every screen renders before real numbers are entered.
// It is flagged `demo: true`; the UI shows a banner and "Clear demo data"
// wipes it in one click. Deterministic (seeded) so screenshots stay stable.

import { PROJECTS, addMonths, daysInMonth, normalizeBudget, normalizeTransaction, todayISO } from './finance.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const PLAN = {
  // monthly budget per category, per project (USD)
  'Ember Coast': { 'Software & Tools': 420, 'Contractors': 1800, 'Design & Content': 900, Marketing: 600, 'Cloud & Hosting': 120 },
  'Deepwell': { 'Software & Tools': 260, 'Contractors': 1100, 'Design & Content': 700, Marketing: 250, 'Cloud & Hosting': 80 },
  'Closing Shift': { 'Software & Tools': 180, 'Contractors': 650, 'Design & Content': 400, Marketing: 150 },
  Shared: { 'Software & Tools': 540, 'Legal & Admin': 450, 'Cloud & Hosting': 160, Hardware: 300, 'Events & Travel': 250 },
};

const VENDORS = {
  'Software & Tools': ['Figma', 'Linear', 'JetBrains', 'GitHub', 'Notion', 'Slack'],
  'Contractors': ['QA contractor', 'Fractional designer', 'Animation contractor', 'Composer (contract)'],
  'Design & Content': ['Icon library', 'Stock photos', 'Font license', 'Video editor'],
  Marketing: ['Reddit Ads', 'Google Ads', 'Festival booth ads', 'Content agency'],
  'Legal & Admin': ['Law firm', 'Registered agent', 'Accountant', 'DocuSign'],
  Hardware: ['Laptops', 'Monitors', 'Test devices'],
  'Cloud & Hosting': ['Vercel', 'AWS', 'Datadog', 'Build servers'],
  'Events & Travel': ['Conference booth', 'Travel', 'Team offsite'],
};

export function buildSeed(asOf = todayISO()) {
  const r = rng(808);
  const thisMonth = asOf.slice(0, 7);
  const firstMonth = addMonths(thisMonth, -9);
  const lastBudgetMonth = addMonths(thisMonth, 5);
  const budgets = [];
  const transactions = [];
  let n = 0;

  for (let m = firstMonth; m <= lastBudgetMonth; m = addMonths(m, 1)) {
    for (const project of PROJECTS) {
      for (const [category, amount] of Object.entries(PLAN[project])) {
        budgets.push(normalizeBudget({ id: `bg_${n++}`, month: m, project, category, amount }));
      }
    }
    // Spend: only for months up to today
    if (m > thisMonth) continue;
    const lastDay = m === thisMonth ? Number(asOf.slice(8, 10)) : daysInMonth(m);
    for (const project of PROJECTS) {
      for (const [category, amount] of Object.entries(PLAN[project])) {
        // Drift: marketing ramps up, contract work runs a bit hot on Ember Coast
        const drift = category === 'Marketing' ? 0.85 + r() * 0.5 : project === 'Ember Coast' && category === 'Contractors' ? 1.0 + r() * 0.25 : 0.7 + r() * 0.45;
        const target = amount * drift * (lastDay / daysInMonth(m));
        const pieces = 1 + Math.floor(r() * 3);
        for (let p = 0; p < pieces; p++) {
          const day = String(1 + Math.floor(r() * lastDay)).padStart(2, '0');
          const list = VENDORS[category];
          transactions.push(
            normalizeTransaction({
              id: `tx_${n++}`,
              date: `${m}-${day}`,
              type: 'expense',
              project,
              category,
              vendor: list[Math.floor(r() * list.length)],
              description: `${category} — ${project}`,
              amount: Math.round(target / pieces),
            }),
          );
        }
      }
    }
  }

  // Income: customer revenue (monthly) and an investor tranche
  for (let i = 9; i >= 1; i--) {
    transactions.push(normalizeTransaction({ id: `tx_${n++}`, date: `${addMonths(thisMonth, -i)}-05`, type: 'income', project: 'Deepwell', category: 'Revenue', vendor: 'Store payout', description: 'Early access sales (net of fees)', amount: Math.round(1400 + (9 - i) * 260 + r() * 300) }));
  }
  transactions.push(normalizeTransaction({ id: `tx_${n++}`, date: `${addMonths(thisMonth, -3)}-02`, type: 'income', project: 'Shared', category: 'Investment', vendor: 'Angel investor', description: 'Tranche 1', amount: 25000 }));
  budgets.push(normalizeBudget({ id: `bg_${n++}`, month: addMonths(thisMonth, 3), project: 'Shared', category: 'Investment', kind: 'income', amount: 25000 }));

  transactions.sort((a, b) => a.date.localeCompare(b.date));

  // Two-week sprints ending with the one in progress today.
  const DAY = 86400000;
  const t = Date.UTC(+asOf.slice(0, 4), +asOf.slice(5, 7) - 1, +asOf.slice(8, 10));
  const monday = t - ((new Date(t).getUTCDay() + 6) % 7) * DAY;
  const sprints = [];
  for (let i = 0; i < 6; i++) {
    const start = monday - i * 14 * DAY;
    sprints.push({
      id: `demo-sprint-${24 - i}`,
      name: `Sprint ${24 - i}`,
      start: new Date(start).toISOString().slice(0, 10),
      end: new Date(start + 13 * DAY).toISOString().slice(0, 10),
      project: 'Ember Coast',
      source: 'demo',
    });
  }

  return {
    sprints,
    demo: true,
    settings: { cashOnHand: 128000, cashAsOf: `${firstMonth}-01`, currency: 'USD', company: 'Lantern Row Games' },
    budgets,
    transactions,
    updatedAt: new Date().toISOString(),
  };
}
