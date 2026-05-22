import { useState } from 'react';
import { reportDB } from './data/db.js';
import { AppShell } from './components/AppShell.jsx';
import { Toast }    from './components/UI.jsx';
import { useToast } from './hooks/useToast.js';
import { IcoHome, IcoPlus, IcoFile, IcoShield } from './components/Icons.jsx';
import {
  StudentDashboard,
  SubmitReportPage,
  MyReportsPage,
  AwarenessPage,
} from './pages/StudentPages.jsx';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  submit:    'Submit Report',
  reports:   'My Reports',
  awareness: 'Awareness Hub',
};

export default function StudentApp({ user, onLogout }) {
  const [page, setPage] = useState('dashboard');
  const [tick, setTick] = useState(0);
  const { msg, show, toast } = useToast();

  const pendingCount = reportDB.getAll().filter(r => r.studentId === user.id && r.status === 'Pending').length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard',    icon: <IcoHome /> },
    { id: 'submit',    label: 'Submit Report', icon: <IcoPlus /> },
    { id: 'reports',   label: 'My Reports',    icon: <IcoFile />, badge: pendingCount },
    { id: 'awareness', label: 'Awareness Hub', icon: <IcoShield /> },
  ];

  const navigate = (p) => { setPage(p); setTick(t => t + 1); };

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <StudentDashboard user={user} onNavigate={navigate} />;
      case 'submit':    return <SubmitReportPage user={user} onSuccess={(cancel) => navigate(cancel ? 'dashboard' : 'reports')} toast={toast} />;
      case 'reports':   return <MyReportsPage user={user} />;
      case 'awareness': return <AwarenessPage />;
      default:          return <StudentDashboard user={user} onNavigate={navigate} />;
    }
  };

  return (
    <>
      <AppShell
        user={user}
        navItems={navItems}
        mobileNavItems={navItems}
        currentPage={page}
        onNavigate={navigate}
        onLogout={onLogout}
        title={PAGE_TITLES[page] || 'Dashboard'}
      >
        {/* key prop forces page remount on navigate, so state resets cleanly */}
        <div key={`${page}-${tick}`}>{renderPage()}</div>
      </AppShell>
      <Toast msg={msg} show={show} />
    </>
  );
}
