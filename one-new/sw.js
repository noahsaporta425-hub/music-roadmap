// Keeps First Spin working offline. App files refresh in the background; covers are kept once seen.
const APP = 'one-new-app-9968c610', ART = 'one-new-art', FILES = ["./", "app.js?v=9968c610", "manifest.webmanifest", "icon-192.png", "icon.svg", "sg-400.woff2", "sg-500.woff2", "sg-600.woff2", "sg-700.woff2", "sg-800.woff2"], MAX = 500;
self.addEventListener('install', (e) => e.waitUntil(caches.open(APP).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('one-new-app-') && n !== APP).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (/(^|\.)(scdn\.co|mzstatic\.com)$/.test(u.hostname) && e.request.destination === 'image')
    return e.respondWith(caches.open(ART).then(async (c) => {
      const hit = await c.match(e.request.url); if (hit) return hit;
      const r = await fetch(e.request.url, { mode: 'cors', credentials: 'omit' }).catch(() => fetch(e.request));
      if (r.ok) { await c.put(e.request.url, r.clone()).catch(() => {}); c.keys().then((k) => k.length > MAX && c.delete(k[0])); }
      return r;
    }));
  if (u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  if (e.request.mode === 'navigate') return e.respondWith(fetch(e.request).then((r) => { if (r.ok && u.pathname === new URL('./', location).pathname) caches.open(APP).then((c) => c.put('./', r.clone())); return r.clone(); }).catch(() => caches.match('./')));
  e.respondWith(caches.match(e.request, { ignoreSearch: false }).then((r) => r || fetch(e.request)));
});
