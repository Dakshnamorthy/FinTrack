import React from 'react';
import { useApp } from '../context/AppContext';
import navigation from '../data/navigation';
import '../styles/sidebar.css';

function Sidebar({ activePage, onNavigate }) {
  const { isAdmin } = useApp();

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <div className="sidebar__logo">
          <svg viewBox="0 0 24 24">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
        </div>
        <span className="sidebar__brand-name">FinTrack</span>
      </div>

      <div className="sidebar__label">Navigation</div>

      <nav className="sidebar__nav">
        {navigation.map((item) => {
          if (item.adminOnly && !isAdmin) return null;
          return (
            <button
              key={item.id}
              className={`sidebar__link${activePage === item.id ? ' sidebar__link--active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              <span className="sidebar__link-icon">{item.icon}</span>
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__avatar">JD</div>
        <div>
          <div className="sidebar__user-name">John Doe</div>
          <div className="sidebar__user-role">Premium Account</div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
