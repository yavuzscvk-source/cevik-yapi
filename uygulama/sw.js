// Çevrimdışı çalışma. DOSYA tablosunu (yol → içerik özeti) uygulama/sw.mjs derlemeden sonra doldurur.
// Açılan sürüm baştan sona aynı dosyalardan gelir; yeni sürüm arkada iner, bir sonraki açılışta devreye girer. Satış verisi her açılışta ağdan tazelenir.
const DOSYA = {}, AD = 'cevik-yapi', KOK = new URL('./', self.location).pathname, VERI = /^veri\/.*\.json$/;
const anahtar = y => `${KOK}${y}?h=${DOSYA[y]}`;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(AD), l = Object.keys(DOSYA), indir = async () => { for (let y; (y = l.shift()) !== undefined;) { if (await c.match(anahtar(y))) continue; const r = await fetch(KOK + (y === 'index.html' ? '' : y), { cache: 'no-cache' }); if (!r.ok) throw new Error(y); await c.put(anahtar(y), r); } };
  await Promise.all([indir(), indir(), indir()]);
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { const c = await caches.open(AD), kal = new Set(Object.keys(DOSYA).map(y => new URL(anahtar(y), self.location).href)); for (const q of await c.keys()) if (!kal.has(q.url)) await c.delete(q); })()));
self.addEventListener('message', e => { if (e.data === 'gec') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(KOK)) return;
  const y = decodeURI(u.pathname.slice(KOK.length)) || 'index.html'; if (!(y in DOSYA)) return;
  e.respondWith((async () => {
    const c = await caches.open(AD);
    if (VERI.test(y)) try { const r = await fetch(e.request, { cache: 'no-cache', signal: AbortSignal.timeout(4000) }); if (r.ok) { e.waitUntil(c.put(anahtar(y), r.clone())); return r; } } catch { /* çevrimdışı: kayıtlı olan */ }
    return await c.match(anahtar(y)) ?? fetch(e.request);
  })());
});
