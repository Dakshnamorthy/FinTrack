import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  getHighestSpendingCategory,
  getMonthlyComparison,
  getIncomeVsExpense,
  getTopSpendingDay,
} from '../utils/insights';
import '../styles/pages.css';

/* ── SVG icons ── */
const icons = {
  crown: (
    <svg viewBox="0 0 24 24">
      <path d="M2 20h20" />
      <path d="M4 20V10l4 4 4-8 4 8 4-4v10" />
    </svg>
  ),
  compare: (
    <svg viewBox="0 0 24 24">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  ),
  bulb: (
    <svg viewBox="0 0 24 24">
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />
    </svg>
  ),
  trend: (
    <svg viewBox="0 0 24 24">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  wallet: (
    <svg viewBox="0 0 24 24">
      <path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5z" />
      <path d="M16 12h.01" />
    </svg>
  ),
  calendar: (
    <svg viewBox="0 0 24 24">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  alert: (
    <svg viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
};

/* ── "Not enough data" empty-state card ── */
function EmptyCard({ title, icon }) {
  return (
    <div className="insight insight--shadow insight--empty">
      <div className="insight__icon insight__icon--muted">{icon}</div>
      <h3>{title}</h3>
      <div className="insight__metric">
        <span className="insight__metric-value insight__metric-value--muted">—</span>
        <span className="insight__metric-label">Not enough data</span>
      </div>
      <p>Add more transactions to unlock this insight.</p>
    </div>
  );
}

function Insights() {
  const { transactions } = useApp();

  /* ── Compute all insights dynamically ── */
  const cards = useMemo(() => {
    const results = [];

    /* ─── 1. Highest Spending Category ─── */
    const topCat = getHighestSpendingCategory(transactions);
    if (topCat) {
      const top3 = topCat.allCategories.slice(0, 3);
      results.push({
        key: 'top-cat',
        icon: icons.crown,
        color: 'teal',
        title: 'Highest Spending Category',
        metric: `$${topCat.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
        metricLabel: topCat.category,
        desc: `You spent the most on ${topCat.category} — it accounts for ${topCat.pct}% of your total spending ($${topCat.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}).`,
        bar: { label: 'Share of Total', value: topCat.pct, fill: 'teal' },
        breakdown: top3.map((c) => ({
          name: c.name,
          value: c.value,
          pct: c.pct,
          color: c.color,
        })),
      });
    } else {
      results.push({ key: 'top-cat-empty', empty: true, title: 'Highest Spending Category', icon: icons.crown });
    }

    /* ─── 2. Monthly Expense Comparison ─── */
    const monthly = getMonthlyComparison(transactions);
    if (monthly && monthly.prevMonth) {
      const { increased, diff, pct, currentMonth, currentExpenses, prevMonth, prevExpenses } = monthly;
      results.push({
        key: 'monthly',
        icon: icons.compare,
        color: increased ? 'red' : 'teal',
        title: 'Monthly Expense Trend',
        metric: `${increased ? '+' : '-'}$${Math.abs(diff).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
        metricLabel: increased ? 'more than last month' : 'less than last month',
        desc: increased
          ? `Expenses increased by ${Math.abs(pct)}% in ${currentMonth} ($${currentExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}) compared to ${prevMonth} ($${prevExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}).`
          : `Great news! Expenses decreased by ${Math.abs(pct)}% in ${currentMonth} ($${currentExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}) compared to ${prevMonth} ($${prevExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}).`,
        bar: {
          label: `${currentMonth} vs ${prevMonth}`,
          value: Math.min(100, prevExpenses > 0 ? Math.round((currentExpenses / prevExpenses) * 100) : 100),
          fill: increased ? 'red' : 'teal',
        },
      });
    } else if (monthly) {
      // Only one month of data
      results.push({
        key: 'monthly-single',
        icon: icons.compare,
        color: 'blue',
        title: 'Monthly Expense Trend',
        metric: `$${monthly.currentExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
        metricLabel: monthly.currentMonth,
        desc: `You have expenses from ${monthly.currentMonth} only. Add transactions from another month to see a comparison.`,
        bar: null,
      });
    } else {
      results.push({ key: 'monthly-empty', empty: true, title: 'Monthly Expense Trend', icon: icons.compare });
    }

    /* ─── 3. Income vs Expense ─── */
    const ive = getIncomeVsExpense(transactions);
    if (ive) {
      const { income, expenses, balance, savingsRate, overspending } = ive;
      const color = overspending ? 'red' : (savingsRate >= 30 ? 'teal' : 'amber');
      results.push({
        key: 'ive',
        icon: icons.wallet,
        color,
        title: overspending ? 'Overspending Alert' : 'Income vs Expenses',
        metric: `${savingsRate >= 0 ? '' : ''}${savingsRate}%`,
        metricLabel: overspending ? 'over budget' : 'savings rate',
        desc: overspending
          ? `You're spending $${Math.abs(balance).toLocaleString(undefined, { minimumFractionDigits: 2 })} more than you earn ($${income.toLocaleString(undefined, { minimumFractionDigits: 2 })} income vs $${expenses.toLocaleString(undefined, { minimumFractionDigits: 2 })} expenses). Consider cutting non-essential spending.`
          : savingsRate >= 30
            ? `You're saving $${balance.toLocaleString(undefined, { minimumFractionDigits: 2 })} — that's ${savingsRate}% of your income. You're exceeding the recommended 30% target!`
            : `You're saving $${balance.toLocaleString(undefined, { minimumFractionDigits: 2 })} — that's ${savingsRate}% of your income. Try to reach the recommended 30% savings target.`,
        bar: {
          label: overspending ? 'Budget Status' : 'Savings Target (30%)',
          value: overspending ? 100 : Math.min(100, Math.round((savingsRate / 30) * 100)),
          fill: color,
        },
      });
    } else {
      results.push({ key: 'ive-empty', empty: true, title: 'Income vs Expenses', icon: icons.wallet });
    }

    /* ─── 4. Top Spending Day ─── */
    const topDay = getTopSpendingDay(transactions);
    if (topDay) {
      const totalExpenses = (transactions || [])
        .filter((t) => t.type === 'out')
        .reduce((s, t) => s + t.amount, 0);
      const dayPct = totalExpenses > 0 ? Math.round((topDay.amount / totalExpenses) * 100) : 0;

      results.push({
        key: 'top-day',
        icon: icons.calendar,
        color: 'amber',
        title: 'Top Spending Day',
        metric: `$${topDay.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
        metricLabel: topDay.label,
        desc: `Your biggest spending day was ${topDay.label} with ${topDay.count} transaction${topDay.count !== 1 ? 's' : ''} totalling $${topDay.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} (${dayPct}% of all expenses).`,
        bar: { label: 'Share of All Expenses', value: dayPct, fill: 'amber' },
      });
    } else {
      results.push({ key: 'top-day-empty', empty: true, title: 'Top Spending Day', icon: icons.calendar });
    }

    /* ─── 5. Quick ratio card ─── */
    if (ive && ive.income > 0) {
      const ratio = (ive.expenses / ive.income).toFixed(2);
      const healthy = Number(ratio) <= 0.7;
      results.push({
        key: 'ratio',
        icon: icons.trend,
        color: healthy ? 'teal' : 'red',
        title: 'Expense-to-Income Ratio',
        metric: `${ratio}x`,
        metricLabel: healthy ? 'healthy' : 'needs attention',
        desc: healthy
          ? `For every $1 earned, you spend $${ratio}. A ratio under 0.70 is considered excellent.`
          : `For every $1 earned, you spend $${ratio}. Aim to bring this below 0.70 for a healthier budget.`,
        bar: { label: 'Target ≤ 0.70', value: Math.min(100, Math.round(Number(ratio) / 0.7 * 100)), fill: healthy ? 'teal' : 'red' },
      });
    }

    /* ─── 6. Top 3 Expense Categories breakdown ─── */
    if (topCat && topCat.allCategories.length >= 3) {
      const top3 = topCat.allCategories.slice(0, 3);
      const top3Total = top3.reduce((s, c) => s + c.value, 0);
      const top3Pct = topCat.total > 0 ? Math.round((top3Total / topCat.total) * 100) : 0;

      results.push({
        key: 'top3',
        icon: icons.alert,
        color: 'red',
        title: 'Top 3 Expense Categories',
        metric: `$${top3Total.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
        metricLabel: `${top3Pct}% of total`,
        desc: `${top3.map((c) => `${c.name} ($${c.value.toLocaleString(undefined, { minimumFractionDigits: 2 })})`).join(', ')} make up the majority of your spending.`,
        bar: null,
        breakdown: top3.map((c) => ({
          name: c.name,
          value: c.value,
          pct: c.pct,
          color: c.color,
        })),
      });
    }

    return results;
  }, [transactions]);

  return (
    <div className="page">
      <div className="page__heading">
        <h2>Insights</h2>
        <p>Dynamically computed analysis of your spending and income patterns.</p>
      </div>

      <div className="insights">
        {cards.map((it) =>
          it.empty ? (
            <EmptyCard key={it.key} title={it.title} icon={it.icon} />
          ) : (
            <div className={`insight insight--shadow${it.color === 'red' ? ' insight--warn' : ''}`} key={it.key}>
              <div className={`insight__icon insight__icon--${it.color}`}>{it.icon}</div>
              <h3>{it.title}</h3>

              <div className="insight__metric">
                <span className={`insight__metric-value insight__metric-value--${it.color}`}>
                  {it.metric}
                </span>
                <span className="insight__metric-label">{it.metricLabel}</span>
              </div>

              <p>{it.desc}</p>

              {it.bar && (
                <div className="progress">
                  <div className="progress__meta">
                    <span>{it.bar.label}</span>
                    <span>{it.bar.value}%</span>
                  </div>
                  <div className="progress__track">
                    <div
                      className={`progress__fill progress__fill--${it.bar.fill}`}
                      style={{ width: `${it.bar.value}%` }}
                    />
                  </div>
                </div>
              )}

              {it.breakdown && (
                <div className="insight__breakdown">
                  {it.breakdown.map((b, j) => (
                    <div className="breakdown-row" key={j}>
                      <span className="breakdown-row__dot" style={{ background: b.color }} />
                      <span className="breakdown-row__name">{b.name}</span>
                      <span className="breakdown-row__val">
                        ${b.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                      <span className="breakdown-row__pct">{b.pct}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default Insights;
