// src/pages/StockList.jsx
import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { api } from '../services/api';
import { useList } from '../hooks/useStockData';
import { SearchBar, Badge, SectionHeader, LoadingScreen, Empty, ErrorMsg, Sheet, Btn } from '../components/UI';
import StockItemRow from '../components/StockItemRow';

const CONFIG = {
  ready:     { label: 'Ready to Sell',   color: 'green',  badge: 'green',  icon: '✅', showShare: true },
  new:       { label: 'New Stock',        color: 'blue',   badge: 'blue',   icon: '✨', showShare: false },
  low:       { label: 'Low Quantity',     color: 'warn',   badge: 'warn',   icon: '⚠️', showShare: false },
  old:       { label: 'Old Stock',        color: 'red',    badge: 'red',    icon: '🕐', showShare: false },
  recovered: { label: 'Recovered Stock',  color: 'purple', badge: 'purple', icon: '♻️', showShare: false },
};

const FETCHERS = {
  ready:     () => api.ready(),
  new:       () => api.newStock(),
  low:       () => api.low(),
  old:       () => api.old(),
  recovered: () => api.recovered(),
};

export default function StockList({ type, onToast }) {
  const cfg = CONFIG[type] || CONFIG.ready;
  const fetcher = useCallback(() => FETCHERS[type](), [type]);
  const { items, loading, error, load } = useList(fetcher);
  const [search,    setSearch]    = useState('');
  const [waOpen,    setWaOpen]    = useState(false);
  const [waMsg,     setWaMsg]     = useState('');
  const [waLoading, setWaLoading] = useState(false);

  useEffect(() => { load(); setSearch(''); }, [load, type]);

  const filtered = useMemo(() => {
    if (!search.trim()) return items;
    const q = search.toLowerCase();
    return items.filter(i =>
      i.item.toLowerCase().includes(q) ||
      (i.lot || '').toLowerCase().includes(q)
    );
  }, [items, search]);

  const openWhatsApp = useCallback(async () => {
    setWaLoading(true);
    try {
      const d = await api.whatsapp();
      setWaMsg(d.message);
      setWaOpen(true);
    } catch (e) {
      onToast('❌ ' + e.message);
    } finally {
      setWaLoading(false);
    }
  }, [onToast]);

  const copyMsg = useCallback(() => {
    navigator.clipboard.writeText(waMsg).then(() => {
      onToast('📋 Copied to clipboard');
      setWaOpen(false);
    });
  }, [waMsg, onToast]);

  const sendWA = useCallback(() => {
    window.open('https://wa.me/?text=' + encodeURIComponent(waMsg), '_blank');
  }, [waMsg]);

  const totalDrums = filtered.reduce((s, i) => s + (i.drums || 0), 0);

  if (loading) return <LoadingScreen label={`Loading ${cfg.label}…`} />;

  return (
    <div style={{ padding: 16 }}>
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search product or lot…"
        actions={
          cfg.showShare ? (
            <button onClick={openWhatsApp} disabled={waLoading} style={{
              background: 'none', border: 'none', fontSize: '1.1rem', padding: 0,
              opacity: waLoading ? 0.4 : 1, cursor: 'pointer',
            }}>
              📤
            </button>
          ) : null
        }
      />

      {error && <ErrorMsg msg={error} />}

      <SectionHeader
        title={cfg.label}
        right={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {filtered.length > 0 && (
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text2)' }}>
                {totalDrums} drums
              </span>
            )}
            <Badge label={`${filtered.length} items`} variant={cfg.badge} />
          </div>
        }
      />

      {filtered.length === 0 && !error ? (
        <Empty
          icon={cfg.icon}
          title={`No ${cfg.label}`}
          sub={items.length === 0 ? 'Upload a PDF to populate this list.' : 'No results match your search.'}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {filtered.map((item, i) => (
            <div key={item.id || i} style={{ animationDelay: `${Math.min(i * 0.03, 0.3)}s` }}>
              <StockItemRow item={item} color={cfg.color} />
            </div>
          ))}
        </div>
      )}

      <Sheet open={waOpen} onClose={() => setWaOpen(false)}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          📤 Sales Message
        </div>
        <div style={{
          background: 'var(--surf2)', borderRadius: 12, padding: 14, marginBottom: 14,
          fontFamily: 'var(--font-mono)', fontSize: '0.8rem', lineHeight: 1.8,
          whiteSpace: 'pre-wrap', wordBreak: 'break-word', minHeight: 100,
        }}>
          {waMsg}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Btn variant="secondary" onClick={copyMsg} style={{ flex: 1 }}>📋 Copy</Btn>
          <Btn variant="whatsapp"  onClick={sendWA}  style={{ flex: 1 }}>WhatsApp ›</Btn>
        </div>
      </Sheet>
    </div>
  );
}
