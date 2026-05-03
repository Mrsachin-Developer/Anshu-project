import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Layout from '../../components/shared/Layout';
import StatCard from '../../components/shared/StatCard';
import { schedulesAPI, attendanceAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  present: { bg: '#dcfce7', color: '#166534' },
  absent:  { bg: '#fee2e2', color: '#991b1b' },
  late:    { bg: '#fef3c7', color: '#92400e' },
  excused: { bg: '#ede9fe', color: '#5b21b6' },
};

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_ACCENT = { Monday: '#3b82f6', Tuesday: '#8b5cf6', Wednesday: '#06b6d4', Thursday: '#f59e0b', Friday: '#ec4899', Saturday: '#6366f1' };
const THRESHOLD = parseInt(process.env.REACT_APP_ATTENDANCE_THRESHOLD) || 75;

// ── Overview ───────────────────────────────────────────────────────────────────
function Overview() {
  const { user } = useAuth();
  const { data: pctData } = useQuery({ queryKey: ['my-pct', user._id], queryFn: () => attendanceAPI.getStudentPct(user._id) });
  const { data: schData } = useQuery({ queryKey: ['schedules'], queryFn: () => schedulesAPI.getAll() });

  const percentages = pctData?.data || [];
  const schedules   = schData?.data  || [];
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const todayClasses = schedules.filter(s => s.dayOfWeek === today);

  const avgPct = percentages.length
    ? (percentages.reduce((s, p) => s + p.percentage, 0) / percentages.length).toFixed(1)
    : 0;
  const belowCount = percentages.filter(p => p.belowThreshold).length;

  return (
    <div className="animate-in">
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', marginBottom: 4 }}>My Dashboard</h1>
        <p style={{ color: '#64748b', fontSize: 15 }}>Track your attendance and upcoming classes</p>
      </div>

      {belowCount > 0 && (
        <div style={{ background: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: 12, padding: '14px 20px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 22 }}>⚠️</span>
          <div>
            <strong style={{ color: '#dc2626', fontSize: 14 }}>Attendance Alert!</strong>
            <span style={{ color: '#374151', fontSize: 13, marginLeft: 8 }}>
              You are below {THRESHOLD}% in {belowCount} class{belowCount > 1 ? 'es' : ''}. Risk of shortage!
            </span>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 36 }}>
        <StatCard title="Enrolled Classes" value={percentages.length} icon="📚" color="#0891b2" />
        <StatCard title="Overall Attendance" value={avgPct + '%'} icon="📊" color={avgPct >= THRESHOLD ? '#059669' : '#dc2626'} subtitle={avgPct >= THRESHOLD ? 'On track ✓' : 'Below threshold!'} />
        <StatCard title="Today's Classes" value={todayClasses.length} icon="🗓" color="#7c3aed" subtitle={today} />
        <StatCard title="Below 75%" value={belowCount} icon="⚠️" color="#d97706" subtitle="Action required" />
      </div>

      {/* Attendance bars */}
      <div style={{ background: 'white', borderRadius: 14, padding: 24, border: '1px solid #f1f5f9', marginBottom: 24 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 20 }}>Attendance by Class</h2>
        {percentages.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#94a3b8', padding: 24 }}>No attendance data yet</p>
        ) : percentages.map((p, i) => {
          const color = p.percentage >= THRESHOLD ? '#059669' : '#dc2626';
          return (
            <div key={i} style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>{p.classInfo?.name}</span>
                <span style={{ fontSize: 15, fontWeight: 800, color, fontVariantNumeric: 'tabular-nums' }}>{p.percentage}%</span>
              </div>
              <div style={{ height: 8, background: '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: p.percentage + '%', background: color, borderRadius: 4, transition: 'width 0.6s ease' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5, fontSize: 11, color: '#94a3b8' }}>
                <span>{p.present}/{p.total} classes attended</span>
                {p.belowThreshold && <span style={{ color: '#dc2626', fontWeight: 700 }}>⚠️ Below {THRESHOLD}% threshold</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Today's schedule */}
      <div style={{ background: 'white', borderRadius: 14, padding: 24, border: '1px solid #f1f5f9' }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 16 }}>Today — {today}</h2>
        {todayClasses.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#94a3b8', padding: 20, fontSize: 14 }}>No classes scheduled today 🎉</p>
        ) : todayClasses.map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', background: '#f8fafc', borderRadius: 10, marginBottom: 8, borderLeft: `3px solid #0891b2` }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>{s.class?.name}</div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 3 }}>{s.startTime} – {s.endTime}{s.room ? ` · Room ${s.room}` : ''}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Schedule ──────────────────────────────────────────────────────────────────
function SchedulePage() {
  const { data } = useQuery({ queryKey: ['schedules'], queryFn: () => schedulesAPI.getAll() });
  const schedules = data?.data || [];

  return (
    <div className="animate-in">
      <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', marginBottom: 24 }}>Weekly Schedule</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {DAYS.map(day => {
          const dayClasses = schedules.filter(s => s.dayOfWeek === day);
          const color = DAY_ACCENT[day];
          return (
            <div key={day} style={{ background: 'white', borderRadius: 14, overflow: 'hidden', border: '1px solid #f1f5f9' }}>
              <div style={{ background: color, padding: '14px 18px', color: 'white' }}>
                <span style={{ fontWeight: 800, fontSize: 14 }}>{day}</span>
                <span style={{ marginLeft: 8, fontSize: 12, opacity: 0.8 }}>{dayClasses.length} class{dayClasses.length !== 1 ? 'es' : ''}</span>
              </div>
              <div style={{ padding: 12 }}>
                {dayClasses.length === 0 ? (
                  <p style={{ textAlign: 'center', color: '#cbd5e1', fontSize: 12, padding: '16px 0' }}>Free day</p>
                ) : dayClasses.map((s, i) => (
                  <div key={i} style={{ padding: '10px 12px', borderRadius: 8, background: '#f8fafc', marginBottom: 8, borderLeft: `3px solid ${color}` }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{s.class?.name}</div>
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 3 }}>{s.startTime} – {s.endTime}</div>
                    {s.room && <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>Room {s.room}</div>}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Attendance ────────────────────────────────────────────────────────────────
function AttendancePage() {
  const { user } = useAuth();
  const [selectedPct, setSelectedPct] = useState(null);
  const { data: pctData } = useQuery({ queryKey: ['my-pct', user._id], queryFn: () => attendanceAPI.getStudentPct(user._id) });
  const { data: recordsData, isLoading } = useQuery({
    queryKey: ['my-records', selectedPct?._id],
    queryFn: () => attendanceAPI.getByClass(selectedPct._id, {}),
    enabled: !!selectedPct
  });

  const percentages = pctData?.data || [];
  const records = (recordsData?.data?.records || []).filter(r => r.student?._id === user._id || true);

  const download = async (type) => {
    try {
      const params = new URLSearchParams({ studentId: user._id, ...(selectedPct && { classId: selectedPct._id }) });
      const res = await fetch(`${process.env.REACT_APP_API_URL}/reports/${type}?${params}`, { headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `my_attendance.${type}`; a.click();
      URL.revokeObjectURL(url);
      toast.success('Downloaded!');
    } catch { toast.error('Download failed'); }
  };

  return (
    <div className="animate-in">
      <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', marginBottom: 24 }}>My Attendance</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16, marginBottom: 28 }}>
        {percentages.map((p, i) => {
          const color = p.percentage >= THRESHOLD ? '#059669' : '#dc2626';
          const isSelected = selectedPct?._id === String(p._id);
          return (
            <div key={i} onClick={() => setSelectedPct(p)}
              style={{
                background: 'white', borderRadius: 12, padding: 20, cursor: 'pointer',
                border: `2px solid ${isSelected ? color : '#f1f5f9'}`,
                transition: 'all 0.15s', boxShadow: isSelected ? `0 4px 16px ${color}22` : 'none',
              }}
              onMouseEnter={e => { if (!isSelected) e.currentTarget.style.borderColor = '#e2e8f0'; }}
              onMouseLeave={e => { if (!isSelected) e.currentTarget.style.borderColor = '#f1f5f9'; }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>{p.classInfo?.name}</span>
                <span style={{ fontSize: 22, fontWeight: 900, color, fontVariantNumeric: 'tabular-nums' }}>{p.percentage}%</span>
              </div>
              <div style={{ height: 6, background: '#f1f5f9', borderRadius: 3 }}>
                <div style={{ height: '100%', width: p.percentage + '%', background: color, borderRadius: 3 }} />
              </div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 8 }}>{p.present} / {p.total} classes attended</div>
              {p.belowThreshold && <div style={{ fontSize: 11, color: '#dc2626', fontWeight: 700, marginTop: 4 }}>⚠️ Below {THRESHOLD}% threshold</div>}
            </div>
          );
        })}
      </div>

      {selectedPct && (
        <div style={{ background: 'white', borderRadius: 14, padding: 24, border: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>
              {selectedPct.classInfo?.name} — History
            </h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => download('csv')} style={{ background: '#059669', color: 'white', border: 'none', padding: '7px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 700, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>CSV</button>
              <button onClick={() => download('pdf')} style={{ background: '#dc2626', color: 'white', border: 'none', padding: '7px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 700, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>PDF</button>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 380, overflowY: 'auto' }}>
            {isLoading ? (
              <p style={{ textAlign: 'center', color: '#94a3b8', padding: 24 }}>Loading...</p>
            ) : records.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#94a3b8', padding: 24 }}>No records found</p>
            ) : records.map((r, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 16px', background: '#f8fafc', borderRadius: 8 }}>
                <span style={{ fontSize: 13, color: '#374151', fontWeight: 500 }}>
                  {new Date(r.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </span>
                <span style={{ ...STATUS_COLORS[r.status], padding: '3px 12px', borderRadius: 100, fontSize: 12, fontWeight: 700, textTransform: 'capitalize' }}>
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function StudentDashboard() {
  return (
    <Layout>
      <Routes>
        <Route index             element={<Overview />} />
        <Route path="schedule"   element={<SchedulePage />} />
        <Route path="attendance" element={<AttendancePage />} />
      </Routes>
    </Layout>
  );
}
