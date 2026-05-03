import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const user = await register(form);
      navigate('/' + user.role);
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const ROLES = [
    { key: 'student', label: '👨‍🎓 Student', desc: 'View schedule & attendance', color: '#059669' },
    { key: 'faculty', label: '👩‍🏫 Faculty', desc: 'Mark attendance & schedules', color: '#0891b2' },
    { key: 'admin',   label: '⚙️ Admin',   desc: 'Full system management', color: '#7c3aed' },
  ];

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)',
      padding: 20, fontFamily: "'Plus Jakarta Sans', sans-serif"
    }}>
      <div style={{ background: 'white', borderRadius: 20, padding: '48px 44px', width: '100%', maxWidth: 480, boxShadow: '0 24px 80px rgba(0,0,0,0.25)' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 44, marginBottom: 8 }}>🎓</div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0f172a' }}>Create Account</h1>
          <p style={{ fontSize: 14, color: '#64748b', marginTop: 4 }}>Join SmartAttend today</p>
        </div>

        {/* Role selector */}
        <div style={{ marginBottom: 24 }}>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 10 }}>I am a...</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            {ROLES.map(r => (
              <button key={r.key} type="button" onClick={() => setForm(f => ({ ...f, role: r.key }))} style={{
                padding: '12px 8px', borderRadius: 10, border: '2px solid',
                borderColor: form.role === r.key ? r.color : '#e5e7eb',
                background: form.role === r.key ? r.color + '10' : 'white',
                cursor: 'pointer', textAlign: 'center', transition: 'all 0.15s',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: form.role === r.key ? r.color : '#374151' }}>{r.label}</div>
                <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>{r.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {[
            { name: 'name',     label: 'Full Name',  type: 'text',     ph: 'John Doe' },
            { name: 'email',    label: 'Email',       type: 'email',    ph: 'you@example.com' },
            { name: 'password', label: 'Password',    type: 'password', ph: 'Min. 6 characters' },
          ].map(f => (
            <div key={f.name} style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>{f.label}</label>
              <input
                name={f.name} type={f.type} value={form[f.name]} onChange={handleChange}
                placeholder={f.ph} required
                style={{
                  width: '100%', padding: '11px 14px', border: '1.5px solid #e5e7eb',
                  borderRadius: 10, fontSize: 14, outline: 'none', boxSizing: 'border-box',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
              />
            </div>
          ))}
          <button type="submit" disabled={loading} style={{
            width: '100%', padding: '13px 0', borderRadius: 10, border: 'none',
            background: loading ? '#93c5fd' : '#3b82f6', color: 'white',
            fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
            marginTop: 8, fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: 13, color: '#64748b', marginTop: 24 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#3b82f6', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
