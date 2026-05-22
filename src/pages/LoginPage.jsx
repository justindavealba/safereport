import { useState } from 'react';
import { loginUser, sessionDB } from '../data/db.js';
import { IcoShieldDark, IcoShieldWhite, IcoEye, IcoEyeOff } from '../components/Icons.jsx';

export default function LoginPage({ onLogin }) {
  const [role,    setRole]    = useState('student');
  const [email,   setEmail]   = useState('student@cnhs.edu');
  const [pass,    setPass]    = useState('password');
  const [showPwd, setShowPwd] = useState(false);
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const fillDemo = (r) => {
    setRole(r);
    setEmail(r === 'admin' ? 'admin@cnhs.edu' : 'student@cnhs.edu');
    setPass('password');
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !pass) { setError('Please enter your email and password.'); return; }
    setLoading(true);
    setTimeout(() => {
      const user = loginUser(email.trim(), pass);
      if (!user) { setError('Incorrect email or password. Please try again.'); setLoading(false); return; }
      sessionDB.set(user);
      onLogin(user);
    }, 500);
  };

  return (
    <div className="login-page">
      {/* ── Left hero ── */}
      <div className="login-left">
        <div>
          <div className="hero-icon"><IcoShieldWhite /></div>
          <div className="hero-h1">SafeReport</div>
          <div className="hero-p">Casinglot National High School</div>
          <div className="hero-pills">
            <span className="hero-pill">🛡️ Safe &amp; Confidential Reporting</span>
            <span className="hero-pill">📊 Incident Tracking</span>
            <span className="hero-pill">💛 Anti-Bullying Awareness Hub</span>
          </div>
        </div>
        <div className="hero-quote">
          <blockquote>"Every student deserves a safe space to learn, grow, and thrive."</blockquote>
          <cite>— Anti-Bullying Act of 2013, RA 10627</cite>
        </div>
      </div>

      {/* ── Right form ── */}
      <div className="login-right">
        <div className="login-card">
          <div className="login-hdr">
            <div className="login-logo"><IcoShieldDark /></div>
            <h2>Welcome back</h2>
            <p>Sign in to continue to SafeReport</p>
          </div>

          {/* Role switcher */}
          <div className="role-sw">
            <button className={`role-btn${role === 'student' ? ' active' : ''}`} onClick={() => fillDemo('student')}>
              🎓 Student
            </button>
            <button className={`role-btn${role === 'admin' ? ' active' : ''}`} onClick={() => fillDemo('admin')}>
              🛡️ Admin
            </button>
          </div>

          {error && <div className="login-alert">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="f-label">Email address</label>
              <input
                className="f-input"
                type="email"
                placeholder="you@cnhs.edu"
                value={email}
                autoComplete="email"
                onChange={e => { setEmail(e.target.value); setError(''); }}
              />
            </div>
            <div className="field">
              <label className="f-label">Password</label>
              <div className="pass-wrap">
                <input
                  className="f-input"
                  type={showPwd ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={pass}
                  autoComplete="current-password"
                  onChange={e => { setPass(e.target.value); setError(''); }}
                />
                <button type="button" className="pass-toggle" onClick={() => setShowPwd(p => !p)}>
                  {showPwd ? <IcoEyeOff /> : <IcoEye />}
                </button>
              </div>
            </div>
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading
                ? 'Signing in…'
                : <>
                    <span>Sign in</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:16,height:16}}>
                      <polyline points="9 18 15 12 9 6"/>
                    </svg>
                  </>
              }
            </button>
          </form>

          <div className="demo-hint">
            <p>Demo credentials</p>
            <div className="demo-creds">
              <div className="demo-cred" onClick={() => fillDemo('student')}>
                <strong>Student</strong>
                <span>student@cnhs.edu · password</span>
              </div>
              <div className="demo-cred" onClick={() => fillDemo('admin')}>
                <strong>Admin</strong>
                <span>admin@cnhs.edu · password</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
