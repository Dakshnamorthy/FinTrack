import React, { createContext, useContext, useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { transactions as seedData, categorySpending, lastMonthSpending, monthlyTotals } from '../data/mockData';
import {
  getTransactionsFromStorage,
  saveTransactionsToStorage,
  getRoleFromStorage,
  saveRoleToStorage,
  getThemeFromStorage,
  saveThemeToStorage,
  getCategoriesFromStorage,
  saveCategoriesToStorage,
} from '../utils/storageHelpers';

/* ─────────────────────────────────────────────
   AppContext — single source of truth
   ───────────────────────────────────────────── */

const AppContext = createContext(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

/* ── Toast notification component ── */
function SaveToast({ visible }) {
  return (
    <div className={`save-toast${visible ? ' save-toast--visible' : ''}`}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" strokeWidth="2.5"
           strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
      Data saved locally
    </div>
  );
}

export function AppProvider({ children }) {
  /* ── Role (restored from localStorage) ── */
  const [role, setRoleState] = useState(() => getRoleFromStorage() || 'admin');
  const isAdmin = role === 'admin';

  const setRole = useCallback((newRole) => {
    setRoleState(newRole);
    saveRoleToStorage(newRole);
  }, []);

  /* ── Theme (persisted) ── */
  const [theme, setThemeState] = useState(() => getThemeFromStorage() || 'dark');

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      saveThemeToStorage(next);
      return next;
    });
  }, []);

  // Sync data-theme on <html> so CSS picks it up
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  /* ── Transactions (restored from localStorage, fallback: seed data) ── */
  const [transactions, setTransactions] = useState(() => {
    const stored = getTransactionsFromStorage();
    return stored !== null ? stored : [...seedData];
  });

  /* ── Toast state ── */
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef(null);

  const showToast = useCallback(() => {
    setToastVisible(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastVisible(false), 2000);
  }, []);

  /* ── Categories ── */
  const [categories, setCategoriesState] = useState(() => {
    const stored = getCategoriesFromStorage();
    if (stored !== null) return stored;
    // Derive initial unique categories from seed data
    const unique = [...new Set(seedData.map((t) => t.category))].filter(Boolean);
    return unique;
  });

  const addCategory = useCallback((catName) => {
    const trimmed = catName.trim();
    if (!trimmed) return;
    setCategoriesState((prev) => {
      // Prevent duplicates
      if (prev.some((c) => c.toLowerCase() === trimmed.toLowerCase())) return prev;
      const next = [...prev, trimmed].sort();
      saveCategoriesToStorage(next);
      return next;
    });
    showToast();
  }, [showToast]);

  const deleteCategory = useCallback((catName) => {
    setCategoriesState((prev) => {
      const next = prev.filter((c) => c !== catName);
      saveCategoriesToStorage(next);
      return next;
    });
    showToast();
  }, [showToast]);

  // Clean up timer on unmount
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  /* ── Persist transactions whenever they change ── */
  const isFirstRender = useRef(true);
  useEffect(() => {
    // Skip the initial mount — don't re-save what we just loaded
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    saveTransactionsToStorage(transactions);
    showToast();
  }, [transactions, showToast]);

  const addTransaction = useCallback((tx) => {
    setTransactions((prev) => {
      const newId = Math.max(0, ...prev.map((t) => t.id)) + 1;
      const parsed = {
        id: newId,
        name: tx.name.trim(),
        category: tx.category.trim(),
        sortDate: tx.date,
        date: new Date(tx.date + 'T00:00:00').toLocaleDateString('en-US', {
          month: 'short', day: 'numeric', year: 'numeric',
        }),
        amount: parseFloat(tx.amount) || 0,
        type: tx.type,
        status: 'ok',
      };
      return [parsed, ...prev];
    });
  }, []);

  const updateTransaction = useCallback((id, tx) => {
    setTransactions((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        return {
          ...t,
          name: tx.name.trim(),
          category: tx.category.trim(),
          sortDate: tx.date,
          date: new Date(tx.date + 'T00:00:00').toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric',
          }),
          amount: parseFloat(tx.amount) || 0,
          type: tx.type,
        };
      })
    );
  }, []);

  const deleteTransaction = useCallback((id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const bulkDeleteTransactions = useCallback((ids) => {
    setTransactions((prev) => prev.filter((t) => !ids.includes(t.id)));
  }, []);

  /* ── Filters ── */
  const [filters, setFilters] = useState({
    search: '',
    typeFilter: 'all',
    sortKey: 'date',
    sortDir: 'desc',
  });

  const setSearch = useCallback((search) => {
    setFilters((f) => ({ ...f, search }));
  }, []);

  const setTypeFilter = useCallback((typeFilter) => {
    setFilters((f) => ({ ...f, typeFilter }));
  }, []);

  const toggleSort = useCallback((key) => {
    setFilters((f) => {
      if (f.sortKey === key) {
        return { ...f, sortDir: f.sortDir === 'asc' ? 'desc' : 'asc' };
      }
      return { ...f, sortKey: key, sortDir: 'desc' };
    });
  }, []);

  /* ── Derived filtered rows ── */
  const filteredTransactions = useMemo(() => {
    let list = [...transactions];

    if (filters.typeFilter !== 'all') {
      list = list.filter((t) => t.type === filters.typeFilter);
    }

    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter((t) => t.category.toLowerCase().includes(q));
    }

    list.sort((a, b) => {
      let cmp = 0;
      if (filters.sortKey === 'date') {
        cmp = (a.sortDate || '').localeCompare(b.sortDate || '');
      } else if (filters.sortKey === 'amount') {
        cmp = a.amount - b.amount;
      }
      return filters.sortDir === 'asc' ? cmp : -cmp;
    });

    return list;
  }, [transactions, filters]);

  /* ── Computed summaries (for Dashboard & Insights) ── */
  const computed = useMemo(() => {
    const income = transactions.filter((t) => t.type === 'in').reduce((s, t) => s + t.amount, 0);
    const expenses = transactions.filter((t) => t.type === 'out').reduce((s, t) => s + t.amount, 0);
    const balance = income - expenses + 39742; // base balance offset

    return {
      totalBalance: balance,
      totalIncome: income,
      totalExpenses: expenses,
    };
  }, [transactions]);

  /* ── Pack value ── */
  const value = useMemo(() => ({
    /* role */
    role,
    setRole,
    isAdmin,
    /* categories */
    categories,
    addCategory,
    deleteCategory,
    /* transactions */
    transactions,
    filteredTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    bulkDeleteTransactions,
    /* filters */
    filters,
    setSearch,
    setTypeFilter,
    toggleSort,
    /* computed */
    computed,
    /* static data (unchanged) */
    categorySpending,
    lastMonthSpending,
    monthlyTotals,
    /* theme */
    theme,
    toggleTheme,
  }), [
    role, isAdmin, setRole,
    categories, addCategory, deleteCategory,
    transactions, filteredTransactions,
    addTransaction, updateTransaction, deleteTransaction, bulkDeleteTransactions,
    filters, setSearch, setTypeFilter, toggleSort,
    computed,
    theme, toggleTheme,
  ]);

  return (
    <AppContext.Provider value={value}>
      {children}
      <SaveToast visible={toastVisible} />
    </AppContext.Provider>
  );
}

export default AppContext;
