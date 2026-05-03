import React, { useState } from 'react';

export default function DataTable({ columns, data = [], loading, emptyText = 'No data found', title }) {
  const [search, setSearch] = useState('');

  const filtered = search
    ? data.filter(row => JSON.stringify(Object.values(row)).toLowerCase().includes(search.toLowerCase()))
    : data;

  return (
    <div style={{ background: 'white', borderRadius: 14, border: '1px solid #f1f5f9', overflow: 'hidden' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {title && <span style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>{title}</span>}
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search..."
          style={{
            padding: '8px 12px', border: '1.5px solid #e5e7eb', borderRadius: 8,
            fontSize: 13, width: 220, outline: 'none',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        />
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              {columns.map(col => (
                <th key={col.key} style={{
                  padding: '11px 18px', textAlign: 'left',
                  fontWeight: 700, color: '#475569', fontSize: 12,
                  letterSpacing: '0.03em', textTransform: 'uppercase',
                  whiteSpace: 'nowrap', borderBottom: '1px solid #f1f5f9',
                }}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={columns.length} style={{ padding: 48, textAlign: 'center', color: '#94a3b8' }}>
                <div style={{ display: 'inline-block', width: 24, height: 24, border: '3px solid #e2e8f0', borderTop: '3px solid #3b82f6', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              </td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={columns.length} style={{ padding: 48, textAlign: 'center', color: '#94a3b8', fontSize: 14 }}>
                {emptyText}
              </td></tr>
            ) : filtered.map((row, i) => (
              <tr key={row._id || i} style={{ borderTop: '1px solid #f8fafc', cursor: 'default' }}
                onMouseEnter={e => e.currentTarget.style.background = '#fafbfc'}
                onMouseLeave={e => e.currentTarget.style.background = 'white'}
              >
                {columns.map(col => (
                  <td key={col.key} style={{ padding: '13px 18px', color: '#374151', verticalAlign: 'middle' }}>
                    {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length > 0 && (
        <div style={{ padding: '10px 20px', borderTop: '1px solid #f1f5f9', fontSize: 12, color: '#94a3b8' }}>
          Showing {filtered.length} of {data.length} records
        </div>
      )}
    </div>
  );
}
