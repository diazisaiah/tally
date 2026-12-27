// Shows notifications, and keeps the last copy of the app so it still opens with a weak signal.
const CACHE = 'tally2-11', KEEP = ['app.html', 'config.js', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(KEEP)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('tally2-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), here = new URL('./', self.location).pathname;
  if (e.request.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(here)) return;
  const f = u.pathname.slice(here.length), art = /^art\//.test(f);
  if (!art && !KEEP.includes(f)) return;
  const at = here + f; // without the private link in it
  const fresh = () => fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(x => x.put(at, c))); } return r; });
  e.respondWith(art ? caches.match(at).then(r => r || fresh()) : fresh().catch(() => caches.match(at).then(r => r || Response.error())));
});
self.addEventListener('push', e => { let m = {}; try { m = e.data.json(); } catch (x) {} e.waitUntil(self.registration.showNotification(m.title || 'Tally', { body: m.body || '', icon: 'icon-192.png' })); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { const w = l.find(c => c.url.includes('/app.html')); return w ? w.focus().then(c => c.navigate(c.url)) : self.clients.openWindow('app.html'); })); });
