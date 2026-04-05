import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell, Legend,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  getMonthlyIncomeExpense,
  getExpenseTrend,
  getCategoryBreakdown,
  getWeeklySpendingPattern,
} from '../utils/chartData';
import '../styles/pages.css';

/* ── SVG icons for stat cards ── */
const icons = {
  wallet: (
    <svg viewBox="0 0 24 24">
      <path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5z" />
      <path d="M16 12h.01" />
    </svg>
  ),
  arrowUp: (
    <svg viewBox="0 0 24 24">
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </svg>
  ),
  arrowDown: (
    <svg viewBox="0 0 24 24">
      <line x1="12" y1="5" x2="12" y2="19" />
      <polyline points="19 12 12 19 5 12" />
    </svg>
  ),
  savings: (
    <svg viewBox="0 0 24 24">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
};

/* ── Shared chart helpers ── */
const DOLLAR_FMT = (v) => `$${(v / 1000).toFixed(v >= 1000 ? 0 : 1)}k`;
const FULL_DOLLAR = (v) => `$${v.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

/** Read a CSS custom property value from :root */
function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/* ── Multi-value tooltip (bar & line charts) ── */
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <span className="chart-tooltip__label">{label}</span>
      {payload.map((p, i) => (
        <span key={i} className="chart-tooltip__value" style={{ color: p.color }}>
          {p.name}: {FULL_DOLLAR(p.value)}
        </span>
      ))}
    </div>
  );
}

/* ── Pie tooltip ── */
function PieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="chart-tooltip">
      <span className="chart-tooltip__label">{d.name}</span>
      <span className="chart-tooltip__value">{FULL_DOLLAR(d.value)}</span>
    </div>
  );
}

/* ── Empty state placeholder ── */
function EmptyChart({ message }) {
  return (
    <div className="chart-empty">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" strokeWidth="1.2"
           strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <span>{message || 'No data available'}</span>
    </div>
  );
}

/* ════════════════════════════════════════════════════
   Dashboard Component
   ════════════════════════════════════════════════════ */

function Dashboard() {
  const { computed, transactions, theme, isAdmin } = useApp();

  /* ── Theme-responsive chart colours ── */
  const chartColors = useMemo(() => ({
    grid: cssVar('--chart-grid') || 'rgba(255,255,255,0.04)',
    axis: cssVar('--chart-axis') || '#636a78',
    dotStroke: cssVar('--bg-root') || '#111214',
  }), [theme]); // re-compute when theme changes

  const axisTick = useMemo(() => ({ fill: chartColors.axis, fontSize: 11 }), [chartColors.axis]);

  /* ── Compute chart data from live transactions ── */
  const monthlyIE = useMemo(() => getMonthlyIncomeExpense(transactions), [transactions]);
  const expenseTrend = useMemo(() => getExpenseTrend(transactions), [transactions]);
  const categoryPie = useMemo(() => getCategoryBreakdown(transactions), [transactions]);

  /* ── Stat cards ── */
  const savingsRate = computed.totalIncome > 0
    ? Math.round(((computed.totalIncome - computed.totalExpenses) / computed.totalIncome) * 100)
    : 0;

  const cards = [
    {
      label: 'Total Balance',
      value: `$${computed.totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      icon: icons.wallet,
      color: 'teal',
    },
    {
      label: 'Total Income',
      value: `$${computed.totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      icon: icons.arrowUp,
      color: 'blue',
    },
    {
      label: 'Total Expenses',
      value: `$${computed.totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      icon: icons.arrowDown,
      color: 'red',
    },
    {
      label: 'Savings Rate',
      value: `${savingsRate}%`,
      icon: icons.savings,
      color: savingsRate >= 30 ? 'teal' : 'amber',
    },
  ];

  /* ── Admin-only Analytics ── */
  const weeklyPattern = useMemo(() => {
    return isAdmin ? getWeeklySpendingPattern(transactions) : [];
  }, [isAdmin, transactions]);

  const adminStats = useMemo(() => {
    if (!isAdmin) return null;
    const expenses = transactions.filter(t => t.type === 'out');
    const highestSingle = expenses.length > 0 ? Math.max(...expenses.map(t => t.amount)) : 0;
    
    // Compute simple average daily
    const uniqueDays = new Set(expenses.map(t => t.sortDate)).size;
    const avgDaily = uniqueDays > 0 ? computed.totalExpenses / uniqueDays : 0;

    return {
      txCount: transactions.length,
      highestSingle,
      avgDaily
    };
  }, [isAdmin, transactions, computed.totalExpenses]);

  const recentTx = transactions.slice(0, 5);

  return (
    <div className="page">
      <div className="page__heading">
        <h2>Dashboard</h2>
        <p>Your financial overview at a glance.</p>
      </div>

      {/* ── Summary cards (4-col) ── */}
      <div className="stats">
        {cards.map((c, i) => (
          <div className="stat stat--shadow" key={i}>
            <div className={`stat__icon stat__icon--${c.color}`}>{c.icon}</div>
            <div className="stat__label">{c.label}</div>
            <div className="stat__value">{c.value}</div>
          </div>
        ))}
      </div>

      {isAdmin && adminStats && (
        <div className="stats stats--three" style={{ marginTop: 'var(--sp-4)', marginBottom: 'var(--sp-6)' }}>
          <div className="stat stat--shadow" style={{ borderTop: '2px solid var(--blue)' }}>
            <div className="stat__label">Total Transactions Count</div>
            <div className="stat__value">{adminStats.txCount}</div>
          </div>
          <div className="stat stat--shadow" style={{ borderTop: '2px solid var(--amber)' }}>
            <div className="stat__label">Average Expense / Day</div>
            <div className="stat__value">${adminStats.avgDaily.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
          </div>
          <div className="stat stat--shadow" style={{ borderTop: '2px solid var(--red)' }}>
            <div className="stat__label">Highest Single Expense</div>
            <div className="stat__value">${adminStats.highestSingle.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────
          ROW 1: Income vs Expense Bar + Expense Trend Line
          ───────────────────────────────────────── */}
      <div className="charts-row">
        {/* A) Income vs Expense Bar Chart */}
        <div className="card card--shadow chart-card">
          <div className="card__head">
            <span className="card__title">Income vs Expenses</span>
            <span className="card__badge">By month</span>
          </div>
          <div className="chart-wrap">
            {monthlyIE.length === 0 ? (
              <EmptyChart message="No transactions yet" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={monthlyIE} margin={{ top: 8, right: 16, left: 0, bottom: 0 }} barGap={4}>
                  <defs>
                    <linearGradient id="barIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#5b8def" stopOpacity={0.9} />
                      <stop offset="100%" stopColor="#5b8def" stopOpacity={0.4} />
                    </linearGradient>
                    <linearGradient id="barExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ef6461" stopOpacity={0.9} />
                      <stop offset="100%" stopColor="#ef6461" stopOpacity={0.4} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={chartColors.grid} vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={axisTick} />
                  <YAxis axisLine={false} tickLine={false} tick={axisTick} tickFormatter={DOLLAR_FMT} width={48} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                  <Legend
                    iconType="circle" iconSize={8}
                    formatter={(value) => <span style={{ color: '#a1a7b4', fontSize: '0.75rem' }}>{value}</span>}
                  />
                  <Bar dataKey="income" name="Income" fill="url(#barIncome)" radius={[4, 4, 0, 0]} maxBarSize={36} />
                  <Bar dataKey="expense" name="Expense" fill="url(#barExpense)" radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* B) Monthly Expense Trend Line Chart */}
        <div className="card card--shadow chart-card">
          <div className="card__head">
            <span className="card__title">Expense Trend</span>
            <span className="card__badge">Monthly</span>
          </div>
          <div className="chart-wrap">
            {expenseTrend.length === 0 ? (
              <EmptyChart message="No expense data yet" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={expenseTrend} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="expLineGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ef6461" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#ef6461" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={chartColors.grid} vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={axisTick} />
                  <YAxis axisLine={false} tickLine={false} tick={axisTick} tickFormatter={DOLLAR_FMT} width={48} />
                  <Tooltip content={<ChartTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="expense"
                    name="Expenses"
                    stroke="#ef6461"
                    strokeWidth={2.5}
                    dot={expenseTrend.length <= 1}
                    activeDot={{ r: 5, fill: '#ef6461', stroke: chartColors.dotStroke, strokeWidth: 2 }}
                    fill="url(#expLineGrad)"
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────
          ROW 2: Category Pie + Recent Transactions
          ───────────────────────────────────────── */}
      <div className="charts-row">
        {/* C) Category Breakdown Pie Chart */}
        <div className="card card--shadow chart-card">
          <div className="card__head">
            <span className="card__title">Spending by Category</span>
            <span className="card__badge">{categoryPie.length} categories</span>
          </div>
          <div className="chart-wrap chart-wrap--pie">
            {categoryPie.length === 0 ? (
              <EmptyChart message="No expense data yet" />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryPie}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                    animationBegin={0}
                    animationDuration={800}
                  >
                    {categoryPie.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => (
                      <span style={{ color: '#a1a7b4', fontSize: '0.75rem' }}>{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Recent Transactions mini table */}
        <div className="card card--shadow chart-card">
          <div className="card__head">
            <span className="card__title">Recent Transactions</span>
            <span className="card__badge">Last 5</span>
          </div>
          {recentTx.length === 0 ? (
            <EmptyChart message="No transactions yet" />
          ) : (
            <div className="tbl-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTx.map((t) => (
                    <tr key={t.id}>
                      <td style={{ color: 'var(--text-1)', fontWeight: 500 }}>{t.name}</td>
                      <td>{t.category}</td>
                      <td>{t.date}</td>
                      <td className={`amt amt--${t.type}`}>
                        {t.type === 'in' ? '+' : '-'}${t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td>
                        <span className={`badge badge--${t.status}`}>
                          {t.status === 'ok' ? 'Completed' : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ─────────────────────────────────────────
          ROW 3: Admin Weekly Spending
          ───────────────────────────────────────── */}
      {isAdmin && (
        <div className="charts-row" style={{ marginTop: 'var(--sp-6)' }}>
          <div className="card card--shadow chart-card" style={{ gridColumn: '1 / -1' }}>
            <div className="card__head">
              <span className="card__title">Weekly Spending Pattern</span>
              <span className="card__badge badge--admin">Admin Only</span>
            </div>
            <div className="chart-wrap">
              {weeklyPattern.length === 0 ? (
                <EmptyChart message="No expense data yet" />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={weeklyPattern} margin={{ top: 8, right: 16, left: 0, bottom: 0 }} barGap={4}>
                    <defs>
                      <linearGradient id="barWeekly" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f0b429" stopOpacity={0.9} />
                        <stop offset="100%" stopColor="#f0b429" stopOpacity={0.4} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke={chartColors.grid} vertical={false} />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={axisTick} />
                    <YAxis axisLine={false} tickLine={false} tick={axisTick} tickFormatter={DOLLAR_FMT} width={48} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                    <Bar dataKey="amount" name="Expense" fill="url(#barWeekly)" radius={[4, 4, 0, 0]} maxBarSize={48} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Dashboard;
