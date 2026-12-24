import { ALT, IKI, MERDIVEN, UST, katBul, katKot, katPlani, icinde, plan, type P2 } from './veri';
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
type Engel = { kat: Seg[]; sabit: Seg[]; mob: Seg[] };
const kayit = new Map<number, Engel>();
/** Bir katın engelleri (birinci projede 1–5 aynı, 0 otopark) */
export function engeller(k: number): Engel {
  const no = IKI ? k : Math.min(k, 1); if (kayit.has(no)) return kayit.get(no)!; const e: Engel = { kat: [], sabit: [], mob: [] }; kayit.set(no, e);
  for (const m of MERDIVEN) if (k >= m.alt && k <= m.ust) ek(e.kat, m.ic, false);
  if (no === 0) { plan.zeminEngel.forEach(p => p.forEach(r => ek(e.kat, r))); const b = plan.bahce, z = b.z0; ek(e.kat, [[b.x0, -20], [b.x1, -20], [b.x1, b.z1], [b.x0, b.z1]]); // parsel ve kapı önü
    for (const d of [-.15, .15]) e.kat.push([b.x0, z + d, b.kapi[0], z + d], [b.kapi[1], z + d, b.x1, z + d]); for (const x of b.kapi) e.kat.push([x, z - .15, x, z + .15]); return e; }
  const q = katPlani(k); q.engel.forEach(p => p.forEach(r => ek(e.kat, r))); [...q.korkuluk, ...(q.sinir ?? [])].forEach(h => ek(e.kat, h, false)); q.ayakSabit.forEach(p => ek(e.sabit, p)); q.ayakMob.forEach(p => ek(e.mob, p));
  for (const c of q.kapilar) if (IKI && (c.id === 'bina2' || c.id === 'D-giris')) e.kat.push([c.c[0] - c.u[0] * c.w / 2, c.c[1] - c.u[1] * c.w / 2, c.c[0] + c.u[0] * c.w / 2, c.c[1] + c.u[1] * c.w / 2]); // sokak kapısı: dışarı yürünmez
    else if (c.tip === 'surme') { const s = c.sabit!, b = s * c.w / 2; e.kat.push([c.c[0], c.c[1], c.c[0] + c.u[0] * b, c.c[1] + c.u[1] * b]); }
  if (IKI && k === 1) for (const x of [-11.7, -4.6]) e.kat.push([x, -4.3, x, -1.8]); // avlunun iki yanı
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
