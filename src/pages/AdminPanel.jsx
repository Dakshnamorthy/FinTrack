import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';

function AdminPanel() {
  const {
    transactions,
    computed,
    categories,
    addCategory,
    deleteCategory,
    bulkDeleteTransactions,
  } = useApp();

  /* ── Bulk Delete State ── */
  const [selectedIds, setSelectedIds] = useState([]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === transactions.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(transactions.map((t) => t.id));
    }
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (window.confirm(`Are you sure you want to delete ${selectedIds.length} transactions?`)) {
      bulkDeleteTransactions(selectedIds);
      setSelectedIds([]);
    }
  };

  /* ── Category Input State ── */
  const [newCat, setNewCat] = useState('');
  const handleAddCategory = (e) => {
    e.preventDefault();
    if (newCat.trim()) {
      addCategory(newCat);
      setNewCat('');
    }
  };

  /* ── Computed Data ── */
  const categoryTotals = useMemo(() => {
    const map = {};
    transactions.forEach((t) => {
      if (t.type === 'out') {
        map[t.category] = (map[t.category] || 0) + t.amount;
      }
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [transactions]);

  return (
    <div className="page">
      <div className="page__heading">
        <h2>Admin Panel</h2>
        <p>Restricted access mode. Perform bulk actions and manage global data.</p>
      </div>

      {/* ── Summary Metrics ── */}
      <div className="stats stats--three" style={{ marginBottom: 'var(--sp-6)' }}>
        <div className="stat stat--shadow">
          <div className="stat__icon stat__icon--blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="3" y1="9" x2="21" y2="9"></line>
              <line x1="9" y1="21" x2="9" y2="9"></line>
            </svg>
          </div>
          <p className="stat__label">Total Transactions</p>
          <p className="stat__value">{transactions.length}</p>
        </div>
        <div className="stat stat--shadow">
          <div className="stat__icon stat__icon--green">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
              <polyline points="17 6 23 6 23 12"></polyline>
            </svg>
          </div>
          <p className="stat__label">Total Income</p>
          <p className="stat__value">${computed.totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
        </div>
        <div className="stat stat--shadow">
          <div className="stat__icon stat__icon--red">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline>
              <polyline points="17 18 23 18 23 12"></polyline>
            </svg>
          </div>
          <p className="stat__label">Total Expenses</p>
          <p className="stat__value">${computed.totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
        </div>
      </div>

      <div className="charts-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--sp-6)', width: '100%', overflow: 'hidden' }}>
        
        {/* ── Category Management ── */}
        <div className="card card--shadow" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="card__head">
            <h3 className="card__title">Category Management</h3>
          </div>
          <form onSubmit={handleAddCategory} style={{ display: 'flex', gap: '8px', marginBottom: 'var(--sp-4)' }}>
            <input
              type="text"
              className="field__input"
              style={{ flex: 1 }}
              placeholder="New Category Name..."
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
            />
            <button type="submit" className="btn btn--primary">Add</button>
          </form>
          
          <div className="tbl-wrap" style={{ flex: 1, maxHeight: '300px', overflowY: 'auto' }}>
            <table className="tbl" style={{ minWidth: '100%' }}>
              <thead>
                <tr>
                  <th>Category</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c}>
                    <td style={{ color: 'var(--text-1)' }}>{c}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="row-actions__btn row-actions__btn--delete" onClick={() => deleteCategory(c)} title="Delete Category">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Category Totals ── */}
        <div className="card card--shadow" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="card__head">
            <h3 className="card__title">Expense Totals by Category</h3>
          </div>
          <div className="tbl-wrap" style={{ flex: 1, maxHeight: '360px', overflowY: 'auto' }}>
            <table className="tbl" style={{ minWidth: '100%' }}>
              <thead>
                <tr>
                  <th>Category</th>
                  <th style={{ textAlign: 'right' }}>Total Expensed</th>
                </tr>
              </thead>
              <tbody>
                {categoryTotals.length === 0 ? (
                  <tr>
                    <td colSpan="2" className="tbl__empty">No expenses logged.</td>
                  </tr>
                ) : (
                  categoryTotals.map(([catName, sum]) => (
                    <tr key={catName}>
                      <td style={{ color: 'var(--text-1)' }}>{catName}</td>
                      <td className="amt amt--out" style={{ textAlign: 'right' }}>
                        ${sum.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* ── Bulk Delete ── */}
      <div className="card card--shadow" style={{ marginTop: 'var(--sp-6)' }}>
        <div className="card__head">
          <h3 className="card__title">Bulk Delete Transactions</h3>
          <button 
            className="btn btn--outline" 
            style={{ 
              color: selectedIds.length > 0 ? 'var(--red)' : 'var(--text-2)', 
              borderColor: selectedIds.length > 0 ? 'var(--red)' : 'var(--text-3)',
              opacity: selectedIds.length === 0 ? 0.7 : 1
            }}
            disabled={selectedIds.length === 0}
            onClick={handleBulkDelete}
          >
            Delete Selected ({selectedIds.length})
          </button>
        </div>
        <div className="tbl-wrap" style={{ maxHeight: '400px', overflowY: 'auto' }}>
          <table className="tbl">
            <thead>
              <tr>
                <th style={{ width: '40px' }}>
                  <input 
                    type="checkbox" 
                    onChange={toggleSelectAll} 
                    checked={transactions.length > 0 && selectedIds.length === transactions.length} 
                  />
                </th>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan="5" className="tbl__empty">No transactions match your filters.</td>
                </tr>
              ) : (
                transactions.map((t) => (
                  <tr key={t.id} onClick={() => toggleSelect(t.id)} style={{ cursor: 'pointer' }}>
                    <td onClick={(e) => e.stopPropagation()}>
                      <input 
                        type="checkbox" 
                        checked={selectedIds.includes(t.id)}
                        onChange={() => toggleSelect(t.id)}
                      />
                    </td>
                    <td>{t.date}</td>
                    <td style={{ color: 'var(--text-1)', fontWeight: 500 }}>{t.name}</td>
                    <td>{t.category}</td>
                    <td className={`amt amt--${t.type}`} style={{ textAlign: 'right' }}>
                      {t.type === 'in' ? '+' : '-'}${t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

export default AdminPanel;
