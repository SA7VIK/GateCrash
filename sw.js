/* Gatecrash offline helper (service worker).
   Pages come from the internet first, so a new version shows up as soon as it is online.
   Every file it fetches is also kept, so the app still opens and works with no internet.
   Nothing to change when a lesson file is added: the list is read from index.html.
   Files the page fetches later (<link rel="later">, see js/later.js) are kept from the start as well. */
const KEEP = 'gatecrash-files-3', FONTS = 'gatecrash-fonts', WAIT = 4000;

const listed = html => [...html.matchAll(/(?:src|href)="((?:js|css|icons)\/[^"]+)"/g)].map(m => m[1]);

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(KEEP), page = await fetch('index.html', { cache: 'no-cache' }), files = listed(await page.clone().text());
  await c.put('./', page);
  await c.addAll([...new Set([...files, 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-192.png', 'icons/maskable-512.png'])].map(f => new Request(f, { cache: 'no-cache' })));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('gatecrash-') && k !== KEEP && k !== FONTS) await caches.delete(k);
  await self.clients.claim();
})()));

/* the kept copy of a request; any page address gives the one page.
   Files are linked with ?v=<hash of the file>, so an exact match is the very version the page asked for.
   Only when there is no internet at all (loose) does an older version of the same file stand in. */
const kept = async (req, loose) => { const c = await caches.open(KEEP);
  if (req.mode === 'navigate') return c.match('./');
  return (await c.match(req)) || (loose ? c.match(req, { ignoreSearch: true }) : undefined); };

/* keep one copy of each file: the newest version replaces the older ones */
const keep = async (req, r) => { const c = await caches.open(KEEP);
  if (req.mode === 'navigate') return c.put('./', r);
  const u = new URL(req.url);
  for (const k of await c.keys()) { const ku = new URL(k.url); if (ku.pathname === u.pathname && ku.search !== u.search) await c.delete(k); }
  await c.put(req, r); };

/* Files that are fetched later. An open page may ask for one after a new version went online, so the kept copy comes first,
   if it is what its address says: ?v= is the start of the file's SHA-256 (tools/stamp.py) */
const LATER = /\/js\/subjects\/[a-z]+\/(puzzles|why)\.js$/;
const right = async (url, r) => { const v = new URL(url).searchParams.get('v'); if (!v) return false; const h = new Uint8Array(await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer())); return [...h].map(x => x.toString(16).padStart(2, '0')).join('').startsWith(v); };
const later = async req => { const k = await kept(req, false); return k && await right(req.url, k) ? k : fresh(req); };
/* after a visit the page says "fill": get the files of this version that nobody has opened yet, one after the other */
let filling = false;
const fill = async () => { if (filling) return; filling = true;
  try { const c = await caches.open(KEEP), page = await c.match('./'); if (!page) return;
    for (const f of listed(await page.text())) { const req = new Request(f, { cache: 'no-cache' }), k = await c.match(req); if (k && (!LATER.test(new URL(req.url).pathname) || await right(req.url, k))) continue; const r = await fetch(req); if (r.ok) await keep(req, r); } }
  catch (e) { /* no internet: the next visit goes on */ } finally { filling = false; } };
self.addEventListener('message', e => { if (e.data === 'fill') e.waitUntil(fill()); });

/* internet first; the kept copy if the internet fails, the server has a hiccup (5xx),
   or it takes more than 4 seconds and the kept copy is the same version */
const fresh = req => new Promise(give => {
  let done = false; const end = r => { if (!done && r) { done = true; give(r); } };
  /* always ask the server whether a file changed */
  const net = (req.mode === 'navigate' ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req, { cache: 'no-cache' })).then(r => { if (r.ok && r.type === 'basic') { keep(req, r.clone()); return r; }
    return r.status >= 500 ? kept(req, true).then(k => k || r) : r; });
  const slow = setTimeout(() => kept(req, false).then(end), WAIT);
  net.then(end, () => { clearTimeout(slow); kept(req, true).then(r => { if (r) end(r); else if (!done) { done = true; give(Response.error()); } }); });
});

/* fonts and the sign-in code never change at the same address, so a kept copy is used first */
const once = async req => { const c = await caches.open(FONTS), old = await c.match(req); if (old) return old;
  const r = await fetch(req); if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; };

self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === location.origin) return e.respondWith(LATER.test(u.pathname) ? later(req) : fresh(req));
  if (u.hostname === 'fonts.gstatic.com' || u.hostname === 'fonts.googleapis.com' || (u.hostname === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/'))) e.respondWith(once(req));
});

/* ---------- daily reminders: show the message, and open Gatecrash when it is tapped ---------- */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Time to study', { body: d.body || 'Your plan for today is ready.', icon: 'icons/icon-192.png', tag: d.tag || 'gatecrash-daily', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async L => {
    const w = L.find(c => c.url.startsWith(self.registration.scope));
    if (w) { try { if (w.url !== url && w.navigate) await w.navigate(url); } catch (x) {} return w.focus(); }
    return clients.openWindow(url); }));
});
