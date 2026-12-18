'use strict';
/* Service worker: de app werkt zonder internet, bekeken kaarttegels worden bewaard en "Delen" vanuit Outlook/Teams komt hier binnen. */
const VAN_ONS = 'routenavigatie-', APP = VAN_ONS + '7b4825621d', TEGELS = VAN_ONS + 'tegels-1', MAX_TEGELS = 1500;
const SCHIL = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(SCHIL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith(VAN_ONS) && k !== APP && k !== TEGELS) await caches.delete(k); await self.clients.claim(); })()));
const bewaarInbox = t => new Promise((ok, nee) => {
  const r = indexedDB.open('routenavigatie', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onerror = () => nee(r.error);
  r.onsuccess = () => { const x = r.result.transaction('kv', 'readwrite'); x.objectStore('kv').put(t, 'inbox'); x.oncomplete = () => { r.result.close(); ok(); }; x.onerror = () => nee(x.error); };
});
async function ontvang(req) {
  try {
    const f = await req.formData(); let t = '';
    for (const b of f.getAll('bestand')) if (b && b.text) { const x = await b.text(); if (x.includes('{')) { t = x; break; } }
    if (!t) t = [f.get('tekst'), f.get('titel')].find(x => typeof x === 'string' && x.includes('{')) || '';
    if (t) await bewaarInbox(t);
  } catch (e) { }
  return Response.redirect('./?gedeeld', 303);
}
async function tegel(req) {
  const c = await caches.open(TEGELS), hit = await c.match(req); if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) { c.put(req, r.clone()).catch(() => { }); if (Math.random() < .03) c.keys().then(k => { for (let i = 0; i < k.length - MAX_TEGELS; i++) c.delete(k[i]); }); }
  return r;
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin === location.origin) {
    if (e.request.method === 'POST' && u.pathname.endsWith('/ontvang')) return e.respondWith(ontvang(e.request));
    if (e.request.method !== 'GET') return;
    return e.respondWith(caches.open(APP).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
  }
  if (e.request.method === 'GET' && /^(service\.pdok\.nl|basemaps\.cartocdn\.com)$/.test(u.hostname)) e.respondWith(tegel(e.request));
});
