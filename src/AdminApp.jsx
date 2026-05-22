import { useState } from 'react';
import { reportDB } from './data/db.js';
import { AppShell } from './components/AppShell.jsx';
import { Toast }    from './components/UI.jsx';
import { useToast } from './hooks/useToast.js';
import { IcoHome, IcoFile, IcoUsers, IcoShield, IcoChart } from './components/Icons.jsx';
import {
  AdminOverview,
  AllReportsPage,
  StudentsPage,
  AdminAwarenessPage,
  AnalyticsPage,
} from './pages/AdminPages.jsx';

const PAGE_TITLES = {
  overview:  'Overview',
  reports:   'All Reports',
  students:  'Students',
  awareness: 'Awareness',
  analytics: 'Analytics',
};

export default function AdminApp({ user, onLogout }) {
  const [page, setPage] = useState('overview');
  const [tick, setTick] = useState(0);
  const { msg, show, toast } = useToast();

  const pendingCount = reportDB.getAll().filter(r => r.status === 'Pending').length;

  const navItems = [
    { id: 'overview',  label: 'Overview',   icon: <IcoHome /> },
    { id: 'reports',   label: 'All Reports', icon: <IcoFile />, badge: pendingCount },
    { id: 'students',  label: 'Students',   icon: <IcoUsers /> },
    { id: 'awareness', label: 'Awareness',  icon: <IcoShield /> },
    { id: 'analytics', label: 'Analytics',  icon: <IcoChart /> },
  ];

  const mobileNavItems = [
    { id: 'overview',  label: 'Home',      icon: <IcoHome /> },
    { id: 'reports',   label: 'Reports',   icon: <IcoFile />, badge: pendingCount },
    { id: 'students',  label: 'Students',  icon: <IcoUsers /> },
    { id: 'analytics', label: 'Analytics', icon: <IcoChart /> },
  ];

  const navigate = (p) => { setPage(p); setTick(t => t + 1); };

  const renderPage = () => {
    switch (page) {
      case 'overview':  return <AdminOverview   onNavigate={navigate} toast={toast} />;
      case 'reports':   return <AllReportsPage  toast={toast} />;
      case 'students':  return <StudentsPage    toast={toast} />;
      case 'awareness': return <AdminAwarenessPage toast={toast} />;
      case 'analytics': return <AnalyticsPage />;
      default:          return <AdminOverview   onNavigate={navigate} toast={toast} />;
    }
  };

  return (
    <>
      <AppShell
        user={user}
        navItems={navItems}
        mobileNavItems={mobileNavItems}
        currentPage={page}
        onNavigate={navigate}
        onLogout={onLogout}
        title={PAGE_TITLES[page] || 'Overview'}
      >
        <div key={`${page}-${tick}`}>{renderPage()}</div>
      </AppShell>
      <Toast msg={msg} show={show} />
    </>
  );
}
