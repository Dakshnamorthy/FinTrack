/* ─────────────────────────────────────────────
   Insight computation utilities
   All functions accept the full transactions array
   and return a structured result object.
   ───────────────────────────────────────────── */

/* ── Palette for category colouring (deterministic) ── */
const CATEGORY_COLORS = [
  '#2dd4a8', '#5b8def', '#f0b429', '#ef6461',
  '#a78bfa', '#f472b6', '#636a78', '#34d399',
  '#60a5fa', '#fbbf24', '#fb7185', '#818cf8',
];

function colorForIndex(i) {
  return CATEGORY_COLORS[i % CATEGORY_COLORS.length];
}

/* ── Helpers ── */

/** Month key from a sortDate string, e.g. '2026-03-28' → '2026-03' */
function monthKey(sortDate) {
  if (!sortDate || sortDate.length < 7) return null;
  return sortDate.slice(0, 7);
}

/** Pretty month label from '2026-03' → 'March 2026' */
function monthLabel(key) {
  if (!key) return '';
  const [y, m] = key.split('-');
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  return `${months[parseInt(m, 10) - 1] || '??'} ${y}`;
}

/** Pretty day label from '2026-03-28' → 'Mar 28, 2026' */
function dayLabel(sortDate) {
  if (!sortDate) return '';
  try {
    return new Date(sortDate + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
    });
  } catch {
    return sortDate;
  }
}

/* ══════════════════════════════════════════════
   1. Highest Spending Category
   ══════════════════════════════════════════════ */

/**
 * @returns {{ category, amount, pct, total, allCategories }|null}
 */
export function getHighestSpendingCategory(transactions) {
  const expenses = (transactions || []).filter((t) => t.type === 'out');
  if (expenses.length === 0) return null;

  const map = {};
  expenses.forEach((t) => {
    const cat = t.category || 'Uncategorised';
    map[cat] = (map[cat] || 0) + t.amount;
  });

  const entries = Object.entries(map)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const total = entries.reduce((s, e) => s + e.value, 0);
  const top = entries[0];
  const pct = total > 0 ? Math.round((top.value / total) * 100) : 0;

  // attach a colour to the top 3 for breakdown display
  const allCategories = entries.map((e, i) => ({
    ...e,
    pct: total > 0 ? Math.round((e.value / total) * 100) : 0,
    color: colorForIndex(i),
  }));

  return {
    category: top.name,
    amount: top.value,
    pct,
    total,
    allCategories,
  };
}

/* ══════════════════════════════════════════════
   2. Monthly Expense Comparison
   ══════════════════════════════════════════════ */

/**
 * Compares the most recent month's expenses to the one before it.
 * @returns {{ currentMonth, currentExpenses, prevMonth, prevExpenses, diff, pct, increased }|null}
 */
export function getMonthlyComparison(transactions) {
  const expenses = (transactions || []).filter((t) => t.type === 'out' && t.sortDate);
  if (expenses.length === 0) return null;

  // bucket by month
  const buckets = {};
  expenses.forEach((t) => {
    const mk = monthKey(t.sortDate);
    if (!mk) return;
    buckets[mk] = (buckets[mk] || 0) + t.amount;
  });

  const sortedMonths = Object.keys(buckets).sort();
  if (sortedMonths.length < 1) return null;

  const currentMK = sortedMonths[sortedMonths.length - 1];
  const prevMK = sortedMonths.length >= 2 ? sortedMonths[sortedMonths.length - 2] : null;

  const currentExpenses = buckets[currentMK];
  const prevExpenses = prevMK ? buckets[prevMK] : 0;

  // Division-by-zero guard
  const diff = currentExpenses - prevExpenses;
  const pct = prevExpenses > 0
    ? Math.round((diff / prevExpenses) * 100)
    : (currentExpenses > 0 ? 100 : 0);

  return {
    currentMonth: monthLabel(currentMK),
    currentMonthKey: currentMK,
    currentExpenses,
    prevMonth: prevMK ? monthLabel(prevMK) : null,
    prevExpenses,
    diff,
    pct,
    increased: diff > 0,
  };
}

/* ══════════════════════════════════════════════
   3. Income vs Expense
   ══════════════════════════════════════════════ */

/**
 * Overall snapshot: total income vs total expenses, savings rate.
 * @returns {{ income, expenses, balance, savingsRate, overspending }|null}
 */
export function getIncomeVsExpense(transactions) {
  if (!transactions || transactions.length === 0) return null;

  const income = transactions
    .filter((t) => t.type === 'in')
    .reduce((s, t) => s + t.amount, 0);

  const expenses = transactions
    .filter((t) => t.type === 'out')
    .reduce((s, t) => s + t.amount, 0);

  const balance = income - expenses;
  // Avoid division by zero
  const savingsRate = income > 0 ? Math.round((balance / income) * 100) : (expenses > 0 ? -100 : 0);
  const overspending = balance < 0;

  return { income, expenses, balance, savingsRate, overspending };
}

/* ══════════════════════════════════════════════
   4. Top Spending Day
   ══════════════════════════════════════════════ */

/**
 * Identifies the single calendar day with the highest total expenses.
 * @returns {{ date, label, amount, count }|null}
 */
export function getTopSpendingDay(transactions) {
  const expenses = (transactions || []).filter((t) => t.type === 'out' && t.sortDate);
  if (expenses.length === 0) return null;

  const buckets = {};
  const counts = {};
  expenses.forEach((t) => {
    buckets[t.sortDate] = (buckets[t.sortDate] || 0) + t.amount;
    counts[t.sortDate] = (counts[t.sortDate] || 0) + 1;
  });

  const sorted = Object.entries(buckets).sort((a, b) => b[1] - a[1]);
  const [topDate, topAmount] = sorted[0];

  return {
    date: topDate,
    label: dayLabel(topDate),
    amount: topAmount,
    count: counts[topDate],
  };
}
