import { katBul, katKot, icinde, plan, type P2 } from './veri';
// Yürüme: duvar/eşya çarpışması ve merdiven yüksekliği (React'ten bağımsız, model/yuru.test.mjs ile sınanır)
export type Seg = [number, number, number, number];
export const GOZ = 1.62;
const R = .2, ek = (l: Seg[], p: P2[], kapali = true) => { for (let i = 0; i < p.length - (kapali ? 0 : 1); i++) { const a = p[i], b = p[(i + 1) % p.length]; if (a[0] !== b[0] || a[1] !== b[1]) l.push([a[0], a[1], b[0], b[1]]); } };
// Parselde duran araçlar: x, z, yön, tür, renk (kapının önü boş yaya yoludur; oraya araç konmaz)
export const PARKLI: [number, number, number, number, string][] = [[-3.5, -5.32, Math.PI / 2, 3, '#0b0c0e'], [-2.95, 3.5, -Math.PI / 2, 1, '#f4f4f2']];
/** Araca giren ya da araç üstüne gelen kişiyi en yakın kenara iter (asla içinde kalmaz). */
export function arac(p: { x: number; z: number }, cx: number, cz: number, a: number) {
  const dx = p.x - cx, dz = p.z - cz, c = Math.cos(a), s = Math.sin(a), u = dx * c - dz * s, v = dx * s + dz * c, U = 2.36 + R - Math.abs(u), W = .96 + R - Math.abs(v); if (U <= 0 || W <= 0) return false;
  const nu = U < W ? u + (u < 0 ? -U : U) : u, nv = U < W ? v : v + (v < 0 ? -W : W); p.x = cx + nu * c + nv * s; p.z = cz - nu * s + nv * c; return true;
}
export function engeller() {
  const kat: Seg[] = [], zemin: Seg[] = [], sabit: Seg[] = [], mob: Seg[] = [];
  plan.engel.forEach(p => p.forEach(r => ek(kat, r))); plan.korkuluk.forEach(k => ek(kat, k, false)); ek(kat, plan.basamakIc, false); plan.ayakSabit.forEach(p => ek(sabit, p)); plan.ayakMob.forEach(p => ek(mob, p));
  for (const k of plan.kapilar) if (k.tip === 'surme') { const s = k.sabit!, b = s * k.w / 2; kat.push([k.c[0], k.c[1], k.c[0] + k.u[0] * b, k.c[1] + k.u[1] * b]); }
  plan.zeminEngel.forEach(p => p.forEach(r => ek(zemin, r))); ek(zemin, plan.basamakIc, false); const b = plan.bahce, z = b.z0; ek(zemin, [[b.x0, -20], [b.x1, -20], [b.x1, b.z1], [b.x0, b.z1]]); // parsel ve kapı önü
  for (const d of [-.15, .15]) zemin.push([b.x0, z + d, b.kapi[0], z + d], [b.kapi[1], z + d, b.x1, z + d]); for (const x of b.kapi) zemin.push([x, z - .15, x, z + .15]);
  return { kat, zemin, sabit, mob };
}
/** Merdivendeyse basamak kotu; ulaşılamaz basamaksa null; merdiven dışında kat kotu. */
export function kot(x: number, z: number, y: number): number | null {
  if (!icinde(x, z, plan.delik)) return katKot(katBul(y));
  const i = plan.basamak.findIndex(p => icinde(x, z, p)); if (i < 0) return y;
  let en = 1e9, s = y; for (let f = 0; f < 5; f++) { const h = (katKot(f + 1) - katKot(f)) / 17, q = katKot(f) + h * (i + 1); if (Math.abs(q - y) < en) { en = Math.abs(q - y); s = q; } }
  return en > .62 ? null : s;
}
export function it(p: { x: number; z: number }, l: Seg[]) {
  for (let n = 0; n < 4; n++) { let d = 0; for (const [a, b, c, e] of l) { const x = c - a, z = e - b, t = Math.max(0, Math.min(1, ((p.x - a) * x + (p.z - b) * z) / (x * x + z * z))), dx = p.x - a - t * x, dz = p.z - b - t * z, m = Math.hypot(dx, dz); if (m < R - 1e-4 && m > 1e-6) { p.x += dx / m * (R - m); p.z += dz / m * (R - m); d = 1; } } if (!d) break; }
}
