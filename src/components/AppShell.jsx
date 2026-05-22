import { useState } from 'react';
import { getInitials, notifDB } from '../data/db.js';
import { IcoBell, IcoMenu, IcoLogout, IcoShieldWhite } from './Icons.jsx';
import NotifPanel from './NotifPanel.jsx';
import { useNotifPanel } from '../hooks/useNotifPanel.js';

export function AppShell({ user, navItems, mobileNavItems, currentPage, onNavigate, onLogout, title, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const notif = useNotifPanel();
  const unread = notifDB.unreadCount(user.id);

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="shell">
      {/* Sidebar overlay (mobile) */}
      <div className={`sb-overlay${sidebarOpen ? ' open' : ''}`} onClick={closeSidebar} />

      {/* ── Sidebar ── */}
      <aside className={`sidebar${sidebarOpen ? ' open' : ''}`}>
        <div className="sb-brand">
          <div className="sb-icon"><IcoShieldWhite /></div>
          <div className="sb-text">
            <strong>SafeReport</strong>
            <span>Casinglot NHS</span>
          </div>
        </div>

        <div className="sb-user">
          <div className={`sb-avatar${user.role === 'admin' ? ' is-admin' : ''}`}>
            {getInitials(user.name)}
          </div>
          <div className="sb-meta">
            <strong>{user.name}</strong>
            <span>{user.role === 'admin' ? user.title : user.grade}</span>
          </div>
        </div>

        <nav className="sb-nav">
          <div className="nav-section">Menu</div>
          {navItems.map(item => (
            <button
              key={item.id}
              className={`nav-item${currentPage === item.id ? ' active' : ''}`}
              onClick={() => { onNavigate(item.id); closeSidebar(); }}
            >
              {item.icon}
              {item.label}
              {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
            </button>
          ))}
        </nav>

        <div className="sb-footer">
          <button className="logout-btn" onClick={onLogout}>
            <IcoLogout /> Sign out
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="main">
        {/* Desktop topbar */}
        <div className="d-topbar">
          <span className="d-topbar-title">{title}</span>
          <button
            className="icon-btn"
            ref={notif.btnRef}
            onClick={notif.toggle}
          >
            <IcoBell />
            {unread > 0 && <span className="notif-dot" />}
          </button>
        </div>

        {/* Mobile topbar */}
        <div className="m-topbar">
          <div className="flex items-center gap-8">
            <button className="icon-btn" onClick={() => setSidebarOpen(true)}>
              <IcoMenu />
            </button>
            <span className="m-topbar-title">{title}</span>
          </div>
          <button
            className="icon-btn"
            ref={notif.btnRef}
            onClick={notif.toggle}
          >
            <IcoBell />
            {unread > 0 && <span className="notif-dot" />}
          </button>
        </div>

        {/* Notification panel */}
        {notif.open && (
          <NotifPanel
            ref={notif.panelRef}
            userId={user.id}
            onRefresh={notif.refresh}
          />
        )}

        <div className="page-content">{children}</div>
      </div>

      {/* ── Mobile bottom nav ── */}
      <nav className="m-nav">
        <div className="m-nav-inner">
          {mobileNavItems.map(item => (
            <button
              key={item.id}
              className={`m-nav-item${currentPage === item.id ? ' active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              {item.icon}
              {item.label}
              {item.badge > 0 && <span className="m-badge">{item.badge}</span>}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
