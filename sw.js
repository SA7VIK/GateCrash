/* Gatecrash offline helper (service worker).
   Pages come from the internet first, so a new version shows up as soon as it is online.
   Every file it fetches is also kept, so the app still opens and works with no internet.
   Nothing to change when a lesson file is added: the list is read from index.html. */
const KEEP = 'gatecrash-files', FONTS = 'gatecrash-fonts', WAIT = 4000;

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(KEEP), page = await fetch('index.html', { cache: 'no-cache' }), html = await page.clone().text();
  const files = [...html.matchAll(/(?:src|href)="((?:js|css|icons)\/[^"]+)"/g)].map(m => m[1]);
  await c.put('./', page);
  await c.addAll([...new Set([...files, 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-192.png', 'icons/maskable-512.png'])].map(f => new Request(f, { cache: 'no-cache' })));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('gatecrash-') && k !== KEEP && k !== FONTS) await caches.delete(k);
  await self.clients.claim();
})()));

/* the kept copy of a request; any page address gives the one page */
const kept = req => caches.match(req, { ignoreSearch: true, cacheName: KEEP }).then(r => r || (req.mode === 'navigate' ? caches.match('./', { cacheName: KEEP }) : undefined));

/* internet first; the kept copy if the internet fails, the server has a hiccup (5xx) or it takes more than 4 seconds */
const fresh = req => new Promise(give => {
  let done = false; const end = r => { if (!done && r) { done = true; give(r); } };
  /* always ask the server whether a file changed, so one visit never mixes old and new files */
  const net = (req.mode === 'navigate' ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req, { cache: 'no-cache' })).then(r => { if (r.ok && r.type === 'basic') { const copy = r.clone(); caches.open(KEEP).then(c => c.put(req.mode === 'navigate' ? './' : req, copy)); return r; }
    return r.status >= 500 ? kept(req).then(k => k || r) : r; });
  const slow = setTimeout(() => kept(req).then(end), WAIT);
  net.then(end, () => { clearTimeout(slow); kept(req).then(r => { if (r) end(r); else if (!done) { done = true; give(Response.error()); } }); });
});

/* fonts and the sign-in code never change at the same address, so a kept copy is used first */
const once = async req => { const c = await caches.open(FONTS), old = await c.match(req); if (old) return old;
  const r = await fetch(req); if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; };

self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === location.origin) return e.respondWith(fresh(req));
  if (u.hostname === 'fonts.gstatic.com' || u.hostname === 'fonts.googleapis.com' || (u.hostname === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/'))) e.respondWith(once(req));
});
