import * as THREE from 'three';
import { IKI, plan } from './veri';
// Siteye gelen araç: sokaktan gelir, kapının açılmasını bekler, kapıdan uzaktaki park yerine girer; önüne biri çıkarsa durup bekler; bir süre sonra geri çıkıp yoluna devam eder. Süre döngüseldir.
// İkinci projede otomatik kapı ve gelen araç yok: aşağıdaki yollar kurulmaz.
const s = plan.yollar.sokak, z0 = IKI ? 0 : plan.bahce.z0, SERIT = 1.55, PARK: [number, number] = [2.12, -5.0];
const ofs = (i: number) => { const a = s[i - 1], b = s[i + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2]), ux = (b[0] - a[0]) / L, uz = (b[2] - a[2]) / L; return new THREE.Vector3(s[i][0] + uz * SERIT, s[i][1] + .02, s[i][2] - ux * SERIT); };
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), dizi = (a: number, b: number, d: number) => { const l: THREE.Vector3[] = []; for (let i = a; d > 0 ? i <= b : i >= b; i += d) l.push(ofs(i)); return l; };
const egri = (yap: () => THREE.Vector3[]) => { const p = IKI ? [V(0, 0, 0), V(1, 0, 0)] : yap(); const c = new THREE.CatmullRomCurve3(p, false, 'centripetal'), n = 600, l = c.getSpacedPoints(n), L = c.getLength(); return { l, n, L }; };
const gir = egri(() => [...dizi(50, 37, -1), V(9.6, .08, -22.4), V(4.6, .08, -22.6), V(1.2, .08, -21.0), V(-.2, .05, -18.4), V(.15, .02, -14.6), V(1.45, .02, -10.8), V(PARK[0], .02, -7.6), V(PARK[0], .02, PARK[1])]);
const cik = egri(() => [V(9.6, .08, -22.4), V(4.6, .08, -23.6), ...dizi(33, 14, -1)]);
// kapı önündeki bekleme noktası ve sokakta geri çıkışın bittiği nokta (yol boyu, m)
const uz = (z: number) => { for (let i = gir.n; i > 0; i--) if (gir.l[i].z < z) return i / gir.n * gir.L; return 0; }, BEKLE = uz(z0 - 4.6), geri = (() => { let e = 1e9, k = 0; gir.l.forEach((p, i) => { const d = Math.hypot(p.x - 9.6, p.z + 22.4); if (d < e) { e = d; k = i; } }); return k / gir.n * gir.L; })();
// zaman çizelgesi: [süre, yol başı, yol sonu, eğri, kapı açık mı]
const A: [number, number, number, typeof gir, boolean][] = [[BEKLE / 6.2, 0, BEKLE, gir, false], [3.4, BEKLE, BEKLE, gir, true], [(gir.L - BEKLE) / 2.1, BEKLE, gir.L, gir, true], [24, gir.L, gir.L, gir, false], [3.4, gir.L, gir.L, gir, true], [(gir.L - geri) / 2, gir.L, geri, gir, true], [.9, 0, 0, cik, true], [cik.L / 6.8, 0, cik.L, cik, false], [9, cik.L, cik.L, cik, false]];
export const EVRE = A.map(a => a[0]), TUR = EVRE.reduce((t, a) => t + a, 0);
export const gelen = { ac: false, kapi: 0, p: V(0, 0, 0), a: 0, e: 0, hiz: 0 };
const yum = (x: number, u0: boolean, u1: boolean) => (u0 && u1 ? x * x * (3 - 2 * x) : u1 ? 1 - (1 - x) * (1 - x) * (1 + .0 * x) : u0 ? x * x : x);
let son = 0, kay = 0;
export function gelenYurut(t: number, yaya: { x: number; z: number } | null = null) {
  if (yaya && gelen.hiz) { const dx = yaya.x - gelen.p.x, dz = yaya.z - gelen.p.z, c = Math.cos(gelen.a), s = Math.sin(gelen.a), u = (dx * c - dz * s) * gelen.hiz, v = dx * s + dz * c; if (u > 0 && u < 4.4 && Math.abs(v) < 1.35) kay += Math.max(0, t - son); }
  son = t; t -= kay; t = ((t + 6) % TUR + TUR) % TUR; let i = 0; while (i < A.length - 1 && t > A[i][0]) t -= A[i++][0];
  const [sure, a, b, e, ac] = A[i], x = Math.min(1, t / sure), k = i === 0 ? (x < .8 ? x * 1.111 : .8889 + .1111 * (1 - (1 - (x - .8) / .2) ** 2)) : i === 7 ? (x < .2 ? .1111 * (x / .2) ** 2 : .1111 + (x - .2) * 1.111) : yum(x, true, true), yol = a + (b - a) * k;
  gelen.ac = ac || (i === 0 && x > .93) || (i === 3 && x < .1);
  const f = yol / e.L * e.n, j = Math.min(e.n - 1, Math.floor(f)), p = e.l[j], q = e.l[j + 1], h = Math.max(0, j - 4), g = Math.min(e.n, j + 5), u = Math.round(1.4 / e.L * e.n), hu = Math.max(0, j - u), gu = Math.min(e.n, j + u); gelen.p.lerpVectors(p, q, f - j); const dx = e.l[g].x - e.l[h].x, dz = e.l[g].z - e.l[h].z; gelen.a = Math.atan2(-dz, dx); gelen.e = Math.atan2(e.l[gu].y - e.l[hu].y, (gu - hu) / e.n * e.L); gelen.hiz = Math.sign(b - a); return gelen;
}
