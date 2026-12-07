// MATCHDAY: עובד גם בלי אינטרנט. הגרסה מתחלפת בכל עדכון של index.html
const V = 'md-ac94321879', SHELL = ['./', 'index.html', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'md-fonts').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  // גופנים: מהמטמון, ונשמרים בפעם הראשונה שיש רשת
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) { e.respondWith(caches.open('md-fonts').then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { c.put(e.request, n.clone()); return n; })))); return; }
  if (u.origin !== location.origin) return;
  // המשחק: קודם מהרשת (כדי לקבל עדכונים), ובלי רשת מהמטמון
  // version.json תמיד מהרשת; הדף עצמו נבדק מול השרת בכל פתיחה (בלי מטמון HTTP ישן)
  if (u.pathname.endsWith('version.json')) return;
  const fresh = e.request.mode === 'navigate' || /\/(index\.html)?$/.test(u.pathname);
  e.respondWith(fetch(fresh ? u.href : e.request, fresh ? { cache: 'no-cache', credentials: 'same-origin' } : undefined).then(n => { const cp = n.clone(); caches.open(V).then(c => c.put(e.request, cp)); return n; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
