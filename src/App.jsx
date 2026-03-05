// src/App.jsx
import React, { useState, useCallback, useRef } from 'react';
import Dashboard    from './pages/Dashboard';
import Upload       from './pages/Upload';
import StockList    from './pages/StockList';
import GlobalSearch from './pages/GlobalSearch';
import Settings     from './pages/Settings';
import { Toast }    from './components/UI';

// ── Icons ─────────────────────────────────────────────────────────────────────
const Icon = ({ d, active, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const ICONS = {
  grid:   ['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'],
  search: ['M11 4a7 7 0 100 14A7 7 0 0011 4z M21 21l-4.35-4.35'],
  check:  ['M22 11.08V12a10 10 0 11-5.93-9.14', 'M22 4L12 14.01l-3-3'],
  warn:   ['M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z M12 9v4 M12 17h.01'],
  dots:   ['M12 5a1 1 0 110-2 1 1 0 010 2z M12 13a1 1 0 110-2 1 1 0 010 2z M12 21a1 1 0 110-2 1 1 0 010 2z'],
  upload: ['M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4', 'M17 8l-5-5-5 5', 'M12 3v15'],
};

const TABS = [
  { id: 'dashboard', label: 'Home',   icon: 'grid' },
  { id: 'search',    label: 'Search', icon: 'search' },
  { id: 'ready',     label: 'Ready',  icon: 'check' },
  { id: 'low',       label: 'Alerts', icon: 'warn' },
  { id: 'more',      label: 'More',   icon: 'dots' },
];

const MORE_ITEMS = [
  { id: 'new',       label: 'New Stock' },
  { id: 'old',       label: 'Old Stock' },
  { id: 'recovered', label: 'Recovered' },
  { id: 'upload',    label: '📤 Upload' },
  { id: 'settings',  label: '⚙️ Config' },
];

// ── FAB (floating upload button) ──────────────────────────────────────────────
function FAB({ onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        position: 'fixed', right: 18,
        bottom: 'calc(var(--safe-b) + 78px)',
        width: 52, height: 52, borderRadius: '50%',
        background: 'var(--accent)', border: 'none',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 4px 20px rgba(0,229,180,0.4)',
        zIndex: 50, cursor: 'pointer',
        transition: 'transform 0.15s, box-shadow 0.15s',
      }}
      onMouseDown={e => e.currentTarget.style.transform = 'scale(0.92)'}
      onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
      onTouchStart={e => e.currentTarget.style.transform = 'scale(0.92)'}
      onTouchEnd={e => e.currentTarget.style.transform = 'scale(1)'}
      title="Upload PDF"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#080d1a" strokeWidth="2.5" strokeLinecap="round">
        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
        <polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
      </svg>
    </button>
  );
}

// ── Upload Sheet (slides up over any screen) ───────────────────────────────────
function UploadSheet({ open, onClose, onToast, onUploadDone }) {
  if (!open) return null;
  return (
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
        zIndex: 100, display: 'flex', alignItems: 'flex-end',
      }}
    >
      <div style={{
        background: 'var(--surf)', borderRadius: '22px 22px 0 0',
        width: '100%', maxHeight: '90vh', overflowY: 'auto',
        animation: 'slideUp 0.28s ease',
      }}>
        {/* Handle + header */}
        <div style={{
          padding: '14px 16px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          position: 'sticky', top: 0, background: 'var(--surf)', zIndex: 1,
          borderBottom: '1px solid var(--border)',
        }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.05rem' }}>
            Upload PDF
          </div>
          <button onClick={onClose} style={{
            background: 'var(--surf2)', border: 'none', borderRadius: '50%',
            width: 30, height: 30, color: 'var(--text2)', fontSize: '1rem',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          }}>✕</button>
        </div>
        <div style={{ paddingBottom: 'calc(var(--safe-b) + 16px)' }}>
          <Upload onToast={onToast} onUploadDone={() => { onUploadDone(); onClose(); }} />
        </div>
      </div>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab,         setTab]         = useState('dashboard');
  const [uploadOpen,  setUploadOpen]  = useState(false);
  const [toast,       setToast]       = useState({ msg: '', visible: false });
  const [dashKey,     setDashKey]     = useState(0);   // force dashboard refresh
  const timerRef = useRef(null);

  const showToast = useCallback((msg, dur = 2800) => {
    clearTimeout(timerRef.current);
    setToast({ msg, visible: true });
    timerRef.current = setTimeout(() => setToast(t => ({ ...t, visible: false })), dur);
  }, []);

  const isMoreChild = ['new','old','recovered','settings'].includes(tab);

  function renderPage() {
    switch (tab) {
      case 'dashboard': return <Dashboard key={dashKey} onNavigate={setTab} />;
      case 'search':    return <GlobalSearch />;
      case 'ready':     return <StockList type="ready"     onToast={showToast} />;
      case 'low':       return <StockList type="low"       onToast={showToast} />;
      case 'new':       return <StockList type="new"       onToast={showToast} />;
      case 'old':       return <StockList type="old"       onToast={showToast} />;
      case 'recovered': return <StockList type="recovered" onToast={showToast} />;
      case 'upload':    return <Upload onToast={showToast} onUploadDone={() => setDashKey(k => k + 1)} />;
      case 'settings':  return <Settings onToast={showToast} />;
      case 'more':      return <MoreMenu onNavigate={setTab} />;
      default:          return <Dashboard onNavigate={setTab} />;
    }
  }

  // Which tab bar item should be highlighted
  const activeTabId = isMoreChild || tab === 'upload' ? 'more'
    : TABS.find(t => t.id === tab)?.id || 'dashboard';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', minHeight: '100vh', background: 'var(--bg)' }}>

      {/* ── Header ── */}
      <header style={{
        paddingTop: 'calc(var(--safe-t) + 13px)', paddingBottom: 12,
        paddingLeft: 18, paddingRight: 18,
        background: 'rgba(8,13,26,0.9)', backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexShrink: 0, position: 'sticky', top: 0, zIndex: 10,
      }}>
        <div
          onClick={() => setTab('dashboard')}
          style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.02em', cursor: 'pointer' }}
        >
          Chem<span style={{ color: 'var(--accent)' }}>Stock</span>
          <span style={{ fontWeight: 400, fontSize: '0.6rem', color: 'var(--text2)', marginLeft: 5, letterSpacing: '0.1em', verticalAlign: 'middle' }}>AI</span>
        </div>

        {/* Contextual right-side sub-nav */}
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {isMoreChild && MORE_ITEMS.slice(0, 4).map(({ id, label }) => (
            <button key={id} onClick={() => setTab(id)} style={{
              padding: '5px 10px', borderRadius: 8,
              border: `1px solid ${tab === id ? 'var(--accent)' : 'var(--border)'}`,
              background: tab === id ? 'rgba(0,229,180,0.1)' : 'transparent',
              color: tab === id ? 'var(--accent)' : 'var(--text2)',
              fontSize: '0.75rem', fontWeight: tab === id ? 600 : 400, cursor: 'pointer',
            }}>
              {label}
            </button>
          ))}
          {/* Search shortcut always visible */}
          {tab !== 'search' && (
            <button onClick={() => setTab('search')} style={{
              background: 'var(--surf2)', border: '1px solid var(--border)',
              borderRadius: 10, padding: '7px 10px', color: 'var(--text2)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 5,
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <span style={{ fontSize: '12px' }}>Search</span>
            </button>
          )}
        </div>
      </header>

      {/* ── Main content ── */}
      <main style={{ flex: 1, overflowY: tab === 'search' ? 'hidden' : 'auto', overflowX: 'hidden', WebkitOverflowScrolling: 'touch', display: 'flex', flexDirection: 'column' }}>
        {renderPage()}
      </main>

      {/* ── Floating Upload Button (except on upload/search screens) ── */}
      {tab !== 'upload' && tab !== 'search' && (
        <FAB onClick={() => setUploadOpen(true)} />
      )}

      {/* ── Upload Sheet ── */}
      <UploadSheet
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onToast={showToast}
        onUploadDone={() => setDashKey(k => k + 1)}
      />

      {/* ── Tab Bar ── */}
      <nav style={{
        display: 'flex', gap: 2,
        padding: `8px 6px calc(var(--safe-b) + 8px)`,
        background: 'rgba(8,13,26,0.95)', backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)', borderTop: '1px solid var(--border)',
        flexShrink: 0,
      }}>
        {TABS.map(({ id, label, icon }) => {
          const active = activeTabId === id;
          return (
            <button key={id} onClick={() => setTab(id)} style={{
              flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
              gap: 3, padding: '6px 2px',
              background: active ? 'rgba(0,229,180,0.08)' : 'transparent',
              color: active ? 'var(--accent)' : 'var(--text2)',
              border: 'none', borderRadius: 12, transition: 'all 0.15s', cursor: 'pointer',
            }}>
              <Icon d={ICONS[icon]} active={active} />
              <span style={{ fontSize: '10px', fontWeight: active ? 600 : 400, letterSpacing: '0.02em' }}>{label}</span>
            </button>
          );
        })}
      </nav>

      <Toast message={toast.msg} visible={toast.visible} />
    </div>
  );
}

// ── More Menu ─────────────────────────────────────────────────────────────────
function MoreMenu({ onNavigate }) {
  const items = [
    { id: 'new',       icon: '✨', label: 'New Stock',       sub: 'Items added since last upload', color: 'var(--blue)' },
    { id: 'old',       icon: '🕐', label: 'Old Stock',       sub: 'Lot age over 120 days',         color: 'var(--danger)' },
    { id: 'recovered', icon: '♻️', label: 'Recovered Stock', sub: 'Recovered / reclaimed chemicals', color: 'var(--purple)' },
    { id: 'upload',    icon: '📤', label: 'Upload PDF',      sub: 'Import a new warehouse snapshot', color: 'var(--accent)' },
    { id: 'settings',  icon: '⚙️', label: 'Settings',        sub: 'API URL and app config',         color: 'var(--text2)' },
  ];
  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map(({ id, icon, label, sub, color }) => (
          <button key={id} onClick={() => onNavigate(id)} style={{
            display: 'flex', alignItems: 'center', gap: 14,
            background: 'var(--surf)', border: '1px solid var(--border)',
            borderRadius: 14, padding: '14px 16px', width: '100%',
            textAlign: 'left', cursor: 'pointer', animation: 'fadeUp 0.25s ease both',
            transition: 'background 0.15s',
          }}>
            <div style={{
              width: 42, height: 42, borderRadius: 12,
              background: `${color}15`, border: `1px solid ${color}30`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.2rem', flexShrink: 0,
            }}>
              {icon}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text)' }}>{label}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text2)', marginTop: 2 }}>{sub}</div>
            </div>
            <div style={{ marginLeft: 'auto', color: 'var(--text3)', fontSize: '1.1rem' }}>›</div>
          </button>
        ))}
      </div>
    </div>
  );
}
