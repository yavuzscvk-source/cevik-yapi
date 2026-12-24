// Sürüş verisi (surus.json): yol eksenleri tek ağda birleşir (harita ve rota için), altınlar ve yarış turları yola dizilir.
import fs from 'node:fs';
const uz = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** yollar: [{ g: yarı genişlik, l: [[x,z]…] }] → { n: düğümler, k: [a, b, g] kenarlar } (yalnız en büyük bağlı parça) */
export function ag(yollar) {
  const n = [], A = new Map(), H = 14, hucre = (x, z) => Math.floor(x / H) * 65536 + Math.floor(z / H), yakin = (p, r) => { let e = [r, -1]; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const k of A.get(hucre(p[0] + i * H, p[1] + j * H)) ?? []) { const u = uz(n[k], p); if (u < e[0]) e = [u, k]; } return e[1]; };
  const ekle = (p, r) => { const v = yakin(p, r); if (v >= 0) return v; n.push([p[0], p[1]]); const h = hucre(...p); A.has(h) ? A.get(h).push(n.length - 1) : A.set(h, [n.length - 1]); return n.length - 1; };
  const K = new Map(), bag = (a, b, g) => { if (a !== b) K.set(Math.min(a, b) * 1e6 + Math.max(a, b), [a, b, g]); };
  for (const { g, l } of yollar) { let o = -1; for (let i = 0; i < l.length; i++) { const v = ekle(l[i], 1.2); if (o >= 0) bag(o, v, g); o = v; } }
  // açıkta kalan uç, yanından geçen yola bağlanır
  const der = new Map(); for (const [a, b] of K.values()) for (const v of [a, b]) der.set(v, (der.get(v) ?? 0) + 1);
  const KH = new Map(); for (const [id, [a, b]] of K) { const s = Math.ceil(uz(n[a], n[b]) / 8); for (let k = 0; k <= s; k++) { const h = hucre(n[a][0] + (n[b][0] - n[a][0]) * k / s, n[a][1] + (n[b][1] - n[a][1]) * k / s); KH.has(h) ? KH.get(h).add(id) : KH.set(h, new Set([id])); } }
  for (const [v, d] of der) if (d === 1) { const p = n[v]; let e = [13, null]; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const id of KH.get(hucre(p[0] + i * H, p[1] + j * H)) ?? []) { const k = K.get(id); if (!k || k[0] === v || k[1] === v) continue; const [a, b] = [n[k[0]], n[k[1]]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))), q = [a[0] + dx * t, a[1] + dz * t], u = uz(q, p); if (u < Math.min(e[0], k[2] + 9)) e = [u, k, t]; } if (e[1]) bag(v, e[2] < .5 ? e[1][0] : e[1][1], 2.2); }
  const kom = n.map(() => []); for (const [a, b] of K.values()) { kom[a].push(b); kom[b].push(a); }
  const et = new Int32Array(n.length).fill(-1), boy = []; for (let i = 0; i < n.length; i++) if (et[i] < 0) { const y = [i]; et[i] = boy.length; let s = 0; while (y.length) { const v = y.pop(); s++; for (const w of kom[v]) if (et[w] < 0) { et[w] = boy.length; y.push(w); } } boy.push(s); }
  const en = boy.indexOf(Math.max(...boy)), yer = new Map(), N = []; n.forEach((p, i) => { if (et[i] === en) { yer.set(i, N.length); N.push(p); } });
  return { n: N, k: [...K.values()].filter(q => et[q[0]] === en).map(([a, b, g]) => [yer.get(a), yer.get(b), g]), oran: boy[en] / n.length };
}
/** En kısa yol (geniş yol biraz ucuz sayılır); gecti: turda geçilen kenarlar, geri dönmemek için pahalı sayılır */
export function rota(G, a, b, gecti = null) {
  G.kom ??= (() => { const m = G.n.map(() => []); for (const [p, q, g] of G.k) { const u = uz(G.n[p], G.n[q]) * (g > 4 ? .75 : g > 2.6 ? .9 : 1.1); m[p].push([q, u]); m[q].push([p, u]); } return m; })();
  const yak = p => { let e = [1e9, 0]; G.n.forEach((q, i) => { const u = uz(p, q); if (u < e[0]) e = [u, i]; }); return e[1]; }, s = yak(a), t = yak(b), D = new Float64Array(G.n.length).fill(1e12), O = new Int32Array(G.n.length).fill(-1), y = [[0, s]]; D[s] = 0;
  const koy = q => { let i = y.push(q) - 1; while (i) { const u = (i - 1) >> 1; if (y[u][0] <= q[0]) break; y[i] = y[u]; i = u; } y[i] = q; }, al = () => { const r = y[0], q = y.pop(); if (y.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= y.length) break; if (c + 1 < y.length && y[c + 1][0] < y[c][0]) c++; if (y[c][0] >= q[0]) break; y[i] = y[c]; i = c; } y[i] = q; } return r; };
  while (y.length) { const [d, v] = al(); if (v === t) break; if (d > D[v]) continue; for (const [w, u0] of G.kom[v]) { const u = gecti?.has(Math.min(v, w) * 1e6 + Math.max(v, w)) ? u0 * 12 : u0; if (d + u < D[w]) { D[w] = d + u; O[w] = v; koy([d + u, w]); } } }
  const l = []; for (let v = t; v >= 0; v = O[v]) { l.push(G.n[v]); if (gecti && O[v] >= 0) gecti.add(Math.min(v, O[v]) * 1e6 + Math.max(v, O[v])); } return l.reverse();
}
export const dizi = (l, st) => { const s = [l[0]]; let kal = st; for (let i = 0; i < l.length - 1; i++) { let [x, z] = l[i], d = uz(l[i], l[i + 1]); const ux = (l[i + 1][0] - x) / d, uzz = (l[i + 1][1] - z) / d; while (d >= kal) { x += ux * kal; z += uzz * kal; d -= kal; kal = st; s.push([x, z]); } kal -= d; } return s; };
/** Rota çizgisini sağ şeride kaydırır (bölünmüş yolda refüje, dar yolda ortaya denk gelmez); 3 m arayla noktalar */
export function seride(G, l) {
  G.gen ??= new Map(G.k.map(([a, b, g]) => [G.n[a].join() + '|' + G.n[b].join(), g])); const s = [], w = []; let kal = 0;
  for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], L = uz(a, b); if (L < .01) continue; const g = G.gen.get(a.join() + '|' + b.join()) ?? G.gen.get(b.join() + '|' + a.join()) ?? 2.5, e = g >= 8 ? 5 : g > 2.6 ? .9 : .4, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; let t = kal; for (; t < L; t += 3) { s.push([a[0] + ux * t, a[1] + uy * t]); w.push([-uy * e, ux * e]); } kal = t - L; }
  return s.map((p, i) => { const o = [0, 0]; let n = 0; for (let k = Math.max(0, i - 2); k <= Math.min(s.length - 1, i + 2); k++) { o[0] += w[k][0]; o[1] += w[k][1]; n++; } return [p[0] + o[0] / n, p[1] + o[1] / n]; });
}
export const boyu = l => l.reduce((t, p, i) => t + (i ? uz(p, l[i - 1]) : 0), 0);
/** duraklardan geçen yol; aynı parçadan mümkünse ikinci kez geçmez */
export const turYolu = (G, d) => { const l = [], gecti = new Set(); for (let i = 1; i < d.length; i++) l.push(...rota(G, d[i - 1], d[i], gecti).slice(i > 1 ? 1 : 0)); return l; };
/** turlar: [ad, [[x,z]…]] durak noktaları */
export function surusYaz(yollar, turlar, bas, dosya) {
  const G = ag(yollar), r = v => Math.round(v * 10) / 10; let s = 7; const rr = () => (s = s * 48271 % 2147483647) / 2147483647;
  const tur = turlar.map(([ad, d]) => { const l = turYolu(G, d), B = boyu(l), p = dizi(seride(G, l), B / Math.max(4, Math.round(B / 170))).slice(1).map(q => q.map(r)); return { ad, boy: Math.round(B), p, b: l[0].map(r), yon: r(Math.atan2(-(l[1][1] - l[0][1]), l[1][0] - l[0][0]) * 100) / 100 }; });
  // altınlar: yol boyunca beşli diziler, evin çevresinde sık
  const al = [], ken = G.k.filter(([a, b]) => uz(G.n[a], G.n[b]) > 16); for (const [a, b, g] of ken.sort(() => 0).filter(() => rr() < .5)) { const A = G.n[a], B = G.n[b], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], u = Math.hypot(...m); if (al.length > 995 || rr() > Math.min(1, 260 / (u + 60)) || al.some(q => uz(q, m) < 45 + u * .05)) continue; const L = uz(A, B), n = Math.min(5, Math.floor(L / 6)), yan = (rr() < .5 ? -1 : 1) * g * .42, dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L; for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) * 5; al.push([r(m[0] + dx * t - dz * yan), r(m[1] + dz * t + dx * yan)]); } }
  const v = { bas, n: G.n.flatMap(p => p.map(r)), k: G.k.map(([a, b, g]) => [a, b, r(g)]).flat(), tur, altin: al.flat() }; fs.writeFileSync(dosya, JSON.stringify(v)); console.log('sürüş', G.n.length, 'düğüm', 'bağlı %' + Math.round(G.oran * 100), tur.map(t => `${t.ad} ${t.boy} m`).join(', '), 'altın', al.length, Math.round(fs.statSync(dosya).size / 1e3) + ' KB'); return { G, v };
}
