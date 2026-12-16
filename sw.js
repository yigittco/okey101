// 101 Okey çevrimdışı önbelleği
// Sayfa: önce ağ (en çok 1,5 sn beklenir, gelmezse kayıtlı sürüm açılır, yenisi arkadan kaydedilir)
// Diğer dosyalar (kütüphaneler, yazı tipleri, simgeler): önce kayıtlı kopya, yoksa ağ
const C = 'okey101-v36';
const SHELL = ['./', 'manifest.webmanifest', 'icon-192.png', 'firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-database-compat.js',
  'fonts/inter-latin-400-normal.woff2', 'fonts/inter-latin-600-normal.woff2', 'fonts/inter-latin-800-normal.woff2', 'fonts/inter-latin-900-normal.woff2',
  'fonts/inter-latin-ext-400-normal.woff2', 'fonts/inter-latin-ext-600-normal.woff2', 'fonts/inter-latin-ext-800-normal.woff2', 'fonts/inter-latin-ext-900-normal.woff2'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => Promise.all(SHELL.map((u) => c.add(new Request(u, { cache: 'no-cache' })).catch(() => {}))))); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const page = e.request.mode === 'navigate' || /\/(index\.html)?$/.test(u.pathname);
  if (page) {
    const net = fetch(u.origin + u.pathname, { cache: 'no-cache' }).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(C).then((c) => c.put('./', cp)); } return r; });
    e.respondWith((async () => {
      const quick = await Promise.race([net.catch(() => null), new Promise((r) => setTimeout(r, 1500, null))]);
      if (quick) return quick;
      const old = await caches.match('./');
      if (old) { e.waitUntil(net.catch(() => {})); return old; }
      return net;
    })());
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(C).then((c) => c.put(e.request, cp)); } return r; })));
});
