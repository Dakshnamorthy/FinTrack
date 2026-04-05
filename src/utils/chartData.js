/* ─────────────────────────────────────────────
   Chart data-processing utilities
   Transform raw transactions into Recharts-ready
   data structures.
   ───────────────────────────────────────────── */

/* ── Colour palette for categories ── */
const CATEGORY_COLORS = [
  '#2dd4a8', '#5b8def', '#f0b429', '#ef6461',
  '#a78bfa', '#f472b6', '#34d399', '#60a5fa',
  '#fbbf24', '#fb7185', '#818cf8', '#636a78',
];

function colorForIndex(i) {
  return CATEGORY_COLORS[i % CATEGORY_COLORS.length];
}

/* ── Month key helpers ── */

/** '2026-03-28' → '2026-03' */
function monthKey(sortDate) {
  if (!sortDate || sortDate.length < 7) return null;
  return sortDate.slice(0, 7);
}

/** '2026-03' → 'Mar' (short label for chart axis) */
function shortMonthLabel(key) {
  if (!key) return '';
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const m = parseInt(key.slice(5, 7), 10);
  return `${months[m - 1] || '??'} '${key.slice(2, 4)}`;
}

/* ══════════════════════════════════════════════
   1. Monthly Income vs Expense (for Bar Chart)
   ══════════════════════════════════════════════ */

/**
 * Groups transactions by month and sums income / expense totals.
 * Returns sorted array:
 *   [{ month: "Mar '26", income: 4500, expense: 1200 }, …]
 */
export function getMonthlyIncomeExpense(transactions) {
  if (!transactions || transactions.length === 0) return [];

  const buckets = {};

  transactions.forEach((t) => {
    const mk = monthKey(t.sortDate);
    if (!mk) return;
    if (!buckets[mk]) buckets[mk] = { income: 0, expense: 0 };
    if (t.type === 'in') {
      buckets[mk].income += t.amount;
    } else {
      buckets[mk].expense += t.amount;
    }
  });

  return Object.keys(buckets)
    .sort()
    .map((mk) => ({
      month: shortMonthLabel(mk),
      monthKey: mk,
      income: Math.round(buckets[mk].income * 100) / 100,
      expense: Math.round(buckets[mk].expense * 100) / 100,
    }));
}

/* ══════════════════════════════════════════════
   2. Expense Trend over time (for Line Chart)
   ══════════════════════════════════════════════ */

/**
 * Returns cumulative monthly expense totals, sorted chronologically.
 *   [{ month: "Mar '26", expense: 1200 }, …]
 */
export function getExpenseTrend(transactions) {
  if (!transactions || transactions.length === 0) return [];

  const buckets = {};
  transactions.forEach((t) => {
    if (t.type !== 'out') return;
    const mk = monthKey(t.sortDate);
    if (!mk) return;
    buckets[mk] = (buckets[mk] || 0) + t.amount;
  });

  return Object.keys(buckets)
    .sort()
    .map((mk) => ({
      month: shortMonthLabel(mk),
      monthKey: mk,
      expense: Math.round(buckets[mk] * 100) / 100,
    }));
}

/* ══════════════════════════════════════════════
   3. Category Breakdown (for Pie Chart)
   ══════════════════════════════════════════════ */

/**
 * Returns expense amounts aggregated by category, with colours.
 *   [{ name: 'Housing', value: 1400, color: '#2dd4a8' }, …]
 */
export function getCategoryBreakdown(transactions) {
  if (!transactions || transactions.length === 0) return [];

  const map = {};
  transactions.forEach((t) => {
    if (t.type !== 'out') return;
    const cat = t.category || 'Uncategorised';
    map[cat] = (map[cat] || 0) + t.amount;
  });

  return Object.entries(map)
    .map(([name, value], i) => ({
      name,
      value: Math.round(value * 100) / 100,
      color: colorForIndex(i),
    }))
    .sort((a, b) => b.value - a.value);
}

/* ══════════════════════════════════════════════
   4. Weekly Spending Pattern (Admin)
   ══════════════════════════════════════════════ */

/**
 * Maps all global expenditures to standard days of the week.
 */
export function getWeeklySpendingPattern(transactions) {
  if (!transactions || transactions.length === 0) return [];
  
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const map = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
  
  transactions.forEach((t) => {
    if (t.type !== 'out' || !t.sortDate) return;
    const date = new Date(t.sortDate + 'T00:00:00');
    if (!isNaN(date.getDay())) {
      map[days[date.getDay()]] += t.amount;
    }
  });

  return days.map(d => ({
    day: d,
    amount: Math.round(map[d] * 100) / 100,
  }));
}
