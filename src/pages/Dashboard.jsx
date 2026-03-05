// src/pages/Dashboard.jsx
import React, { useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { useAsync } from '../hooks/useStockData';
import { Spinner, ErrorMsg } from '../components/UI';

const fmt  = n => Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 0 });
const fmtK = n => n >= 10000 ? (n / 1000).toFixed(1) + 'k' : fmt(n);

function StatCard({ icon, value, label, color }) {
  const colorMap = {
    blue:   { top: 'var(--blue)',   glow: 'rgba(77,159,255,0.08)' },
    green:  { top: 'var(--accent)', glow: 'rgba(0,229,180,0.08)' },
    warn:   { top: 'var(--warn)',   glow: 'rgba(255,179,68,0.08)' },
    red:    { top: 'var(--danger)', glow: 'rgba(255,92,92,0.08)' },
  };
  const c = colorMap[color] || colorMap.blue;
  return (
    <div style={{
      background: `linear-gradient(135deg, var(--surf) 0%, ${c.glow} 100%)`,
      border: '1px solid var(--border)', borderTop: `2px solid ${c.top}`,
      borderRadius: 'var(--radius)', padding: '14px',
      animation: 'fadeUp 0.3s ease both',
    }}>
      <div style={{ fontSize: '1.4rem', marginBottom: 8 }}>{icon}</div>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.7rem', lineHeight: 1, color: c.top }}>
        {value}
      </div>
      <div style={{ fontSize: '10px', color: 'var(--text2)', marginTop: 5, fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
        {label}
      </div>
    </div>
  );
}

function QuickNavItem({ icon, label, count, color, onClick }) {
  const colorMap = { green: 'var(--accent)', blue: 'var(--blue)', warn: 'var(--warn)', red: 'var(--danger)', purple: 'var(--purple)' };
  return (
    <button onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: 12,
      background: 'var(--surf)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', padding: 14, width: '100%',
      textAlign: 'left', color: 'var(--text)', cursor: 'pointer',
      animation: 'fadeUp 0.3s ease both',
    }}>
      <span style={{ fontSize: '1.1rem', width: 26, textAlign: 'center' }}>{icon}</span>
      <span style={{ flex: 1, fontWeight: 500, fontSize: '0.92rem' }}>{label}</span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: colorMap[color] || 'var(--text2)' }}>{count}</span>
      <span style={{ color: 'var(--text3)', fontSize: '0.9rem' }}>›</span>
    </button>
  );
}

export default function Dashboard({ onNavigate }) {
  const fetchDashboard = useCallback(() => api.dashboard(), []);
  const { data: s, loading, error, run } = useAsync(fetchDashboard);

  useEffect(() => { run(); }, [run]);

  return (
    <div style={{ padding: 16 }}>
      {s?.snapshot_date && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14, fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text2)', animation: 'fadeUp 0.2s ease both' }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }} />
          {new Date(s.snapshot_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
          {s.file_name && <> — {s.file_name}</>}
        </div>
      )}

      {error && <ErrorMsg msg={error + ' — Check Config to set your API URL.'} />}

      {loading && !s ? (
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}><Spinner /></div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            <StatCard icon="🧪" value={fmt(s?.total_drums)}     label="Total Drums"   color="blue" />
            <StatCard icon="📦" value={fmtK(s?.total_quantity)} label="Total Qty"      color="green" />
            <StatCard icon="✅" value={s?.ready_count ?? '—'}   label="Ready to Sell"  color="green" />
            <StatCard icon="🕐" value={s?.old_count   ?? '—'}   label="Old Stock"      color="red" />
            <StatCard icon="⚠️" value={s?.low_count   ?? '—'}   label="Low Qty"        color="warn" />
            <StatCard icon="🔬" value={s?.total_items  ?? '—'}  label="Products"       color="blue" />
          </div>

          <div style={{ fontSize: '11px', color: 'var(--text2)', marginBottom: 10, fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase', fontFamily: 'var(--font-display)' }}>
            Stock Lists
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <QuickNavItem icon="✅" label="Ready to Sell"   count={`${s?.ready_count ?? '—'} items`} color="green"  onClick={() => onNavigate('ready')} />
            <QuickNavItem icon="✨" label="New Stock"        count="tap to load"                       color="blue"   onClick={() => onNavigate('new')} />
            <QuickNavItem icon="⚠️" label="Low Quantity"     count={`${s?.low_count   ?? '—'} items`} color="warn"   onClick={() => onNavigate('low')} />
            <QuickNavItem icon="🕐" label="Old Stock"        count={`${s?.old_count   ?? '—'} items`} color="red"    onClick={() => onNavigate('old')} />
            <QuickNavItem icon="♻️" label="Recovered Stock"  count="tap to load"                       color="purple" onClick={() => onNavigate('recovered')} />
          </div>
        </>
      )}
    </div>
  );
}
