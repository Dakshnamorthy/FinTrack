import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Insights from './pages/Insights';
import AdminPanel from './pages/AdminPanel';
import './styles/layout.css';
import './App.css';

const pages = {
  dashboard: Dashboard,
  transactions: Transactions,
  insights: Insights,
  admin: AdminPanel,
};

function Shell() {
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAdmin } = useApp();

  const toggleSidebar = () => setSidebarOpen((prev) => !prev);

  const handleNavigate = (id) => {
    setActivePage(id);
    setSidebarOpen(false);
  };

  // Restrict admin page rendering structurally
  let PageComponent = pages[activePage] || Dashboard;
  if (activePage === 'admin' && !isAdmin) {
    PageComponent = Dashboard;
  }

  return (
    <div className="shell">
      <div className={`shell__sidebar${sidebarOpen ? ' shell__sidebar--open' : ''}`}>
        <Sidebar activePage={activePage} onNavigate={handleNavigate} />
      </div>

      <div
        className={`shell__overlay${sidebarOpen ? ' shell__overlay--visible' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <div className="shell__header">
        <Header onToggleSidebar={toggleSidebar} />
      </div>

      <main className="shell__main">
        <PageComponent />
      </main>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}

export default App;
