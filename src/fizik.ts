import { ALT, ASANSOR, IKI, MERDIVEN, UST, erisimAl, katBul, katKot, katPlani, icinde, plan, type P2 } from './veri';
// Yürüme: duvar/eşya çarpışması ve merdiven yüksekliği (React'ten bağımsız, model/yuru.test.mjs ile sınanır)
export type Seg = [number, number, number, number];
export const GOZ = 1.62;
const R = .2, ek = (l: Seg[], p: P2[], kapali = true) => { for (let i = 0; i < p.length - (kapali ? 0 : 1); i++) { const a = p[i], b = p[(i + 1) % p.length]; if (a[0] !== b[0] || a[1] !== b[1]) l.push([a[0], a[1], b[0], b[1]]); } };
// Parselde duran araçlar: x, z, yön, tür, renk, kot (birinci projede kapının önü boş yaya yoludur; oraya araç konmaz)
export const PARKLI: [number, number, number, number, string, number][] = IKI ? [] : [[-3.5, -5.32, Math.PI / 2, 3, '#0b0c0e', 0], [-2.95, 3.5, -Math.PI / 2, 1, '#f4f4f2', 0]];
/** Araca giren ya da araç üstüne gelen kişiyi en yakın kenara iter (asla içinde kalmaz). */
export function arac(p: { x: number; z: number }, cx: number, cz: number, a: number) {
  const dx = p.x - cx, dz = p.z - cz, c = Math.cos(a), s = Math.sin(a), u = dx * c - dz * s, v = dx * s + dz * c, U = 2.36 + R - Math.abs(u), W = .96 + R - Math.abs(v); if (U <= 0 || W <= 0) return false;
  const nu = U < W ? u + (u < 0 ? -U : U) : u, nv = U < W ? v : v + (v < 0 ? -W : W); p.x = cx + nu * c + nv * s; p.z = cz - nu * s + nv * c; return true;
}
// ——— ikinci projede dışarısı: avlu, rampa, sokak ve giriş yolları. Kot ve engel `yer.bin` ızgarasından (model/saricalar/yer.mjs); içeriyle geçit çizgilerinde buluşur.
const IZ = { x0: -50, z0: -35, a: .25, n: 400, m: 240 }; let yer: Int16Array | null = null;
export const yerAl = (b: ArrayBuffer) => { if (b.byteLength === IZ.n * IZ.m * 2) yer = new Int16Array(b); };
/** k: düzey, c: çizginin ortası, u: çizgi yönü, n: dışarı yön, w: genişlik, d: kapıdan çizgiye uzaklık */
export const GECIT: { k: number; c: P2; u: P2; n: P2; w: number; d: number }[] = IKI ? [{ k: 1, c: [-8.15, -4.12], u: [1, 0], n: [0, -1], w: 7.1, d: 0 }, { k: 2, c: [.95, -4.25], u: [1, 0], n: [0, -1], w: 1.5, d: .55 }, { k: 3, c: [18.5, 3.33], u: [0, 1], n: [1, 0], w: 1.8, d: .6 }] : [];
/** Avlu girişindeki otomatik kapı: çizgi z, açıklık x0–x1, ac: 0 kapalı – 1 açık (src/AvluKapi.tsx yürütür) */
export const avluKapi = { x0: -11.7, x1: -8.9, z: -5.76, ac: 0 };
const hucre = (x: number, z: number) => { const i = Math.round((x - IZ.x0) / IZ.a), j = Math.round((z - IZ.z0) / IZ.a); return i < 1 || j < 1 || i >= IZ.n - 1 || j >= IZ.m - 1 ? 32767 : yer![j * IZ.n + i]; };
/** Dışarıdaki noktanın kotu; geçilmezse null */
export function yerKot(x: number, z: number): number | null {
  if (!yer || hucre(x, z) === 32767) return null; const u = (x - IZ.x0) / IZ.a, v = (z - IZ.z0) / IZ.a, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, m = hucre(x, z); let t = 0;
  for (const [a, b, w] of [[0, 0, (1 - f) * (1 - g)], [1, 0, f * (1 - g)], [0, 1, (1 - f) * g], [1, 1, f * g]]) { const h = yer[(j + b) * IZ.n + i + a]; t += (h === 32767 || Math.abs(h - m) > 40 ? m : h) * w; } return t / 100;
}
const gecitte = (x: number, z: number, y: number, k = 0) => GECIT.find(g => (!k || g.k === k) && Math.abs((x - g.c[0]) * g.u[0] + (z - g.c[1]) * g.u[1]) < g.w / 2 && Math.abs(katKot(g.k) - y) < .6 && Math.abs((x - g.c[0]) * g.n[0] + (z - g.c[1]) * g.n[1]) < .5);
const onu = (g: (typeof GECIT)[number], x: number, z: number) => (x - g.c[0]) * g.n[0] + (z - g.c[1]) * g.n[1];
export type Kisi = { x: number; z: number; y: number; dis: boolean; kat: number };
/** Bir küçük adım: içeride duvar/eşya, dışarıda ızgara; geçit çizgisini aşınca biri ötekine döner. */
export function adimla(q: Kisi, vx: number, vz: number, esya = true) {
  const k = katBul(q.y), E = engeller(k), l = esya ? [E.kat, E.sabit, E.mob] : [E.kat, E.sabit];
  for (const [dx, dz] of [[vx, vz], [vx, 0], [0, vz]]) {
    const p = { x: q.x + dx, z: q.z + dz };
    if (q.dis) {
      const g = gecitte(p.x, p.z, q.y); if (g && onu(g, p.x, p.z) <= 0) { q.x = p.x; q.z = p.z; q.y = katKot(g.k); q.dis = false; q.kat = g.k; return true; }
      const y = yerKot(p.x, p.z), a = avluKapi; if (y === null || Math.abs(y - q.y) > .3 || (a.ac < .75 && p.x > a.x0 - .3 && p.x < a.x1 + .3 && y < -.9 && Math.abs(p.z - a.z) < .3 && Math.abs(p.z - a.z) < Math.abs(q.z - a.z))) continue;
      if (Math.hypot(dx, dz) < 1e-7) continue; q.x = p.x; q.z = p.z; q.y = y; return true;
    }
    PARKLI.forEach(c => { if (Math.abs(c[5] - q.y) < 1) arac(p, c[0], c[1], c[2]); }); l.forEach(m => it(p, m));
    const g = yer && gecitte(p.x, p.z, q.y, k); if (g && onu(g, p.x, p.z) > 0) { const y = yerKot(p.x + g.n[0] * .1, p.z + g.n[1] * .1); if (y === null || Math.abs(y - q.y) > .4) continue; q.x = p.x; q.z = p.z; q.y = y; q.dis = true; q.kat = g.k; return true; }
    if (!g && IKI && k === 1 && p.z < -4.1 && p.x > -11.7 && p.x < -4.6) continue;
    const y = kot(p.x, p.z, q.y); if (y === null) continue; q.x = p.x; q.z = p.z; q.y = y; return true;
  }
  return false;
}
type Engel = { kat: Seg[]; sabit: Seg[]; mob: Seg[] };
const kayit = new Map<number, Engel>();
/** Bir katın engelleri (birinci projede 1–5 aynı, 0 otopark) */
export function engeller(k: number): Engel {
  const no = IKI ? k : Math.min(k, 1); if (kayit.has(no)) return kayit.get(no)!; const e: Engel = { kat: [], sabit: [], mob: [] }; kayit.set(no, e);
  for (const m of MERDIVEN) if (k >= m.alt && k <= m.ust) ek(e.kat, m.ic, false);
  if (no === 0) { plan.zeminEngel.forEach(p => p.forEach(r => ek(e.kat, r))); const b = plan.bahce, z = b.z0; ek(e.kat, [[b.x0, -20], [b.x1, -20], [b.x1, b.z1], [b.x0, b.z1]]); // parsel ve kapı önü
    for (const d of [-.15, .15]) e.kat.push([b.x0, z + d, b.kapi[0], z + d], [b.kapi[1], z + d, b.x1, z + d]); for (const x of b.kapi) e.kat.push([x, z - .15, x, z + .15]); return e; }
  const q = katPlani(k); q.engel.forEach(p => p.forEach(r => ek(e.kat, r))); [...(IKI && k === 1 ? [] : q.korkuluk), ...(q.sinir ?? [])].forEach(h => ek(e.kat, h, false)); q.ayakSabit.forEach(p => ek(e.sabit, p)); q.ayakMob.forEach(p => ek(e.mob, p));
  for (const c of q.kapilar) if (c.tip === 'surme') { const s = c.sabit!, b = s * c.w / 2; e.kat.push([c.c[0], c.c[1], c.c[0] + c.u[0] * b, c.c[1] + c.u[1] * b]); }
  if (IKI && k === 1) for (const x of [-11.7, -4.6]) e.kat.push([x, -4.3, x, -1.8]); // avlunun iki yanı
  for (const g of GECIT) if (g.k === k && g.d) for (const s of [-1, 1]) { const x = g.c[0] + g.u[0] * s * g.w / 2, z = g.c[1] + g.u[1] * s * g.w / 2; e.kat.push([x - g.n[0] * g.d, z - g.n[1] * g.d, x + g.n[0] * .1, z + g.n[1] * .1]); } // kapı ile geçit çizgisi arasında yana kaçılmaz
  return e;
}
/** Merdivendeyse basamak kotu; ulaşılamaz basamaksa null; merdiven dışında kat kotu. */
export function kot(x: number, z: number, y: number): number | null {
  const k = katBul(y), m = MERDIVEN.find(q => icinde(x, z, q.delik) && k >= q.alt && k <= q.ust); if (!m) return katKot(k);
  const i = m.basamak.findIndex(p => icinde(x, z, p)); if (i < 0) return y;
  let en = 1e9, s = y; for (let f = Math.max(ALT, m.alt); f < Math.min(UST, m.ust); f++) { const h = (katKot(f + 1) - katKot(f)) / 17, q = katKot(f) + h * (i + 1); if (Math.abs(q - y) < en) { en = Math.abs(q - y); s = q; } }
  return en > .62 ? null : s;
}
export function it(p: { x: number; z: number }, l: Seg[]) {
  for (let n = 0; n < 4; n++) { let d = 0; for (const [a, b, c, e] of l) { const x = c - a, z = e - b, t = Math.max(0, Math.min(1, ((p.x - a) * x + (p.z - b) * z) / (x * x + z * z))), dx = p.x - a - t * x, dz = p.z - b - t * z, m = Math.hypot(dx, dz); if (m < R - 1e-4 && m > 1e-6) { p.x += dx / m * (R - m); p.z += dz / m * (R - m); d = 1; } } if (!d) break; }
}
// ——— yol bulma: aynı katta duvarların ve eşyaların çevresinden dolaşan en kısa rahat yol
type Izgara = { x0: number; z0: number; n: number; m: number; d: Uint8Array }; const A = .1, izgaralar = new Map<string, Izgara>();
function izgara(k: number, esya: boolean): Izgara {
  const no = `${IKI ? k : Math.min(k, 1)}${esya}`; if (izgaralar.has(no)) return izgaralar.get(no)!; const E = engeller(k), l = esya ? [...E.kat, ...E.sabit, ...E.mob] : [...E.kat, ...E.sabit]; let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (const [a, b, c, d] of l) { x0 = Math.min(x0, a, c); x1 = Math.max(x1, a, c); z0 = Math.min(z0, b, d); z1 = Math.max(z1, b, d); } x0 -= .5; z0 -= .5; const n = Math.ceil((x1 - x0 + .5) / A), m = Math.ceil((z1 - z0 + .5) / A), d = new Uint8Array(n * m); // 0 boş, 1 dar, 2 kapalı
  for (const [a, b, c, e] of l) for (let j = Math.max(0, Math.floor((Math.min(b, e) - .4 - z0) / A)); j < m && z0 + j * A <= Math.max(b, e) + .4; j++) for (let i = Math.max(0, Math.floor((Math.min(a, c) - .4 - x0) / A)); i < n && x0 + i * A <= Math.max(a, c) + .4; i++) {
    const X = x0 + i * A, Z = z0 + j * A, x = c - a, z = e - b, t = Math.max(0, Math.min(1, ((X - a) * x + (Z - b) * z) / (x * x + z * z || 1))), u = Math.hypot(X - a - t * x, Z - b - t * z); if (u < .4) d[j * n + i] = Math.max(d[j * n + i], u < R + .02 ? 2 : 1); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const X = x0 + i * A, Z = z0 + j * A; if (MERDIVEN.some(q => k >= q.alt && k <= q.ust && icinde(X, Z, q.delik)) || (k === 0 && PARKLI.some(c => arac({ x: X, z: Z }, c[0], c[1], c[2])))) d[j * n + i] = 2; }
  const g = { x0, z0, n, m, d }; izgaralar.set(no, g); return g;
}
/** Bulunulan kattan hedefe köşe köşe yol. Hedef kapalıysa (eşya, duvar) en fazla `pay` metre yakınına gider; yol yoksa null. */
export function yolBul(q: { x: number; z: number; y: number }, hx: number, hz: number, esya = true, pay = 1.3): P2[] | null {
  const { x0, z0, n, m, d } = izgara(katBul(q.y), esya), yakin = (x: number, z: number) => { const a = Math.round((x - x0) / A), b = Math.round((z - z0) / A); let en = -1, s = 1e9; for (let j = Math.max(0, b - 4); j <= Math.min(m - 1, b + 4); j++) for (let i = Math.max(0, a - 4); i <= Math.min(n - 1, a + 4); i++) { const u = Math.hypot(i - a, j - b); if (d[j * n + i] < 2 && u < s) { s = u; en = j * n + i; } } return en; };
  const bas = yakin(q.x, q.z); if (bas < 0) return null; const M = new Float32Array(n * m).fill(1e9), on = new Int32Array(n * m).fill(-1), kova: number[][] = [[bas]]; M[bas] = 0; let en = -1, eu = pay; // kovalı Dijkstra: maliyet ondalıkları 0,1 m
  for (let k = 0; k < kova.length; k++) for (const c of kova[k] ?? []) {
    if (Math.floor(M[c]) !== k) continue; const i = c % n, j = (c - i) / n, u = Math.hypot(x0 + i * A - hx, z0 + j * A - hz); if (u < eu - 1e-6) { eu = u; en = c; }
    for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { if (!a && !b) continue; const I = i + a, J = j + b, e = J * n + I; if (I < 0 || J < 0 || I >= n || J >= m || d[e] > 1 || (a && b && (d[j * n + I] > 1 || d[J * n + i] > 1))) continue; const v = M[c] + (a && b ? 1.415 : 1) * (d[e] ? 1.9 : 1); if (v < M[e] - 1e-4) { M[e] = v; on[e] = c; (kova[Math.floor(v)] ??= []).push(e); } }
  }
  if (en < 0) return null; const l: number[] = []; for (let c = en; c >= 0; c = on[c]) l.push(c); l.reverse();
  const gor = (a: number, b: number) => { const ax = a % n, az = (a - ax) / n, bx = b % n, bz = (b - bx) / n, s = Math.ceil(Math.hypot(bx - ax, bz - az) * 2), dar = d[a] || d[b] ? 1 : 0; for (let t = 1; t < s; t++) if (d[Math.round(az + (bz - az) * t / s) * n + Math.round(ax + (bx - ax) * t / s)] > dar) return false; return true; };
  const y: P2[] = []; for (let i = 0; i < l.length - 1;) { let j = l.length - 1; while (j > i + 1 && !gor(l[i], l[j])) j--; const c = l[j], a = c % n; y.push([x0 + a * A, z0 + (c - a) / n * A]); i = j; }
  if (eu < A && y.length) y[y.length - 1] = [hx, hz]; return y;
}
const erisimler = new Map<number, (x: number, z: number) => boolean>();
erisimAl(k => {
  if (erisimler.has(k)) return erisimler.get(k)!; const { x0, z0, n, m, d } = izgara(k, true), G = new Uint8Array(n * m), hc = (x: number, z: number) => Math.round((z - z0) / A) * n + Math.round((x - x0) / A), l: number[] = [];
  for (const a of ASANSOR) if (a.katlar.includes(k)) l.push(hc(a.p[0], a.p[1])); for (const c of l) G[c] = 1; for (let c; (c = l.pop()) !== undefined;) for (const e of [c - 1, c + 1, c - n, c + n]) if (e >= 0 && e < d.length && d[e] < 2 && !G[e]) { G[e] = 1; l.push(e); }
  const f = (x: number, z: number) => G[hc(x, z)] === 1; erisimler.set(k, f); return f;
});
