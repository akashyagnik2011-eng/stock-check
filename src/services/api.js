// src/services/api.js

const getBase = () =>
  localStorage.getItem('chemstock_api') ||
  process.env.REACT_APP_API_URL ||
  'http://localhost:8000/api/v1';

async function req(path, opts = {}) {
  const res = await fetch(getBase() + path, opts);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  dashboard:  ()             => req('/dashboard'),
  ready:      ()             => req('/ready'),
  newStock:   ()             => req('/new'),
  low:        ()             => req('/low'),
  old:        ()             => req('/old'),
  recovered:  ()             => req('/recovered'),
  whatsapp:   ()             => req('/whatsapp-message'),
  upload: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return req('/upload', { method: 'POST', body: fd });
  },
};
