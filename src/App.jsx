import { useState, useEffect } from 'react';
import { seedData, sessionDB } from './data/db.js';
import LoginPage  from './pages/LoginPage.jsx';
import StudentApp from './StudentApp.jsx';
import AdminApp   from './AdminApp.jsx';

// Styles
import './styles/variables.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/overlays.css';
import './styles/login.css';

// Seed localStorage with demo data on first run
seedData();

export default function App() {
  const [user, setUser] = useState(() => sessionDB.get());

  const handleLogin  = (u) => { sessionDB.set(u);    setUser(u); };
  const handleLogout = ()  => { sessionDB.clear();   setUser(null); };

  if (!user)               return <LoginPage  onLogin={handleLogin} />;
  if (user.role === 'admin') return <AdminApp   user={user} onLogout={handleLogout} />;
  return                          <StudentApp user={user} onLogout={handleLogout} />;
}
