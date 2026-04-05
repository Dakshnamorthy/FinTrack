/* ── Balance trend (monthly, last 12 months) ── */
export const balanceHistory = [
  { month: 'May',  balance: 32400 },
  { month: 'Jun',  balance: 33800 },
  { month: 'Jul',  balance: 35100 },
  { month: 'Aug',  balance: 34200 },
  { month: 'Sep',  balance: 36700 },
  { month: 'Oct',  balance: 38500 },
  { month: 'Nov',  balance: 39200 },
  { month: 'Dec',  balance: 41000 },
  { month: 'Jan',  balance: 42800 },
  { month: 'Feb',  balance: 44500 },
  { month: 'Mar',  balance: 46100 },
  { month: 'Apr',  balance: 48562 },
];

/* ── Category spending breakdown ── */
export const categorySpending = [
  { name: 'Housing',        value: 1400, color: '#2dd4a8' },
  { name: 'Food & Dining',  value: 620,  color: '#5b8def' },
  { name: 'Transport',      value: 340,  color: '#f0b429' },
  { name: 'Entertainment',  value: 210,  color: '#ef6461' },
  { name: 'Utilities',      value: 280,  color: '#a78bfa' },
  { name: 'Health',         value: 190,  color: '#f472b6' },
  { name: 'Other',          value: 380,  color: '#636a78' },
];

/* ── Transaction records ── */
export const transactions = [
  { id: 1,  name: 'Salary Deposit',        category: 'Income',        date: 'Apr 1, 2026',  sortDate: '2026-04-01', amount: 4500,    type: 'in',  status: 'ok' },
  { id: 2,  name: 'Netflix Subscription',   category: 'Entertainment', date: 'Mar 31, 2026', sortDate: '2026-03-31', amount: 15.99,   type: 'out', status: 'ok' },
  { id: 3,  name: 'Freelance Payment',      category: 'Income',        date: 'Mar 30, 2026', sortDate: '2026-03-30', amount: 1200,    type: 'in',  status: 'wait' },
  { id: 4,  name: 'Grocery Store',          category: 'Food & Dining', date: 'Mar 29, 2026', sortDate: '2026-03-29', amount: 86.45,   type: 'out', status: 'ok' },
  { id: 5,  name: 'Electric Bill',          category: 'Utilities',     date: 'Mar 28, 2026', sortDate: '2026-03-28', amount: 124,     type: 'out', status: 'ok' },
  { id: 6,  name: 'Gym Membership',         category: 'Health',        date: 'Mar 27, 2026', sortDate: '2026-03-27', amount: 49.99,   type: 'out', status: 'ok' },
  { id: 7,  name: 'Dividend Income',        category: 'Income',        date: 'Mar 26, 2026', sortDate: '2026-03-26', amount: 320,     type: 'in',  status: 'ok' },
  { id: 8,  name: 'Restaurant Dinner',      category: 'Food & Dining', date: 'Mar 25, 2026', sortDate: '2026-03-25', amount: 62.30,   type: 'out', status: 'ok' },
  { id: 9,  name: 'Gas Station',            category: 'Transport',     date: 'Mar 24, 2026', sortDate: '2026-03-24', amount: 45,      type: 'out', status: 'ok' },
  { id: 10, name: 'Client Invoice',         category: 'Income',        date: 'Mar 23, 2026', sortDate: '2026-03-23', amount: 2800,    type: 'in',  status: 'wait' },
  { id: 11, name: 'Rent Payment',           category: 'Housing',       date: 'Mar 22, 2026', sortDate: '2026-03-22', amount: 1400,    type: 'out', status: 'ok' },
  { id: 12, name: 'Consulting Fee',         category: 'Income',        date: 'Mar 20, 2026', sortDate: '2026-03-20', amount: 950,     type: 'in',  status: 'ok' },
  { id: 13, name: 'Spotify Premium',        category: 'Entertainment', date: 'Mar 19, 2026', sortDate: '2026-03-19', amount: 9.99,    type: 'out', status: 'ok' },
  { id: 14, name: 'Uber Ride',              category: 'Transport',     date: 'Mar 18, 2026', sortDate: '2026-03-18', amount: 23.50,   type: 'out', status: 'ok' },
  { id: 15, name: 'Water Bill',             category: 'Utilities',     date: 'Mar 17, 2026', sortDate: '2026-03-17', amount: 42,      type: 'out', status: 'ok' },
  { id: 16, name: 'Bonus Payout',           category: 'Income',        date: 'Mar 15, 2026', sortDate: '2026-03-15', amount: 1500,    type: 'in',  status: 'ok' },
  { id: 17, name: 'Coffee Shop',            category: 'Food & Dining', date: 'Mar 14, 2026', sortDate: '2026-03-14', amount: 18.75,   type: 'out', status: 'ok' },
  { id: 18, name: 'Health Insurance',       category: 'Health',        date: 'Mar 12, 2026', sortDate: '2026-03-12', amount: 285,     type: 'out', status: 'ok' },
  { id: 19, name: 'Online Course',          category: 'Education',     date: 'Mar 10, 2026', sortDate: '2026-03-10', amount: 79.99,   type: 'out', status: 'ok' },
  { id: 20, name: 'Stock Dividend',         category: 'Income',        date: 'Mar 8, 2026',  sortDate: '2026-03-08', amount: 175,     type: 'in',  status: 'ok' },
];

/* ── Summary helpers ── */
export const summary = {
  totalBalance:  48562,
  totalIncome:   8820,
  totalExpenses: 3420,
};

/* ── Last month category spending (Feb 2026) for comparison ── */
export const lastMonthSpending = [
  { name: 'Housing',        value: 1400 },
  { name: 'Food & Dining',  value: 510 },
  { name: 'Transport',      value: 290 },
  { name: 'Entertainment',  value: 180 },
  { name: 'Utilities',      value: 310 },
  { name: 'Health',         value: 120 },
  { name: 'Education',      value: 0 },
  { name: 'Other',          value: 350 },
];

/* ── Monthly totals for comparison ── */
export const monthlyTotals = {
  thisMonth: { income: 8820, expenses: 3420, label: 'March 2026' },
  lastMonth: { income: 7600, expenses: 3160, label: 'February 2026' },
};
