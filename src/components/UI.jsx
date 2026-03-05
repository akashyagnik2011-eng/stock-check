// src/components/UI.jsx
import React from 'react';

// ── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ size = 36, color = 'var(--accent)' }) {
  return (
    <div style={{
      width: size, height: size,
      border: `3px solid rgba(0,229,180,0.15)`,
      borderTopColor: color,
      borderRadius: '50%',
      animation: 'spin 0.75s linear infinite',
      flexShrink: 0,
    }} />
  );
}

// ── LoadingScreen ─────────────────────────────────────────────────────────────
export function LoadingScreen({ label = 'Loading…' }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', height: '100%', gap: 16,
    }}>
      <Spinner size={44} />
      <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', color: 'var(--text2)' }}>
        {label}
      </span>
    </div>
  );
}

// ── Empty State ───────────────────────────────────────────────────────────────
export function Empty({ icon = '📭', title, sub }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '60px 24px', gap: 10, textAlign: 'center',
    }}>
      <div style={{ fontSize: '3rem', opacity: 0.35 }}>{icon}</div>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem' }}>{title}</div>
      {sub && <div style={{ color: 'var(--text2)', fontSize: '0.85rem', lineHeight: 1.6 }}>{sub}</div>}
    </div>
  );
}

// ── Error ─────────────────────────────────────────────────────────────────────
export function ErrorMsg({ msg }) {
  return (
    <div style={{
      margin: 16, padding: '14px 16px',
      background: 'rgba(255,92,92,0.08)',
      border: '1px solid rgba(255,92,92,0.2)',
      borderRadius: 'var(--radius)', fontSize: '0.85rem', color: '#ff9999', lineHeight: 1.5,
    }}>
      ⚠️ {msg}
    </div>
  );
}

// ── Badge ─────────────────────────────────────────────────────────────────────
const BADGE_STYLES = {
  green:  { bg: 'rgba(0,229,180,0.12)',  color: 'var(--accent)' },
  blue:   { bg: 'rgba(77,159,255,0.12)', color: 'var(--blue)' },
  warn:   { bg: 'rgba(255,179,68,0.12)', color: 'var(--warn)' },
  red:    { bg: 'rgba(255,92,92,0.12)',  color: 'var(--danger)' },
  purple: { bg: 'rgba(180,141,255,0.12)',color: 'var(--purple)' },
  gray:   { bg: 'rgba(255,255,255,0.07)',color: 'var(--text2)' },
};

export function Badge({ label, variant = 'gray', style = {} }) {
  const s = BADGE_STYLES[variant] || BADGE_STYLES.gray;
  return (
    <span style={{
      fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 500,
      padding: '2px 8px', borderRadius: 20,
      background: s.bg, color: s.color,
      whiteSpace: 'nowrap', ...style,
    }}>
      {label}
    </span>
  );
}

// ── Pill ──────────────────────────────────────────────────────────────────────
export function Pill({ text, variant = 'gray' }) {
  const s = BADGE_STYLES[variant] || BADGE_STYLES.gray;
  return (
    <span style={{
      fontFamily: 'var(--font-mono)', fontSize: '10px', padding: '2px 7px',
      borderRadius: 6, background: s.bg, color: s.color, whiteSpace: 'nowrap',
    }}>
      {text}
    </span>
  );
}

// ── Button ────────────────────────────────────────────────────────────────────
export function Btn({ children, onClick, variant = 'primary', style = {}, disabled = false }) {
  const base = {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: 8, width: '100%', padding: '13px 16px', borderRadius: 'var(--radius)',
    border: 'none', fontWeight: 500, fontSize: '0.95rem',
    transition: 'all 0.15s', opacity: disabled ? 0.5 : 1,
    cursor: disabled ? 'not-allowed' : 'pointer',
  };
  const variants = {
    primary:   { background: 'var(--accent)',  color: '#080d1a' },
    secondary: { background: 'var(--surf2)',   color: 'var(--text)', border: '1px solid var(--border2)' },
    danger:    { background: 'rgba(255,92,92,0.15)', color: 'var(--danger)', border: '1px solid rgba(255,92,92,0.2)' },
    whatsapp:  { background: '#25d366',        color: '#fff' },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant], ...style }}>
      {children}
    </button>
  );
}

// ── Section Header ────────────────────────────────────────────────────────────
export function SectionHeader({ title, right }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem' }}>{title}</div>
      {right}
    </div>
  );
}

// ── Search Bar ────────────────────────────────────────────────────────────────
export function SearchBar({ value, onChange, placeholder = 'Search…', actions }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      background: 'var(--surf2)', border: '1px solid var(--border)',
      borderRadius: 10, padding: '8px 12px', marginBottom: 12,
    }}>
      <span style={{ fontSize: '0.9rem', opacity: 0.5 }}>🔍</span>
      <input
        value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          flex: 1, background: 'transparent', border: 'none', outline: 'none',
          color: 'var(--text)', fontSize: '0.9rem',
        }}
      />
      {actions}
    </div>
  );
}

// ── Toast ─────────────────────────────────────────────────────────────────────
export function Toast({ message, visible }) {
  return (
    <div style={{
      position: 'fixed', bottom: 'calc(var(--safe-b) + 78px)', left: '50%',
      transform: `translateX(-50%) translateY(${visible ? 0 : 12}px)`,
      background: 'var(--surf3)', border: '1px solid var(--border2)',
      padding: '9px 18px', borderRadius: 24,
      fontSize: '0.82rem', opacity: visible ? 1 : 0,
      transition: 'all 0.25s', zIndex: 300, whiteSpace: 'nowrap',
      pointerEvents: 'none',
    }}>
      {message}
    </div>
  );
}

// ── Sheet (bottom drawer) ─────────────────────────────────────────────────────
export function Sheet({ open, onClose, children }) {
  if (!open) return null;
  return (
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)',
        zIndex: 200, display: 'flex', alignItems: 'flex-end',
      }}
    >
      <div style={{
        background: 'var(--surf)', borderRadius: '20px 20px 0 0',
        padding: `20px 20px calc(var(--safe-b) + 20px)`,
        width: '100%', maxHeight: '85vh', overflowY: 'auto',
        animation: 'slideUp 0.28s ease',
      }}>
        <div style={{
          width: 36, height: 4, background: 'var(--border2)',
          borderRadius: 2, margin: '0 auto 18px',
        }} />
        {children}
      </div>
    </div>
  );
}
