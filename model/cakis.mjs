// Haritadaki çakışmaları sayar: araç, ağaç, lamba, bina, yol (cakis.test.mjs sınar)
export const kose = (q, m = 0) => { const c = Math.cos(q.a), s = Math.sin(q.a); return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([u, v]) => { const e = u * (q.w / 2 + m), f = v * (q.d / 2 + m); return [q.x + e * c + f * s, q.z - e * s + f * c]; }); };
export const ayri = (A, B) => { for (const [P, Q] of [[A, B], [B, A]]) for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], nx = b[1] - a[1], nz = a[0] - b[0], pr = l => l.map(p => p[0] * nx + p[1] * nz), u = pr(P), v = pr(Q); if (Math.max(...u) <= Math.min(...v) || Math.max(...v) <= Math.min(...u)) return true; } return false; };
export const icte = (q, x, z, m) => { const c = Math.cos(q.a), s = Math.sin(q.a), dx = x - q.x, dz = z - q.z; return Math.abs(dx * c - dz * s) < q.w / 2 + m && Math.abs(dx * s + dz * c) < q.d / 2 + m; };
export class Izgara { constructor(l, h = 40) { this.h = h; this.m = new Map(); for (const q of l) { const r = Math.hypot(q.w ?? 1, q.d ?? 1) / 2 + 18; /* büyük binanın yarısı da sayılır */ for (let i = Math.floor((q.x - r) / h); i <= (q.x + r) / h; i++) for (let j = Math.floor((q.z - r) / h); j <= (q.z + r) / h; j++) { const k = i * 9973 + j; this.m.has(k) ? this.m.get(k).push(q) : this.m.set(k, [q]); } } } al(x, z) { return this.m.get(Math.floor(x / this.h) * 9973 + Math.floor(z / this.h)) ?? []; } }
/** çizgileri kutu dizisine çevirir (g: yarı genişlik) */
export const kutular = yollar => yollar.flatMap(({ g, l }) => l.slice(1).map((c, i) => { const a = l[i], L = Math.hypot(c[0] - a[0], c[1] - a[1]); return { x: (a[0] + c[0]) / 2, z: (a[1] + c[1]) / 2, w: L, d: g * 2, a: Math.atan2(-(c[1] - a[1]), c[0] - a[0]) }; }));
/** Üst üste binen kutuları ayırır: önce yoldan ve komşudan uzağa kayar, olmazsa küçülür, hiç sığmazsa kaldırılır */
export function ayikla(l, yollar, sabit) {
  const U = new Izgara(kutular(yollar)), E = new Izgara(sabit), al = new Izgara([]), son = [];
  const bos = (q, k) => !U.al(q.x, q.z).some(s => !ayri(k, kose(s))) && !E.al(q.x, q.z).some(s => !ayri(k, kose(s, .5))) && !al.al(q.x, q.z).some(s => !ayri(k, kose(s)));
  const koy = q => { son.push(q); const r = Math.hypot(q.w, q.d) / 2 + 18, h = al.h; for (let i = Math.floor((q.x - r) / h); i <= (q.x + r) / h; i++) for (let j = Math.floor((q.z - r) / h); j <= (q.z + r) / h; j++) { const k = i * 9973 + j; al.m.has(k) ? al.m.get(k).push(q) : al.m.set(k, [q]); } };
  for (const q0 of [...l].sort((a, b) => b.w * b.d - a.w * a.d)) { let oldu = false;
    for (const k of [1, .88, .76, .64, .52]) { for (const kay of [0, 2, 4, 6.5]) { for (let n = 0; n < (kay ? 8 : 1) && !oldu; n++) { const q = { ...q0, w: q0.w * k, d: q0.d * k, x: q0.x + Math.cos(n * .785) * kay, z: q0.z + Math.sin(n * .785) * kay }; if (Math.min(q.w, q.d) > 4.5 && bos(q, kose(q))) { koy(q); oldu = true; } } if (oldu) break; } if (oldu) break; } }
  return son;
}
export function cakis(m, uzakYollar = []) {
  const Y = m.YOLLAR(), kb = m.komsular().map(([x, z, w, d, a]) => ({ x, z, w: w * 2, d: d * 2, a: -a })), ev = [...kb, ...m.EVLER], arac = m.PARK_EDEN.map(([x, , z, a]) => ({ x, z, a, w: 4.5, d: 1.85 })), sehir = (m.SEHIR ?? []).map(([x, z, w, d, a]) => ({ x, z, w, d, a })), E = new Izgara(ev), S = new Izgara(sehir), C = {};
  const say = (ad, l, f) => { const k = l.filter(f); C[ad] = { n: k.length, ornek: k.slice(0, 4).map(q => [Math.round(q.x ?? q[0]), Math.round(q.z ?? q[1])]) }; };
  const serit = []; { const y = Y.d400, ofs = Y.yan ? [Y.yan] : [4.3, 7.7]; for (let i = 0; i < y.length - 1; i++) { const [a, , b] = y[i], [c, , d] = y[i + 1], L = Math.hypot(c - a, d - b) || 1, n = Math.ceil(L / 2); for (let k = 0; k < n; k++) for (const o of ofs) for (const s of [1, -1]) serit.push({ x: a + (c - a) * k / n - (d - b) / L * o * s, z: b + (d - b) * k / n + (c - a) / L * o * s, a: Math.atan2(-(d - b), c - a), w: 4.5, d: 1.85 }); } }
  const T = new Izgara(serit, 12), P = new Izgara(arac, 12), agac = m.agaclar.map(a => ({ t: a[0], x: a[1], z: a[3], k: a[4] })), G = new Izgara(agac, 12), lamba = [...m.LAMBA_S, ...m.LAMBA_U].map(l => ({ x: l[0], z: l.length > 2 ? l[2] : l[1] }));
  say('park–trafik', arac, q => T.al(q.x, q.z).some(s => !ayri(kose(q, .1), kose(s, .1)))); say('park–park', arac, q => P.al(q.x, q.z).some(s => s !== q && !ayri(kose(q), kose(s)))); say('park–bina', arac, q => E.al(q.x, q.z).some(s => !ayri(kose(q), kose(s))));
  say('ağaç–trafik', agac, q => T.al(q.x, q.z).some(s => icte(s, q.x, q.z, .4))); say('ağaç–park', agac, q => P.al(q.x, q.z).some(s => icte(s, q.x, q.z, .4)));
  const pay = { agac: 1.3, selvi: .8, cali: .4, palmiye: 1 }; say('ağaç–bina', agac, q => E.al(q.x, q.z).some(s => icte(s, q.x, q.z, pay[q.t] ?? 1))); say('ağaç–ağaç', agac, q => G.al(q.x, q.z).some(s => s !== q && !(q.t === 'cali' && s.t === 'cali') && Math.hypot(s.x - q.x, s.z - q.z) < (q.t === 'cali' || s.t === 'cali' ? .35 : 1.6)));
  say('lamba–bina', lamba, q => E.al(q.x, q.z).some(s => icte(s, q.x, q.z, .1))); say('trafik–bina', serit, q => E.al(q.x, q.z).some(s => !ayri(kose(q), kose(s))));
  say('bina–bina', ev, q => E.al(q.x, q.z).some(s => s !== q && !ayri(kose(q), kose(s)))); say('uzak bina–bina', sehir, q => E.al(q.x, q.z).some(s => !ayri(kose(q), kose(s)))); say('uzak bina–uzak bina', sehir, q => S.al(q.x, q.z).some(s => s !== q && !ayri(kose(q, -.25), kose(s, -.25))));
  say('orman–bina', m.MAKI.map(q => ({ x: q[0], z: q[2] })), q => E.al(q.x, q.z).some(s => icte(s, q.x, q.z, .8)) || S.al(q.x, q.z).some(s => icte(s, q.x, q.z, .8)));
  if (uzakYollar.length) { const yol = kutular(uzakYollar).filter(q => Math.hypot(q.x, q.z) > 960), U = new Izgara(yol); say('uzak yol–bina', [...sehir, ...ev], q => U.al(q.x, q.z).some(s => !ayri(kose(q), kose(s, -.2)))); say('uzak yol–orman', m.MAKI.map(q => ({ x: q[0], z: q[2] })), q => U.al(q.x, q.z).some(s => icte(s, q.x, q.z, .6))); }
  return C;
}
