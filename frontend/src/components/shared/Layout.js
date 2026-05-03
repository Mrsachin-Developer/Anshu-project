import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const ROLE_CONFIG = {
  admin: {
    color: '#7c3aed', bg: '#f5f3ff', accent: '#ede9fe', label: 'Admin Portal',
    nav: [
      { path: '/admin',             icon: '▦', label: 'Dashboard' },
      { path: '/admin/departments', icon: '🏛', label: 'Departments' },
      { path: '/admin/classes',     icon: '📚', label: 'Classes' },
      { path: '/admin/attendance',  icon: '✅', label: 'Attendance' },
      { path: '/admin/schedule',    icon: '🗓', label: 'Schedule' },
    ]
  },
  faculty: {
    color: '#0891b2', bg: '#f0f9ff', accent: '#e0f2fe', label: 'Faculty Portal',
    nav: [
      { path: '/faculty',            icon: '▦', label: 'Dashboard' },
      { path: '/faculty/schedules',  icon: '🗓', label: 'Schedules' },
      { path: '/faculty/attendance', icon: '✅', label: 'Mark Attendance' },
      { path: '/faculty/reports',    icon: '📊', label: 'Reports' },
    ]
  },
  student: {
    color: '#059669', bg: '#f0fdf4', accent: '#dcfce7', label: 'Student Portal',
    nav: [
      { path: '/student',            icon: '▦', label: 'Dashboard' },
      { path: '/student/schedule',   icon: '🗓', label: 'My Schedule' },
      { path: '/student/attendance', icon: '📋', label: 'My Attendance' },
    ]
  }
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const cfg = ROLE_CONFIG[user?.role] || ROLE_CONFIG.student;

  const handleLogout = async () => { await logout(); navigate('/login'); };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* Sidebar */}
      <aside style={{
        width: 252, background: '#0f172a', color: 'white',
        display: 'flex', flexDirection: 'column', height: '100vh',
        position: 'sticky', top: 0, flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ padding: '28px 24px 20px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: `linear-gradient(135deg, ${cfg.color}, ${cfg.color}88)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16
            }}>🎓</div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: '-0.01em' }}>SmartAttend</div>
              <div style={{ fontSize: 11, color: cfg.color, fontWeight: 600, marginTop: 1 }}>{cfg.label}</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ padding: '16px 12px', flex: 1 }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', color: '#475569', padding: '0 12px', marginBottom: 8, textTransform: 'uppercase' }}>
            Menu
          </div>
          {cfg.nav.map(item => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 12px', borderRadius: 9, marginBottom: 3,
                color: isActive ? 'white' : 'rgba(255,255,255,0.55)',
                background: isActive ? `linear-gradient(135deg, ${cfg.color}cc, ${cfg.color}88)` : 'transparent',
                fontWeight: isActive ? 700 : 500, fontSize: 14,
                textDecoration: 'none', transition: 'all 0.15s',
                boxShadow: isActive ? `0 4px 12px ${cfg.color}44` : 'none',
              }}>
                <span style={{ fontSize: 15, width: 20, textAlign: 'center' }}>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User footer */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
              background: `linear-gradient(135deg, ${cfg.color}, ${cfg.color}88)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 13, fontWeight: 700,
            }}>{initials}</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'white', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
              <div style={{ fontSize: 11, color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
            </div>
          </div>
          <button onClick={handleLogout} style={{
            width: '100%', padding: '8px 0', borderRadius: 8,
            border: '1px solid rgba(255,255,255,0.12)',
            background: 'transparent', color: 'rgba(255,255,255,0.6)',
            fontSize: 13, fontWeight: 600, cursor: 'pointer',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, overflow: 'auto' }}>
        <div style={{ padding: '36px 40px', maxWidth: 1200, margin: '0 auto' }}>
          {children}
        </div>
      </main>
    </div>
  );
}
