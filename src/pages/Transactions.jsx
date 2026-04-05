import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import '../styles/pages.css';

/* ── Sort arrow indicator ── */
function SortIcon({ active, dir }) {
  if (!active) {
    return (
      <svg className="sort-icon" width="12" height="12" viewBox="0 0 24 24"
           fill="none" stroke="currentColor" strokeWidth="2"
           strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 15l5 5 5-5" />
        <path d="M7 9l5-5 5 5" />
      </svg>
    );
  }
  return dir === 'asc' ? (
    <svg className="sort-icon sort-icon--active" width="12" height="12" viewBox="0 0 24 24"
         fill="none" stroke="currentColor" strokeWidth="2.5"
         strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 15l5 5 5-5" />
    </svg>
  ) : (
    <svg className="sort-icon sort-icon--active" width="12" height="12" viewBox="0 0 24 24"
         fill="none" stroke="currentColor" strokeWidth="2.5"
         strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 9l5-5 5 5" />
    </svg>
  );
}

/* ── Empty form state ── */
const emptyForm = { name: '', category: '', date: '', amount: '', type: 'out' };

function Transactions() {
  const {
    isAdmin,
    transactions,
    filteredTransactions: rows,
    filters,
    setSearch,
    setTypeFilter,
    toggleSort,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    categories,
  } = useApp();

  /* modal state (local — UI only) */
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });

  /* ── Modal helpers ── */
  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setModalOpen(true);
  };

  const openEdit = (tx) => {
    setEditingId(tx.id);
    setForm({
      name: tx.name,
      category: tx.category,
      date: tx.sortDate || '',
      amount: String(tx.amount),
      type: tx.type,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
  };

  const handleFormChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (editingId !== null) {
      updateTransaction(editingId, form);
    } else {
      addTransaction(form);
    }
    closeModal();
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(transactions, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fintrack_transactions.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page">
      <div className="page__heading">
        <h2>Transactions</h2>
        <p>Browse, search, and filter all your transactions.</p>
      </div>

      {/* ── Toolbar ── */}
      <div className="toolbar">
        <div className="toolbar__search">
          <svg className="toolbar__search-icon" width="16" height="16" viewBox="0 0 24 24"
               fill="none" stroke="currentColor" strokeWidth="2"
               strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            className="toolbar__input"
            placeholder="Search by category..."
            value={filters.search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="toolbar__actions">
          <div className="filters">
            {[
              { key: 'all', label: 'All' },
              { key: 'in', label: 'Income' },
              { key: 'out', label: 'Expense' },
            ].map((f) => (
              <button
                key={f.key}
                className={`filters__btn${filters.typeFilter === f.key ? ' filters__btn--active' : ''}`}
                onClick={() => setTypeFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {isAdmin && (
            <div style={{ display: 'flex', gap: 'var(--sp-3)' }}>
              <button className="btn btn--outline" onClick={handleExport}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" strokeWidth="2.5"
                     strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Export
              </button>
              <button className="btn btn--primary" onClick={openAdd}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" strokeWidth="2.5"
                     strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Add Transaction
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Content Area ── */}
      {transactions.length === 0 ? (
        <div className="empty-state card card--shadow">
          <div className="empty-state__icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" strokeWidth="1"
                 strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <line x1="9" y1="15" x2="15" y2="15" />
            </svg>
          </div>
          <h3>No transactions yet</h3>
          <p>You haven't recorded any income or expenses. Add your first transaction to see your data.</p>
          {isAdmin && (
            <button className="btn btn--primary empty-state__btn" onClick={openAdd}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth="2.5"
                   strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add your first transaction
            </button>
          )}
        </div>
      ) : (
        <div className="card card--shadow">
        <div className="card__head">
          <span className="card__title">
            {rows.length} transaction{rows.length !== 1 ? 's' : ''}
          </span>
          {!isAdmin && (
            <span className="card__badge">View-only</span>
          )}
        </div>

        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Description</th>
                <th className="tbl__sortable" onClick={() => toggleSort('date')}>
                  Date <SortIcon active={filters.sortKey === 'date'} dir={filters.sortDir} />
                </th>
                <th className="tbl__sortable" onClick={() => toggleSort('amount')}>
                  Amount <SortIcon active={filters.sortKey === 'amount'} dir={filters.sortDir} />
                </th>
                <th>Category</th>
                <th>Type</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="tbl__empty">
                    No transactions match your filters.
                  </td>
                </tr>
              ) : (
                rows.map((t) => (
                  <tr key={t.id}>
                    <td style={{ color: 'var(--text-1)', fontWeight: 500 }}>{t.name}</td>
                    <td>{t.date}</td>
                    <td className={`amt amt--${t.type}`}>
                      {t.type === 'in' ? '+' : '-'}${t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td><span className="category-tag">{t.category}</span></td>
                    <td>
                      <span className={`type-tag type-tag--${t.type}`}>
                        {t.type === 'in' ? 'Income' : 'Expense'}
                      </span>
                    </td>
                    {isAdmin && (
                      <td>
                        <div className="row-actions">
                          <button
                            className="row-actions__btn row-actions__btn--edit"
                            title="Edit"
                            onClick={() => openEdit(t)}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                                 stroke="currentColor" strokeWidth="2"
                                 strokeLinecap="round" strokeLinejoin="round">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                          </button>
                          <button
                            className="row-actions__btn row-actions__btn--delete"
                            title="Delete"
                            onClick={() => deleteTransaction(t.id)}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                                 stroke="currentColor" strokeWidth="2"
                                 strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                              <path d="M10 11v6" />
                              <path d="M14 11v6" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {/* ── Add/Edit Modal ── */}
      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal__head">
              <h3 className="modal__title">
                {editingId ? 'Edit Transaction' : 'Add Transaction'}
              </h3>
              <button className="modal__close" onClick={closeModal}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" strokeWidth="2"
                     strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form className="modal__form" onSubmit={handleSave}>
              <label className="field">
                <span className="field__label">Description</span>
                <input
                  className="field__input"
                  name="name"
                  value={form.name}
                  onChange={handleFormChange}
                  placeholder="e.g. Grocery Store"
                  required
                />
              </label>

              <label className="field">
                <span className="field__label">Category</span>
                <select
                  className="field__input"
                  name="category"
                  value={form.category}
                  onChange={handleFormChange}
                  required
                >
                  <option value="" disabled>Select a category...</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>

              <div className="modal__row">
                <label className="field">
                  <span className="field__label">Date</span>
                  <input
                    className="field__input"
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleFormChange}
                    required
                  />
                </label>

                <label className="field">
                  <span className="field__label">Amount ($)</span>
                  <input
                    className="field__input"
                    type="number"
                    step="0.01"
                    min="0"
                    name="amount"
                    value={form.amount}
                    onChange={handleFormChange}
                    placeholder="0.00"
                    required
                  />
                </label>
              </div>

              <label className="field">
                <span className="field__label">Type</span>
                <div className="field__radio-group">
                  <label className={`field__radio${form.type === 'in' ? ' field__radio--active field__radio--green' : ''}`}>
                    <input
                      type="radio"
                      name="type"
                      value="in"
                      checked={form.type === 'in'}
                      onChange={handleFormChange}
                    />
                    Income
                  </label>
                  <label className={`field__radio${form.type === 'out' ? ' field__radio--active field__radio--red' : ''}`}>
                    <input
                      type="radio"
                      name="type"
                      value="out"
                      checked={form.type === 'out'}
                      onChange={handleFormChange}
                    />
                    Expense
                  </label>
                </div>
              </label>

              <div className="modal__actions">
                <button type="button" className="btn btn--ghost" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn--primary">
                  {editingId ? 'Save Changes' : 'Add Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Transactions;
