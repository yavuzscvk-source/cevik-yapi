// Sürüş dünyası ve araç fiziği (React'siz; model/surus.test.mjs da bunu sınar). Zemin, duvar ve yollar ekranda çizilen ağların kendisinden okunur: araba gördüğü yola basar, gördüğü duvara çarpar.
export type Ag = { ad: string; p: Float32Array; ix: ArrayLike<number> };
export type Kutu = { x: number; z: number; w: number; d: number; a: number; y0: number; y1: number }; // w, d tam ölçü
export type Zemin = { y: number; t: number }; // t: 0 arazi, 1 asfalt, 2 kaldırım/bordür, 3 avlu ve taş, 9 su
const TUR: Record<string, number> = { arazi: 0, toprak: 0, cim: 0, kale_yer: 0, asfalt: 1, uzakyol: 1, kaldirim: 2, bordur: 2, beton_yol: 3, avlu: 3, kilit: 3, su: 9 }, DUVAR = /^(bordur|komsu|komsu_beyaz|bahce|celik_koyu|kale|kale_ic|kolon)$/;
const S = 3312, H = 24, N = Math.ceil(2 * S / H), hc = (v: number) => Math.max(0, Math.min(N - 1, Math.floor((v + S) / H)));
class Izgara { bas = new Uint32Array(N * N + 1); d = new Uint32Array(0); constructor(n: number, kutu: (i: number, o: number[]) => void, pay = 0) { const o = [0, 0, 0, 0], g = (f: (h: number, i: number) => void) => { for (let i = 0; i < n; i++) { kutu(i, o); for (let a = hc(o[0] - pay), b = hc(o[2] + pay), c0 = hc(o[1] - pay), c1 = hc(o[3] + pay); a <= b; a++) for (let c = c0; c <= c1; c++) f(a * N + c, i); } }; g(h => { this.bas[h + 1]++; }); for (let i = 0; i < N * N; i++) this.bas[i + 1] += this.bas[i]; this.d = new Uint32Array(this.bas[N * N]); const y = this.bas.slice(); g((h, i) => { this.d[y[h]++] = i; }); } }
export class Dunya {
  u: Float32Array; ut: Uint8Array; ug: Izgara; s: Float32Array; sg: Izgara; c: Float32Array; cg: Izgara; private z: Zemin = { y: 0, t: 0 };
  /** agac: [x, z, yarıçap, taban]… ; deniz: su kotu */
  constructor(ag: Ag[], kutular: Kutu[], agac: number[], public deniz: number) {
    let n = 0; for (const a of ag) if (a.ad in TUR) n += a.ix.length / 3; const u = this.u = new Float32Array(n * 9), t = this.ut = new Uint8Array(n); let k = 0;
    for (const a of ag) { const q = TUR[a.ad]; if (q === undefined) continue; for (let i = 0; i < a.ix.length; i += 3) { for (let j = 0; j < 3; j++) { const v = a.ix[i + j] * 3; u[k * 9 + j * 3] = a.p[v]; u[k * 9 + j * 3 + 1] = a.p[v + 1]; u[k * 9 + j * 3 + 2] = a.p[v + 2]; } t[k++] = q; } }
    this.ug = new Izgara(n, (i, o) => { const b = i * 9; o[0] = Math.min(u[b], u[b + 3], u[b + 6]); o[2] = Math.max(u[b], u[b + 3], u[b + 6]); o[1] = Math.min(u[b + 2], u[b + 5], u[b + 8]); o[3] = Math.max(u[b + 2], u[b + 5], u[b + 8]); });
    // duvarlar: dik üçgenlerin yerdeki izi; bordür gibi alçaklar ve pencere gibi yüksektekiler sayılmaz
    const s: number[] = []; const ek = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number) => { const y = this.zemin((x0 + x1) / 2, (z0 + z1) / 2, y0 + 2).y; if (y1 > y + .37 && y0 < y + 1.3) s.push(x0, z0, x1, z1, y0, y1); };
    for (const a of ag) { if (!DUVAR.test(a.ad)) continue; const p = a.p; for (let i = 0; i < a.ix.length; i += 3) { const A = a.ix[i] * 3, B = a.ix[i + 1] * 3, C = a.ix[i + 2] * 3, ax = p[B] - p[A], ay = p[B + 1] - p[A + 1], az = p[B + 2] - p[A + 2], bx = p[C] - p[A], by = p[C + 1] - p[A + 1], bz = p[C + 2] - p[A + 2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; if (Math.abs(ny) > .5 * Math.hypot(nx, ny, nz)) continue; const y0 = Math.min(p[A + 1], p[B + 1], p[C + 1]), y1 = Math.max(p[A + 1], p[B + 1], p[C + 1]); if (y1 - y0 < .1) continue; const e = [[A, B, Math.hypot(ax, az)], [A, C, Math.hypot(bx, bz)], [B, C, Math.hypot(bx - ax, bz - az)]].sort((q, w) => w[2] - q[2])[0]; if (e[2] < .05) continue; ek(p[e[0]], p[e[0] + 2], p[e[1]], p[e[1] + 2], y0, y1); } }
    for (const q of kutular) { const c = Math.cos(q.a), f = Math.sin(q.a), K = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([e, g]) => { const w = e * q.w / 2, d = g * q.d / 2; return [q.x + w * c + d * f, q.z - w * f + d * c]; }); K.forEach((a, i) => { const b = K[(i + 1) % 4]; s.push(a[0], a[1], b[0], b[1], q.y0, q.y1); }); }
    const sf = this.s = new Float32Array(s); this.sg = new Izgara(sf.length / 6, (i, o) => { const b = i * 6; o[0] = Math.min(sf[b], sf[b + 2]); o[2] = Math.max(sf[b], sf[b + 2]); o[1] = Math.min(sf[b + 1], sf[b + 3]); o[3] = Math.max(sf[b + 1], sf[b + 3]); }, 1.6);
    const cf = this.c = new Float32Array(agac); this.cg = new Izgara(cf.length / 4, (i, o) => { o[0] = o[2] = cf[i * 4]; o[1] = o[3] = cf[i * 4 + 1]; }, 2);
  }
  /** (x, z) altındaki en üst yüzey; tavan: bunun üstündekiler (köprü tabliyesi) sayılmaz. Dönen nesne her çağrıda aynıdır. */
  zemin(x: number, z: number, tavan = 1e9): Zemin {
    const h = hc(x) * N + hc(z), u = this.u, r = this.z; r.y = -1e9; r.t = 0;
    for (let q = this.ug.bas[h], e = this.ug.bas[h + 1]; q < e; q++) { const i = this.ug.d[q], b = i * 9, ax = u[b], az = u[b + 2], v0x = u[b + 3] - ax, v0z = u[b + 5] - az, v1x = u[b + 6] - ax, v1z = u[b + 8] - az, px = x - ax, pz = z - az, D = v0x * v1z - v1x * v0z; if (Math.abs(D) < 1e-7) continue; const f = (px * v1z - v1x * pz) / D, g = (v0x * pz - px * v0z) / D; if (f < -1e-4 || g < -1e-4 || f + g > 1.0001) continue; const y = u[b + 1] + (u[b + 4] - u[b + 1]) * f + (u[b + 7] - u[b + 1]) * g; if (y > r.y && y <= tavan) { r.y = y; r.t = this.ut[i]; } }
    if (r.y < this.deniz + .05) { r.y = Math.max(r.y, this.deniz - .5); r.t = 9; } return r;
  }
  /** Daireyi engellerden dışarı iter; o: [dx, dz, derinlik] döner, çarpma yoksa derinlik 0 */
  it(x: number, z: number, y: number, R: number, o: number[]) {
    const h = hc(x) * N + hc(z), s = this.s, c = this.c; let X = x, Z = z; o[2] = 0;
    for (let q = this.sg.bas[h], e = this.sg.bas[h + 1]; q < e; q++) { const b = this.sg.d[q] * 6; if (s[b + 4] > y + 1.25 || s[b + 5] < y + .4) continue; const ax = s[b], az = s[b + 1], dx = s[b + 2] - ax, dz = s[b + 3] - az, t = Math.max(0, Math.min(1, ((X - ax) * dx + (Z - az) * dz) / (dx * dx + dz * dz))), ex = X - ax - dx * t, ez = Z - az - dz * t, l = ex * ex + ez * ez; if (l >= R * R) continue; const u = Math.sqrt(l) || 1e-4; X += ex / u * (R - u); Z += ez / u * (R - u); o[2] = Math.max(o[2], R - u); }
    for (let q = this.cg.bas[h], e = this.cg.bas[h + 1]; q < e; q++) { const b = this.cg.d[q] * 4, ex = X - c[b], ez = Z - c[b + 1], r = R + c[b + 2], l = ex * ex + ez * ez; if (l >= r * r || Math.abs(c[b + 3] - y) > 4) continue; const u = Math.sqrt(l) || 1e-4; X += ex / u * (r - u); Z += ez / u * (r - u); o[2] = Math.max(o[2], r - u); }
    o[0] = X - x; o[1] = Z - z; return o[2] > 0;
  }
}
/** Araç türleri: azami hız (m/sn), ivme, tutunma, dingil arası */
export const TURLER = [{ ad: 'Sedan', v: 44, i: 6.2, t: 9, L: 2.67 }, { ad: 'SUV', v: 40, i: 5.6, t: 8, L: 2.68 }, { ad: 'Lüks', v: 54, i: 7.4, t: 10, L: 2.86 }, { ad: 'Mercedes', v: 60, i: 8.2, t: 10.5, L: 3.05 }];
export type Araba = { x: number; y: number; z: number; a: number; e: number; yat: number; vx: number; vy: number; vz: number; dir: number; teker: number; hava: boolean; t: number; vf: number; kay: number; carp: number; islak: number; gir: number; w: number; yt: number; ed: number };
export const yeniAraba = (x: number, y: number, z: number, a: number): Araba => ({ x, y, z, a, e: 0, yat: 0, vx: 0, vy: 0, vz: 0, dir: 0, teker: 0, hava: false, t: 1, vf: 0, kay: 0, carp: 0, islak: 0, gir: 0, w: 0, yt: 0, ed: 0 });
const _o = [0, 0, 0], SIN = 3270;
/** Bir adım: gaz −1..1 (eksi: fren, dururken geri), dir −1 sol..1 sağ, el: el freni. Diğer araçlar: [x, z, y]… */
export function sur(q: Araba, w: Dunya, dt: number, gaz: number, dir: number, el: boolean, tip: (typeof TURLER)[0], yagmur = 0, diger: number[] = [], has = 1) {
  const ca = Math.cos(q.a), sa = Math.sin(q.a); let f = q.vx * ca - q.vz * sa, s = q.vx * sa + q.vz * ca; const yol = q.t === 1 || q.t === 2 || q.t === 3, su = q.t === 9;
  // direksiyon: tuşta da yumuşak döner, bırakınca çabuk toplar; tam kırınca her hızda tekerin tuttuğu en dar dönüş (savrulup spin atmaz)
  const hd = Math.abs(f), g = tip.t * (1 - .3 * yagmur) * (yol ? 1 : .62), birak = Math.abs(dir) < Math.abs(q.gir) || dir * q.gir < 0, kit = Math.min(.6, Math.atan(1.12 * g * tip.L / Math.max(1, f * f))), f0 = f;
  q.gir += Math.max(-1, Math.min(1, (dir - q.gir) / Math.max(1e-4, dt * has * (birak ? 7 : 4.4 - Math.min(1.6, hd * .05))))) * dt * has * (birak ? 7 : 4.4 - Math.min(1.6, hd * .05)); q.dir = q.gir * kit;
  if (!q.hava) {
    const vm = su ? 2 : yol ? tip.v : tip.v * .42, iv = yol ? tip.i : tip.i * .72;
    if (gaz > 0) f += f < -.3 ? 13 * dt * gaz : Math.max(0, iv * gaz * (1 - (Math.max(0, f) / vm) ** 1.6)) * dt * (1 + .5 * Math.max(0, 1 - f / 9)); else if (gaz < 0) f = f > .4 ? Math.max(0, f + 15 * gaz * dt) : Math.max(-9, f + 4.2 * gaz * dt);
    if (hd > vm) f *= Math.exp(-dt * (su ? 5 : 1.3)); f -= f * (gaz ? .02 : .32) * dt; if (!gaz && Math.abs(f) < .35) f *= Math.exp(-dt * 5); if (el) f -= Math.sign(f) * Math.min(Math.abs(f), 5.5 * dt);
    if (Math.abs(q.e) > .035) f -= 9.8 * Math.sin(q.e) * dt * (q.e > .62 ? 2.4 : .55); // yokuş
    // gövde dönüşe ağırlığıyla girer; el freninde arka kopar
    const max = (el ? 1.5 : 1) * g / Math.max(3, hd), dw = Math.max(-max, Math.min(max, f / tip.L * Math.tan(q.dir))) + (el && hd > 5 ? q.gir * .85 : 0); q.w += (dw - q.w) * (1 - Math.exp(-dt * (yol ? 11 : 6.5) * (el ? .5 : 1))); if (hd < .5) q.w *= hd / .5; q.a -= q.w * dt;
    // yan kayma: el freninde ve toprakta geç toparlar
    const c2 = Math.cos(q.a), s2 = Math.sin(q.a), vx = f * ca + s * sa, vz = -f * sa + s * ca; f = vx * c2 - vz * s2; s = vx * s2 + vz * c2; const h0 = Math.hypot(f, s); s = Math.sign(s) * Math.max(0, Math.abs(s) - (g * (el ? .5 : 1.25) + Math.abs(s) * (el ? .8 : 3.2)) * dt); if (Math.abs(s) > .4 && Math.abs(f) > 2) f = Math.sign(f) * Math.min(h0, Math.sqrt(Math.max(0, h0 * h0 - s * s)) * .15 + Math.abs(f) * .85); q.vx = f * c2 + s * s2; q.vz = -f * s2 + s * c2; q.kay = Math.abs(s);
  } else { q.kay = 0; q.a -= q.w * dt; }
  { const b = 1 - Math.exp(-dt * 7), yan = q.hava ? 0 : q.w * f, ileri = q.hava ? 0 : (f - f0) / Math.max(dt, .001); q.yt += (-Math.max(-.05, Math.min(.05, yan * .0048)) - q.yt) * b; q.ed += (Math.max(-.035, Math.min(.022, ileri * .0032)) - q.ed) * b; } // virajda yana, frende öne yatar
  if (!gaz && !q.hava && Math.hypot(q.vx, q.vz) < .7) { q.vx = q.vz = 0; f = 0; } // dururken yokuşta kaymaz
  q.vf = f; q.teker += f * dt;
  const n = Math.max(1, Math.ceil(Math.hypot(q.vx, q.vz) * dt / .45)); q.carp = 0;
  for (let i = 0; i < n; i++) {
    q.x += q.vx * dt / n; q.z += q.vz * dt / n; const c = Math.cos(q.a), k = Math.sin(q.a);
    for (const u of [1.32, -1.32, 0]) { const px = q.x + c * u, pz = q.z - k * u, vur = (dx: number, dz: number, m: number) => { const l = Math.hypot(dx, dz) || 1, nx = dx / l, nz = dz / l; q.x += dx; q.z += dz; const vn = q.vx * nx + q.vz * nz; if (vn < 0) { q.vx -= nx * vn * m; q.vz -= nz * vn * m; q.vx *= .985; q.vz *= .985; q.carp = Math.max(q.carp, -vn); } if (u) { const mo = (nx * -k - nz * c) * u; q.a += Math.max(-.02, Math.min(.02, mo * l * .35)); } };
      if (w.it(px, pz, q.y, .88, _o)) vur(_o[0], _o[1], 1.22);
      for (let j = 0; j < diger.length; j += 4) { if (Math.abs(diger[j + 3] - q.y) > 3) continue; const e = diger[j + 2]; for (const t of [1.3, 0, -1.3]) { const dx = px - diger[j] - Math.cos(e) * t, dz = pz - diger[j + 1] + Math.sin(e) * t, l = Math.hypot(dx, dz); if (l < 1.8 && l > .01) vur(dx / l * (1.8 - l), dz / l * (1.8 - l), 1.3); } } }
  }
  const r = Math.max(Math.abs(q.x), Math.abs(q.z)); if (r > SIN) { if (Math.abs(q.x) > SIN) { q.x = Math.sign(q.x) * SIN; q.vx = 0; } if (Math.abs(q.z) > SIN) { q.z = Math.sign(q.z) * SIN; q.vz = 0; } }
  if (q.carp > 2) q.w *= .4;
  oturt(q, w, dt, tip);
}
/** Dört teker zemine basar: yükseklik, yokuş ve yatma; altı boşalırsa düşer */
export function oturt(q: Araba, w: Dunya, dt: number, tip: (typeof TURLER)[0], ilk = false) {
  const c = Math.cos(q.a), k = Math.sin(q.a), L = tip.L / 2, tv = ilk ? 1e9 : q.y + 1.3, y = [0, 0, 0, 0]; let islak = 0;
  for (let i = 0; i < 4; i++) { const u = i < 2 ? L : -L, v = i % 2 ? .76 : -.76, g = w.zemin(q.x + c * u + k * v, q.z - k * u + c * v, tv); y[i] = g.y < -1e8 ? q.y : g.y; if (g.t === 9) islak++; }
  const m = w.zemin(q.x, q.z, tv); q.t = islak > 2 ? 9 : m.t === 9 ? 0 : m.t; q.islak = islak > 2 ? q.islak + dt : 0;
  const on = (y[0] + y[1]) / 2, ar = (y[2] + y[3]) / 2, sol = (y[0] + y[2]) / 2, sag = (y[1] + y[3]) / 2, h = (on + ar) / 2, e = Math.atan2(on - ar, tip.L), t = Math.atan2(sol - sag, 1.52);
  if (ilk) { q.y = h; q.e = e; q.yat = t; q.vy = 0; q.hava = false; return; }
  if (q.y > h + .1) { q.vy -= 9.8 * dt; q.y = Math.max(h, q.y + q.vy * dt); q.hava = q.y > h + .16; if (!q.hava) q.vy = 0; } else { const o = q.y; q.y += (h - q.y) * (1 - Math.exp(-dt * 20)); q.vy = Math.max(-2, Math.min(5, (q.y - o) / Math.max(dt, .004))) * .6; q.hava = false; }
  const b = 1 - Math.exp(-dt * (q.hava ? 1.5 : 13)); q.e += (e - q.e) * b; q.yat += (t - q.yat) * b;
}
type Kaynak = { ag: Ag[]; yol: ArrayBuffer | null; nehir: ArrayBuffer | null; sehir: ArrayBuffer | null; maki: ArrayBuffer | null; kenar?: ArrayBuffer | null; agaclar: (string | number)[][]; park: number[][]; deniz: number };
/** Çizilen parçalardan sürüş dünyası */
export function dunyaKur(k: Kaynak) {
  const ag = [...k.ag], kutu: Kutu[] = [], c: number[] = [];
  if (k.yol) { const [ni, nk] = new Uint32Array(k.yol, 0, 2), ix = new Uint32Array(k.yol, 8, ni), v = new Int16Array(k.yol, 8 + ni * 4, nk * 6), p = new Float32Array(nk * 3); for (let i = 0; i < nk; i++) { p[i * 3] = v[i * 6] / 9; p[i * 3 + 1] = v[i * 6 + 1] / 40; p[i * 3 + 2] = v[i * 6 + 2] / 9; } const E = [2, 2.6, 5, 7.2, 11.6, 4.6], yol: number[] = [], sev: number[] = [], kal: number[] = []; for (let i = 0; i < ni; i += 3) { const u = Math.max(...[0, 1, 2].map(j => Math.abs(v[ix[i + j] * 6 + 3]) / 50)); (u > 90 ? kal : u > E[v[ix[i] * 6 + 5]] + 1.5 ? sev : yol).push(ix[i], ix[i + 1], ix[i + 2]); } ag.push({ ad: 'uzakyol', p, ix: yol }, { ad: 'toprak', p, ix: sev }, { ad: 'kaldirim', p, ix: kal }); }
  if (k.nehir) { const v = new Int16Array(k.nehir), n = v.length / 3, p = new Float32Array(n * 3), ix: number[] = []; for (let i = 0; i < n; i++) { p[i * 3] = v[i * 3] / 9; p[i * 3 + 1] = v[i * 3 + 1] / 40; p[i * 3 + 2] = v[i * 3 + 2] / 9; } for (let i = 11; i < n; i += 11) for (let j = 2; j < 8; j++) { const q = i + j + 1; ix.push(q - 12, q - 1, q, q - 12, q, q - 11); } ag.push({ ad: 'su', p, ix }); }
  if (k.sehir) { const v = new Int16Array(k.sehir); for (let i = 0; i < v.length; i += 7) kutu.push({ x: v[i] / 9, z: v[i + 2] / 9, w: v[i + 3] / 50, d: v[i + 4] / 50, a: v[i + 5] / 10000, y0: v[i + 1] / 40 - 1, y1: v[i + 1] / 40 + (v[i + 6] % 10) * 3 + Math.floor(v[i + 6] / 10) / 10 }); }
  for (const [x, y, z, a] of k.park) kutu.push({ x, z, w: 4.4, d: 1.8, a, y0: y, y1: y + 1.4 });
  for (const a of k.agaclar) if (a[0] !== 'cali') c.push(+a[1], +a[3], a[0] === 'selvi' ? .3 : .22, +a[2]);
  if (k.maki) { const v = new DataView(k.maki); for (let i = 0; i + 10 <= v.byteLength; i += 10) if (v.getUint8(i + 7) > 7) c.push(v.getInt16(i, true) / 10, v.getInt16(i + 4, true) / 10, .16 * v.getUint8(i + 6) / 50, v.getInt16(i + 2, true) / 100); } // meşe gövdeleri
  if (k.kenar) { const v = new Int16Array(k.kenar), K: Record<number, [number, number, number]> = { 1: [.12, 4, .8], 5: [2, 2, 3], 11: [2.7, 4.4, 2.6] }; for (let i = 0; i < v.length; i += 5) { const t = v[i] % 100, x = v[i + 1] / 9.9, y = v[i + 2] / 40, z = v[i + 3] / 9.9, a = v[i + 4] / 1e4, q = K[t]; if (q) kutu.push(t === 1 ? { x, z, w: q[1], d: q[0], a, y0: y, y1: y + q[2] } : { x, z, w: q[0], d: q[1], a, y0: y, y1: y + q[2] }); else if (t === 4) c.push(x, z, .5, y); else if (t === 7) c.push(x, z, .7, y); } }
  return new Dunya(ag, kutu, c, k.deniz);
}
