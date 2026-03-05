// src/components/StockItemRow.jsx
import React from 'react';
import { Pill } from './UI';

const fmt = n => Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 0 });

const COLOR_MAP = {
  green:  'var(--accent)',
  blue:   'var(--blue)',
  warn:   'var(--warn)',
  red:    'var(--danger)',
  purple: 'var(--purple)',
};

export default function StockItemRow({ item, color = 'green' }) {
  const accentColor = COLOR_MAP[color] || COLOR_MAP.green;
  const typeVariant = (item.type || '').toLowerCase() === 'recovered' ? 'warn' : 'blue';

  return (
    <div style={{
      background: 'var(--surf)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius)',
      overflow: 'hidden',
      animation: 'fadeUp 0.25s ease both',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px' }}>
        {/* Left */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontWeight: 500, fontSize: '0.92rem',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {item.item}
          </div>
          <div style={{ display: 'flex', gap: 5, marginTop: 6, flexWrap: 'wrap' }}>
            {item.type && <Pill text={item.type} variant={typeVariant} />}
            {item.lot   && <Pill text={item.lot}  variant="gray" />}
            {item.unit  && <Pill text={item.unit} variant="blue" />}
          </div>
        </div>

        {/* Right */}
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{
            fontFamily: 'var(--font-display)', fontWeight: 800,
            fontSize: '1.35rem', color: accentColor, lineHeight: 1,
          }}>
            {item.drums ?? '—'}
          </div>
          <div style={{ fontSize: '10px', color: 'var(--text3)', marginTop: 2 }}>drums</div>
          {item.quantity && (
            <div style={{ fontSize: '11px', color: 'var(--text2)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
              {fmt(item.quantity)}
            </div>
          )}
        </div>
      </div>

      {/* Age strip for old stock */}
      {item.age_days && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '5px 14px',
          background: 'rgba(255,92,92,0.07)',
          borderTop: '1px solid rgba(255,92,92,0.12)',
          fontSize: '11px', color: '#ff9999',
        }}>
          ⏱ Lot age: <strong>{item.age_days} days</strong>
        </div>
      )}
    </div>
  );
}
