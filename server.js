// يربط البوابة بالخادم. ضع رابط الخادم بين علامتي التنصيص.
const SERVER = "https://script.google.com/macros/s/AKfycbzf6LI4ubUxEDIL-hviRC6JtNfoYKh2LyfiD1heGvdAxfqckztH7d9zvYIzLRhEYFDTIQ/exec";
{
  const real = window.fetch.bind(window), KEY = 'portal', get = () => { try { return sessionStorage.getItem(KEY) || ''; } catch { return ''; } }, set = v => { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); } catch {} };
  const b64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1] || ''); r.onerror = no; r.readAsDataURL(f); });
  const call = async (m, url, b) => { const r = await (await real(SERVER, { method: 'POST', body: JSON.stringify({ m, url, b, t: get() }) })).json(); if (r.b.token) { set(r.b.token); delete r.b.token; } if (url === '/logout' || r.s === 401) set(''); return r; };
  window.fetch = async (url, o = {}) => {
    const b = o.body instanceof Blob ? { name: decodeURIComponent(o.headers['X-File-Name']), data: await b64(o.body) } : o.body ? JSON.parse(o.body) : {};
    const r = await call(o.method || 'GET', url.replace('/api', ''), b);
    return new Response(JSON.stringify(r.b), { status: r.s });
  };
  document.addEventListener('click', async e => {
    const a = e.target.closest('a[href^="/"]'); if (!a) return; e.preventDefault(); const h = a.getAttribute('href');
    if (!h.startsWith('/api/files/')) return location.assign(h === '/request' ? 'request.html' : './');
    const r = await call('GET', h.replace('/api', '')); if (r.s !== 200) return alert(r.b.error);
    const u = URL.createObjectURL(new Blob([Uint8Array.from(atob(r.b.data), c => c.charCodeAt(0))])), l = Object.assign(document.createElement('a'), { href: u, download: r.b.name }); l.click(); setTimeout(() => URL.revokeObjectURL(u), 1e4);
  });
}
