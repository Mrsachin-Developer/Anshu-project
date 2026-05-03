import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const S = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  left: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '60px 80px',
    color: 'white',
  },
  right: {
    width: 480,
    background: 'white',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '60px 56px',
  },
  brand: { fontSize: 13, fontWeight: 700, letterSpacing: '0.15em', color: '#38bdf8', marginBottom: 40, textTransform: 'uppercase' },
  headline: { fontSize: 52, fontWeight: 800, lineHeight: 1.1, marginBottom: 20 },
  sub: { fontSize: 16, color: '#94a3b8', lineHeight: 1.7, maxWidth: 400 },
  pill: { display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(56,189,248,0.15)', border: '1px solid rgba(56,189,248,0.3)', borderRadius: 100, padding: '6px 14px', fontSize: 13, color: '#7dd3fc', marginBottom: 28 },
  heading: { fontSize: 28, fontWeight: 800, color: '#0f172a', marginBottom: 6 },
  subheading: { fontSize: 14, color: '#64748b', marginBottom: 32 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 },
  input: {
    width: '100%', padding: '11px 14px',
    border: '1.5px solid #e5e7eb', borderRadius: 10,
    fontSize: 14, outline: 'none', boxSizing: 'border-box',
    transition: 'border-color 0.2s',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  btn: {
    width: '100%', padding: '13px 0', borderRadius: 10,
    border: 'none', fontSize: 15, fontWeight: 700, cursor: 'pointer',
    transition: 'all 0.2s', fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  roleRow: { display: 'flex', gap: 8, marginBottom: 16 },
  roleBtn: {
    flex: 1, padding: '9px 0', borderRadius: 8, border: '1.5px solid #e5e7eb',
    fontSize: 13, fontWeight: 600, cursor: 'pointer', background: 'white', color: '#475569',
    transition: 'all 0.15s', fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  divider: { display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0', color: '#94a3b8', fontSize: 12 },
  line: { flex: 1, height: 1, background: '#e5e7eb' },
};

export default function Login() {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [googleRole, setGoogleRole] = useState('student');
  const [loading, setLoading]   = useState(false);
  const [focused, setFocused]   = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {

      const user = await login(email, password);

      if (user?.role === "admin") navigate("/admin");
      else if (user?.role === "faculty") navigate("/faculty");
      else navigate("/student");

    } catch (err) {

      toast.error("Login failed");

    }
  };

  const handleGoogle = async () => {
    if (loading) return;
    
    setLoading(true);
    try {
      const user = await loginWithGoogle(googleRole);

      if (user?.role === "admin") navigate("/admin");
      else if (user?.role === "faculty") navigate("/faculty");
      else navigate("/student");

    } catch (err) {
      console.error("Google login error:", err);
      // Error already handled in AuthContext
    } finally {
      setLoading(false);
    }
  };

  const ROLES = [
    { key: 'student', label: '👨‍🎓 Student', color: '#059669' },
    { key: 'faculty', label: '👩‍🏫 Faculty', color: '#0891b2' },
    { key: 'admin',   label: '⚙️ Admin',   color: '#7c3aed' },
  ];

  return (
    <div style={S.page}>
      {/* Left panel */}
      <div style={S.left}>
        <div style={S.brand}>SmartAttend</div>
        <div style={S.pill}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#38bdf8', display: 'inline-block' }} />
          Attendance made effortless
        </div>
        <h1 style={S.headline}>
          Track. Schedule.<br />
          <span style={{ color: '#38bdf8' }}>Succeed.</span>
        </h1>
        <p style={S.sub}>
          Real-time attendance tracking, smart scheduling, and automated reports —
          all in one platform for modern educational institutions.
        </p>
        <div style={{ marginTop: 48, display: 'flex', gap: 32 }}>
          {[['99.9%', 'Uptime'], ['10K+', 'Students'], ['500+', 'Institutions']].map(([v, l]) => (
            <div key={l}>
              <div style={{ fontSize: 28, fontWeight: 800, color: 'white' }}>{v}</div>
              <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 2 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div style={S.right}>
        <h2 style={S.heading}>Sign in</h2>
        <p style={S.subheading}>Enter your credentials to continue</p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={S.label}>Email address</label>
            <input
              style={{ ...S.input, borderColor: focused === 'email' ? '#3b82f6' : '#e5e7eb' }}
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              onFocus={() => setFocused('email')} onBlur={() => setFocused('')}
              placeholder="you@institution.edu" required
            />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={S.label}>Password</label>
            <input
              style={{ ...S.input, borderColor: focused === 'pass' ? '#3b82f6' : '#e5e7eb' }}
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              onFocus={() => setFocused('pass')} onBlur={() => setFocused('')}
              placeholder="••••••••" required
            />
          </div>
          <button
            style={{ ...S.btn, background: loading ? '#93c5fd' : '#3b82f6', color: 'white' }}
            disabled={loading} type="submit"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={S.divider}><span style={S.line} /><span>or sign in with Google as</span><span style={S.line} /></div>

        <div style={S.roleRow}>
          {ROLES.map(({ key, label, color }) => (
            <button key={key} type="button" onClick={() => setGoogleRole(key)}
              style={{
                ...S.roleBtn,
                borderColor: googleRole === key ? color : '#e5e7eb',
                background: googleRole === key ? color + '10' : 'white',
                color: googleRole === key ? color : '#475569',
              }}>
              {label}
            </button>
          ))}
        </div>

        <button onClick={handleGoogle} disabled={loading} style={{
          ...S.btn,
          background: 'white', color: '#374151',
          border: '1.5px solid #e5e7eb',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>

        <p style={{ textAlign: 'center', fontSize: 13, color: '#64748b', marginTop: 28 }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#3b82f6', fontWeight: 600 }}>Create one</Link>
        </p>
      </div>
    </div>
  );
}
