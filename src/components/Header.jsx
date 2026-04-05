import React from 'react';
import { useApp } from '../context/AppContext';
import '../styles/header.css';

function Header({ onToggleSidebar }) {
  const { role, setRole, theme, toggleTheme } = useApp();

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <header className="header">
      <div className="header__left">
        <button
          className="header__burger"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="header__title">Finance Dashboard</span>
          {role === 'admin' && (
            <span className="badge badge--admin" style={{ padding: '4px 8px', fontSize: '0.7rem' }}>
              ADMIN MODE
            </span>
          )}
        </div>
      </div>

      <div className="header__right">
        {/* ── Theme toggle ── */}
        <button
          className="header__theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          <div className="theme-toggle">
            <div className={`theme-toggle__track${theme === 'light' ? ' theme-toggle__track--light' : ''}`}>
              {/* Sun icon */}
              <svg className="theme-toggle__icon theme-toggle__icon--sun" width="13" height="13" viewBox="0 0 24 24"
                   fill="none" stroke="currentColor" strokeWidth="2"
                   strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
              {/* Moon icon */}
              <svg className="theme-toggle__icon theme-toggle__icon--moon" width="13" height="13" viewBox="0 0 24 24"
                   fill="none" stroke="currentColor" strokeWidth="2"
                   strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
              <div className="theme-toggle__thumb" />
            </div>
          </div>
        </button>

        <select
          className="header__role-select"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="admin">Admin</option>
          <option value="viewer">Viewer</option>
        </select>
        <span className="header__date">{today}</span>
      </div>
    </header>
  );
}

export default Header;
