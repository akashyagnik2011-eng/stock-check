// src/pages/Settings.jsx
import React, { useState } from 'react';
import { Btn } from '../components/UI';

export default function Settings({ onToast }) {
  const [url, setUrl] = useState(
    localStorage.getItem('chemstock_api') ||
    process.env.REACT_APP_API_URL ||
    'http://localhost:8000/api/v1'
  );
  const [saved, setSaved] = useState(false);

  function save() {
    const clean = url.trim().replace(/\/$/, '');
    localStorage.setItem('chemstock_api', clean);
    setSaved(true);
    onToast('✅ Saved — reload app to apply');
    setTimeout(() => setSaved(false), 3000);
  }

  const rows = [
    ['App Version', '1.0.0'],
    ['Framework', 'React 18'],
    ['Deploy', 'Vercel'],
  ];

  return (
    <div style={{ padding: 16 }}>
      <div style={{
        background: 'var(--surf)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius)', overflow: 'hidden', marginBottom: 16,
        animation: 'fadeUp 0.3s ease both',
      }}>
        <div style={{
          padding: '12px 16px', borderBottom: '1px solid var(--border)',
          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.85rem',
          color: 'var(--text2)', letterSpacing: '0.06em', textTransform: 'uppercase',
        }}>
          Backend API
        </div>
        <div style={{ padding: '14px 16px' }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text2)', marginBottom: 8 }}>
            API Base URL
          </div>
          <input
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="http://localhost:8000/api/v1"
            style={{
              width: '100%', background: 'var(--surf2)',
              border: '1px solid var(--border2)', borderRadius: 8,
              padding: '10px 12px', color: 'var(--text)',
              fontFamily: 'var(--font-mono)', fontSize: '0.8rem', outline: 'none',
            }}
          />
          <div style={{ fontSize: '11px', color: 'var(--text3)', marginTop: 8, lineHeight: 1.5 }}>
            For local use on the same WiFi:<br />
            <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
              http://&lt;your-mac-ip&gt;:8000/api/v1
            </span>
          </div>
        </div>
      </div>

      <Btn onClick={save} style={{ marginBottom: 20 }}>
        {saved ? '✅ Saved!' : 'Save Settings'}
      </Btn>

      {/* About */}
      <div style={{
        background: 'var(--surf)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius)', overflow: 'hidden',
        animation: 'fadeUp 0.35s ease both',
      }}>
        <div style={{
          padding: '12px 16px', borderBottom: '1px solid var(--border)',
          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.85rem',
          color: 'var(--text2)', letterSpacing: '0.06em', textTransform: 'uppercase',
        }}>
          About
        </div>
        {rows.map(([k, v], i) => (
          <div key={k} style={{
            display: 'flex', justifyContent: 'space-between',
            padding: '12px 16px', fontSize: '0.88rem',
            borderBottom: i < rows.length - 1 ? '1px solid var(--border)' : 'none',
          }}>
            <span style={{ color: 'var(--text2)' }}>{k}</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>{v}</span>
          </div>
        ))}
      </div>

      <div style={{
        marginTop: 20, padding: '14px 16px',
        background: 'rgba(0,229,180,0.05)', border: '1px solid rgba(0,229,180,0.15)',
        borderRadius: 'var(--radius)', fontSize: '12px', color: 'var(--text2)', lineHeight: 1.7,
        animation: 'fadeUp 0.4s ease both',
      }}>
        <strong style={{ color: 'var(--accent)' }}>📱 Add to iPhone Home Screen</strong><br />
        In Safari → tap Share (↑) → "Add to Home Screen" → Add.<br />
        The app will open full-screen like a native app.
      </div>
    </div>
  );
}
