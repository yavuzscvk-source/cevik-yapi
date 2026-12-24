// Çevre binaları yere tam oturur: zemin kat hiçbir köşede toprağın altında kalmaz, taş etek hiçbir köşede havada kalmaz.
import test from 'node:test'; import assert from 'node:assert/strict'; import { hazir } from './pisir.mjs';
for (const [ad, yol] of [['Susanoğlu', './cevre.mjs'], ['Sarıcalar', './saricalar/cevre.mjs']]) test(`binalar yere oturur: ${ad}`, async () => {
  const m = await import(yol); hazir(m.cevre()); const KM = m.komsular().map(([x, z, w, d, a, y]) => ({ x, z, w: w * 2, d: d * 2, a: -a, y, etek: 7 })), l = [...KM, ...m.EVLER]; assert(l.length > 300, `${l.length} bina`);
  for (const q of l) { const c = Math.cos(q.a), s = Math.sin(q.a); for (const u of [-.5, 0, .5]) for (const v of [-.5, 0, .5]) { const h = m.araziY(q.x + u * q.w * c + v * q.d * s, q.z - u * q.w * s + v * q.d * c); assert(q.y >= h, `${q.x.toFixed(0)},${q.z.toFixed(0)}: zemin kat ${(h - q.y).toFixed(2)} m gömülü`); assert(q.y - q.etek < h, `${q.x.toFixed(0)},${q.z.toFixed(0)}: etek havada`); } }
});
