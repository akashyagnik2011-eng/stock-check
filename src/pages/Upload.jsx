// src/pages/Upload.jsx
import React, { useRef, useState, useEffect } from 'react';
import { api } from '../services/api';
import { Btn, Spinner } from '../components/UI';

const STEPS = ['Uploading…', 'Parsing tables…', 'Storing snapshot…', 'Done!'];

export default function Upload({ onToast, onUploadDone }) {
  const inputRef    = useRef();
  const [loading,   setLoading]   = useState(false);
  const [step,      setStep]      = useState(0);
  const [result,    setResult]    = useState(null);
  const [error,     setError]     = useState(null);
  const [dragging,  setDragging]  = useState(false);
  const [history,   setHistory]   = useState(() => {
    try { return JSON.parse(localStorage.getItem('chemstock_uploads') || '[]'); }
    catch { return []; }
  });

  useEffect(() => {
    if (!loading) { setStep(0); return; }
    const t1 = setTimeout(() => setStep(1), 600);
    const t2 = setTimeout(() => setStep(2), 2200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [loading]);

  async function handleFile(file) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      onToast('⚠️ Only PDF files are accepted'); return;
    }
    if (file.size > 50 * 1024 * 1024) {
      onToast('⚠️ File too large — max 50 MB'); return;
    }
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await api.upload(file);
      setStep(3); setResult(res);
      const entry = { id: res.snapshot_id, name: res.file_name, items: res.items_parsed, date: new Date().toISOString() };
      const next = [entry, ...history].slice(0, 5);
      setHistory(next);
      localStorage.setItem('chemstock_uploads', JSON.stringify(next));
      onToast(`✅ ${res.items_parsed} items extracted`);
      if (onUploadDone) onUploadDone();
    } catch (e) {
      setError(e.message); onToast('❌ Upload failed');
    } finally {
      setTimeout(() => setLoading(false), 400);
    }
  }

  const onDrop = e => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); };

  return (
    <div style={{ padding: 16 }}>
      {/* Drop zone */}
      <div
        onClick={() => !loading && inputRef.current.click()}
        onDrop={onDrop}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        style={{
          border: `2px dashed ${dragging ? 'var(--accent)' : loading ? 'rgba(0,229,180,0.4)' : 'rgba(0,229,180,0.2)'}`,
          borderRadius: 20, padding: '36px 24px', textAlign: 'center',
          cursor: loading ? 'default' : 'pointer', marginBottom: 14,
          background: dragging ? 'rgba(0,229,180,0.07)' : loading ? 'rgba(0,229,180,0.04)' : 'rgba(0,229,180,0.02)',
          transition: 'all 0.2s', animation: 'fadeUp 0.3s ease both', userSelect: 'none',
        }}
      >
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', background: 'rgba(0,229,180,0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: 16, position: 'relative',
            }}>
              <Spinner size={40} />
              <span style={{ position: 'absolute', fontSize: '1.2rem' }}>📄</span>
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', marginBottom: 16 }}>
              {STEPS[step]}
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {[0,1,2].map(i => (
                <React.Fragment key={i}>
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: i <= step ? 'var(--accent)' : 'var(--surf3)',
                    transition: 'all 0.3s',
                    boxShadow: i === step && step < 3 ? '0 0 8px var(--accent)' : 'none',
                    animation: i === step && step < 3 ? 'pulse 1s ease infinite' : 'none',
                  }} />
                  {i < 2 && <div style={{ width: 20, height: 1, background: i < step ? 'var(--accent)' : 'var(--surf3)', transition: 'all 0.4s' }} />}
                </React.Fragment>
              ))}
            </div>
            <div style={{ color: 'var(--text2)', fontSize: '0.78rem', marginTop: 12 }}>Extracting stock tables…</div>
          </div>
        ) : result ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(0,229,180,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', marginBottom: 4 }}>✅</div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--accent)' }}>Upload complete</div>
            <div style={{ color: 'var(--text2)', fontSize: '0.82rem' }}>Tap to upload another PDF</div>
          </div>
        ) : (
          <>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(0,229,180,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', margin: '0 auto 14px', border: '1px solid rgba(0,229,180,0.15)' }}>📄</div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.05rem', marginBottom: 6 }}>Upload Warehouse PDF</div>
            <div style={{ color: 'var(--text2)', fontSize: '0.84rem', lineHeight: 1.7 }}>
              Tap to browse files<br />
              <span style={{ fontSize: '0.78rem', opacity: 0.7 }}>Max 50 MB · PDF only</span>
            </div>
          </>
        )}
      </div>

      <input ref={inputRef} type="file" accept=".pdf,application/pdf" style={{ display: 'none' }}
        onChange={e => { handleFile(e.target.files[0]); e.target.value = ''; }} />

      {!loading && (
        <Btn onClick={() => inputRef.current.click()} style={{ marginBottom: 14 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
          Select PDF File
        </Btn>
      )}

      {error && (
        <div style={{ marginBottom: 14, padding: '14px 16px', background: 'rgba(255,92,92,0.08)', border: '1px solid rgba(255,92,92,0.2)', borderRadius: 12, fontSize: '0.85rem', color: '#ff9999', lineHeight: 1.5, animation: 'fadeUp 0.25s ease both' }}>
          ⚠️ {error}
        </div>
      )}

      {result && (
        <div style={{ marginBottom: 14, padding: '16px', background: 'rgba(0,229,180,0.06)', border: '1px solid rgba(0,229,180,0.18)', borderRadius: 14, animation: 'fadeUp 0.25s ease both' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--accent)', marginBottom: 12, fontSize: '11px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Snapshot created</div>
          {[['File name', result.file_name], ['Items parsed', result.items_parsed], ['Snapshot ID', `#${result.snapshot_id}`]].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', fontSize: '0.88rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <span style={{ color: 'var(--text2)' }}>{k}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', maxWidth: '55%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textAlign: 'right' }}>{v}</span>
            </div>
          ))}
        </div>
      )}

      {/* Expected columns */}
      <div style={{ padding: '14px 16px', background: 'var(--surf)', border: '1px solid var(--border)', borderRadius: 14, animation: 'fadeUp 0.35s ease both', marginBottom: 14 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.82rem', marginBottom: 8 }}>Expected PDF columns</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {['Item', 'Lot No', 'Unit', 'Drums', 'Quantity', 'Type'].map(col => (
            <span key={col} style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', background: 'var(--surf2)', border: '1px solid var(--border)', padding: '3px 9px', borderRadius: 6, color: 'var(--text2)' }}>{col}</span>
          ))}
        </div>
      </div>

      {/* Upload history */}
      {history.length > 0 && (
        <div style={{ animation: 'fadeUp 0.4s ease both' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '11px', color: 'var(--text2)', marginBottom: 8, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Recent uploads</div>
          <div style={{ background: 'var(--surf)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
            {history.map((h, i) => (
              <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', borderBottom: i < history.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(0,229,180,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>📄</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.name}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text2)', marginTop: 2, fontFamily: 'var(--font-mono)' }}>
                    {h.items} items · {new Date(h.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </div>
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text3)' }}>#{h.id}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
