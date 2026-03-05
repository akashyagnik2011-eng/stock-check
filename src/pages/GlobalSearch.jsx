// src/pages/GlobalSearch.jsx
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { api } from '../services/api';
import StockItemRow from '../components/StockItemRow';
import { Spinner, Empty } from '../components/UI';

const CATEGORIES = [
  { key: 'ready',     label: 'Ready',    color: 'green',  fetcher: () => api.ready() },
  { key: 'new',       label: 'New',       color: 'blue',   fetcher: () => api.newStock() },
  { key: 'low',       label: 'Low Qty',   color: 'warn',   fetcher: () => api.low() },
  { key: 'old',       label: 'Old Stock', color: 'red',    fetcher: () => api.old() },
  { key: 'recovered', label: 'Recovered', color: 'purple', fetcher: () => api.recovered() },
];

const COLOR_VAR = {
  green:  'var(--accent)',
  blue:   'var(--blue)',
  warn:   'var(--warn)',
  red:    'var(--danger)',
  purple: 'var(--purple)',
};

export default function GlobalSearch() {
  const inputRef          = useRef();
  const [query,           setQuery]         = useState('');
  const [allItems,        setAllItems]       = useState([]);
  const [loading,         setLoading]        = useState(true);
  const [error,           setError]          = useState(null);
  const [focused,         setFocused]        = useState(false);
  const [activeFilter,    setActiveFilter]   = useState('all');

  useEffect(() => {
    let cancelled = false;
    async function loadAll() {
      setLoading(true);
      setError(null);
      try {
        const results = await Promise.allSettled(
          CATEGORIES.map(c =>
            c.fetcher().then(items =>
              items.map(item => ({ ...item, _cat: c.key, _color: c.color, _label: c.label }))
            )
          )
        );
        if (cancelled) return;
        const merged = results
          .filter(r => r.status === 'fulfilled')
          .flatMap(r => r.value);
        const seen = new Set();
        const deduped = merged.filter(i => {
          const key = `${i._cat}-${i.id}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
        setAllItems(deduped);
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadAll();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const t = setTimeout(() => inputRef.current && inputRef.current.focus(), 100);
    return () => clearTimeout(t);
  }, []);

  const filtered = useMemo(() => {
    const base = activeFilter === 'all'
      ? allItems
      : allItems.filter(i => i._cat === activeFilter);
    if (!query.trim()) return base;
    const q = query.toLowerCase();
    return base.filter(i =>
      i.item.toLowerCase().includes(q) ||
      (i.lot  || '').toLowerCase().includes(q) ||
      (i.unit || '').toLowerCase().includes(q) ||
      (i.type || '').toLowerCase().includes(q)
    );
  }, [query, allItems, activeFilter]);

  const grouped = useMemo(() => {
    const groups = {};
    filtered.forEach(item => {
      if (!groups[item._cat]) {
        groups[item._cat] = { label: item._label, color: item._color, items: [] };
      }
      groups[item._cat].items.push(item);
    });
    return groups;
  }, [filtered]);

  const totalDrums = useMemo(
    () => filtered.reduce((s, i) => s + (i.drums || 0), 0),
    [filtered]
  );

  function clearSearch() {
    setQuery('');
    if (inputRef.current) inputRef.current.focus();
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Sticky search header */}
      <div style={{ padding: '12px 16px 8px', background: 'var(--bg)', position: 'sticky', top: 0, zIndex: 5, borderBottom: '1px solid var(--border)' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          background: focused ? 'var(--surf2)' : 'var(--surf)',
          border: `1.5px solid ${focused ? 'var(--accent)' : 'var(--border)'}`,
          borderRadius: 14, padding: '11px 14px', transition: 'all 0.2s',
          boxShadow: focused ? '0 0 0 3px rgba(0,229,180,0.1)' : 'none',
        }}>
          {loading
            ? <Spinner size={18} />
            : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text2)" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            )
          }
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Search all stock — product, lot, type…"
            style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text)', fontSize: '0.97rem', fontFamily: 'var(--font-body)' }}
          />
          {query && (
            <button onClick={clearSearch} style={{
              background: 'var(--surf3)', border: 'none', borderRadius: '50%',
              width: 20, height: 20, color: 'var(--text2)', fontSize: '11px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            }}>✕</button>
          )}
        </div>

        {/* Category filter pills */}
        <div style={{ display: 'flex', gap: 6, marginTop: 10, overflowX: 'auto', paddingBottom: 2, scrollbarWidth: 'none' }}>
          {[{ key: 'all', label: 'All', color: null }, ...CATEGORIES].map(({ key, label, color }) => {
            const active = activeFilter === key;
            const col = active && color ? COLOR_VAR[color] : active ? 'var(--accent)' : 'var(--text2)';
            return (
              <button key={key} onClick={() => setActiveFilter(key)} style={{
                flexShrink: 0, padding: '5px 13px', borderRadius: 20,
                border: `1px solid ${active ? col : 'var(--border)'}`,
                background: active ? `${col}18` : 'var(--surf)',
                color: active ? col : 'var(--text2)',
                fontSize: '12px', fontWeight: active ? 600 : 400,
                cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'var(--font-body)',
              }}>
                {label}
                {key !== 'all' && !loading && (
                  <span style={{ marginLeft: 4, opacity: 0.6, fontSize: '11px' }}>
                    {allItems.filter(i => i._cat === key).length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {!loading && filtered.length > 0 && (
          <div style={{ display: 'flex', gap: 14, marginTop: 8, fontSize: '11px', color: 'var(--text2)', fontFamily: 'var(--font-mono)' }}>
            <span><span style={{ color: 'var(--accent)' }}>{filtered.length}</span> products</span>
            <span><span style={{ color: 'var(--blue)' }}>{totalDrums}</span> drums</span>
            {query && <span>matching "<span style={{ color: 'var(--text)' }}>{query}</span>"</span>}
          </div>
        )}
      </div>

      {/* Results */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px 24px', WebkitOverflowScrolling: 'touch' }}>
        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 60, gap: 12 }}>
            <Spinner size={36} />
            <div style={{ color: 'var(--text2)', fontSize: '0.85rem' }}>Loading all stock…</div>
          </div>
        )}

        {error && (
          <div style={{ padding: '14px 16px', background: 'rgba(255,92,92,0.08)', border: '1px solid rgba(255,92,92,0.2)', borderRadius: 12, fontSize: '0.85rem', color: '#ff9999', lineHeight: 1.5 }}>
            ⚠️ {error}<br /><span style={{ opacity: 0.7 }}>Check your API URL in Settings.</span>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <Empty
            icon="🔍"
            title={query ? `No results for "${query}"` : 'No stock data'}
            sub={query ? 'Try a different product name, lot number, or type.' : 'Upload a PDF first to populate stock.'}
          />
        )}

        {!loading && !error && filtered.length > 0 && (
          activeFilter === 'all'
            ? Object.entries(grouped).map(([cat, { label, color, items }]) => (
                <div key={cat} style={{ marginBottom: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.82rem', color: COLOR_VAR[color], letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                      {label}
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', background: `${COLOR_VAR[color]}18`, color: COLOR_VAR[color], padding: '2px 7px', borderRadius: 20 }}>
                      {items.length}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {items.map((item, i) => (
                      <div key={`${item._cat}-${item.id || i}`} style={{ animationDelay: `${i * 0.02}s` }}>
                        <StockItemRow item={item} color={item._color} />
                      </div>
                    ))}
                  </div>
                </div>
              ))
            : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {filtered.map((item, i) => (
                  <div key={`${item._cat}-${item.id || i}`} style={{ animationDelay: `${i * 0.02}s` }}>
                    <StockItemRow item={item} color={item._color} />
                  </div>
                ))}
              </div>
            )
        )}
      </div>
    </div>
  );
}
