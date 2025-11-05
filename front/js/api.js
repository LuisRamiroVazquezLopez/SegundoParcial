const API_BASE = 'http://localhost:3000/api';

async function apiPost(path, body, opts={}) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json', ...(opts.headers||{}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { method: 'POST', headers, body: JSON.stringify(body||{}) });
  if (!res.ok) {
    let errorText = 'Error';
    try { const j = await res.json(); errorText = j.error || JSON.stringify(j); } catch {}
    throw new Error(errorText);
  }
  const ct = res.headers.get('Content-Type') || '';
  if (ct.includes('application/pdf')) return res; // devolver Response para blobs
  return res.json();
}

async function apiDownloadPdf(path, filename) {
  const res = await apiPost(path, {});
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename || 'certificado.pdf'; a.click();
  URL.revokeObjectURL(url);
}

window.API = { post: apiPost, downloadPdf: apiDownloadPdf };
