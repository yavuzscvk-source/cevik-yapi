// Zemin kat (açık otopark), teras ve çevre. Çevre fotoğraflardan yaklaşık kütle olarak kuruldu; ölçülü değildir.
import fs from 'node:fs'; import * as THREE from 'three';
import * as P from './plan.mjs';
import { Geo, close, uni, sub } from './geo.mjs';
import { Obj } from './mobilya.mjs';
import { zarf, plaka, delik, kol, odalar, kapilar, pencereler, merdiven, eksen } from './kat.mjs';
const V = (x, y, z) => new THREE.Vector3(x, y, z), R = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]], mp = p => p.map(P.m);
const ss = (x, a, b) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// Konum: Susanoğlu (Silifke/Mersin). Arazi, açık yükseklik verisinden (Terrarium/SRTM ~30 m) plan eksenine döndürülerek örneklendi.
// Kuzey oku planın yukarısından 6,5° sola yatık. Kot 0 = bina zemini ≈ deniz + 38,8 m.
const A = JSON.parse(fs.readFileSync(new URL('./arazi.json', import.meta.url)));
export const DENIZ = -38.8;
const orn = ({ st, n, h }, x, z) => { const a = Math.min(2 * n - .001, Math.max(0, x / st + n)), b = Math.min(2 * n - .001, Math.max(0, z / st + n)), i = a | 0, j = b | 0, u = a - i, v = b - j, w = 2 * n + 1, q = (i, j) => h[j * w + i]; return q(i, j) * (1 - u) * (1 - v) + q(i + 1, j) * u * (1 - v) + q(i, j + 1) * (1 - u) * v + q(i + 1, j + 1) * u * v; };
export const arazi = (x, z) => { const r = Math.max(Math.abs(x), Math.abs(z)), t = ss(r, 600, 780); return (t < 1 ? orn(A.ince, x, z) * (1 - t) : 0) + (t > 0 ? orn(A.kaba, x, z) * t : 0); };
export const yuk = (x, z) => { const r = Math.hypot(x, z), t = ss(r, 30, 95), y = x < -9.8 ? ss(z, -15, 11) * 3 * (1 - ss(z, 15, 26)) : -1.2 * ss(x, 15, 30); return y * (1 - t) + (t ? arazi(x, z) * t : 0); };
const hol = odalar.find(o => o.id === 'hol').net, lift = odalar.find(o => o.id === 'asansor').net;
const cekirdekDis = mp(R(92.5, 820, 537.9, 1017)), K = id => [...kapilar, ...pencereler].find(k => k.id === id);
export const cekirdek = sub(close(cekirdekDis), hol, lift, ...['A-giris', 'B-giris', 'asansor', 'M-p'].map(i => close(K(i).r)));
const kolonlar = sub(uni(...kol.map(close)), close(cekirdekDis));
export const zeminEngel = uni(cekirdek, kolonlar, close(K('asansor').r), close(K('M-p').r));

export function zemin() {
  const G = new Geo(), T = P.KOT.ilk - P.KOT.doseme;
  const ic = (x, z) => x > -5.45 && x < 1 && z > -2.65 && z < 0 && (x < -1.34 || x > -1.1);
  G.yan(cekirdek, (x, z) => { const b = ['A-giris', 'B-giris', 'asansor', 'M-p'].map(K).find(b => Math.abs(x - eksen(b.r).c[0]) < eksen(b.r).w / 2 + .001 && Math.abs(z - eksen(b.r).c[1]) < .13 && b.id !== 'asansor' && b.id !== 'M-p'); return [{ k: 'zemin|' + (ic(x, z) ? 'boya_hol' : 'cephe'), y0: 0, y1: T }]; });
  for (const id of ['A-giris', 'B-giris', 'asansor', 'M-p']) { const b = K(id), p = uni(close(b.r)), y1 = b.y1; const f = (x, z) => [{ k: 'zemin|' + (ic(x, z) ? 'boya_hol' : 'cephe'), y0: y1, y1: T }]; G.yan(p, f); G.flat('zemin|boya_hol', p, y1, -1); if (b.y0) { G.yan(p, (x, z) => [{ k: 'zemin|' + (ic(x, z) ? 'boya_hol' : 'cephe'), y0: 0, y1: b.y0 }]); G.flat('zemin|mermer', p, b.y0, 1); }
    const { c, u, w, t } = eksen(b.r), o = new Obj(G, 'zemin', c[0], c[1], -Math.atan2(u[1], u[0]) * 180 / Math.PI, true); for (const s of [-1, 1]) o.box(id === 'asansor' ? 'metal' : 'dograma', .05, y1 - b.y0, t + .04, s * (w / 2 - .02), b.y0, 0, .004); o.box(id === 'asansor' ? 'metal' : 'dograma', w, .05, t + .04, 0, y1 - .05, 0, .004); if (id === 'asansor') for (const s of [-1, 1]) o.box('metal', w / 2 - .05, y1 - .05, .03, s * (w / 4 - .02), 0, 0, .003); }
  G.yan(kolonlar, () => [{ k: 'zemin|kolon', y0: 0, y1: T }]);
  G.flat('zemin|tavan_zemin', sub(plaka, delik, lift, cekirdek), T - .001, -1, .35); G.flat('zemin|granit', hol, .015, 1); 
  for (const [x, z] of LAMBA_Z) new Obj(G, 'zemin', x, z, 0, true).box('beyaz', 1.2, .05, .12, 0, T - .055, 0, .01).box('isik', 1.14, .012, .07, 0, T - .066, 0, .004);
  // park çizgileri (temsili)
  const cz = (x, z, w, d) => G.flat('zemin|cizgi', [[R(x, z, x + w, z + d).concat([[x, z]])]], .012, 1, .5);
  for (const x of [-4.75, -2.2, .35, .95, 3.55]) cz(x, -8.3, .09, 4.9); for (const x of [-.85, 1.75, -4.7, -1.6]) cz(x, .8, .09, 4.7);
  merdiven(G, 'zemin', 0, P.KOT.ilk); return G;
}
export const LAMBA_Z = [[-3.2, -5.6], [2.2, -5.4], [-3.4, 3.2], [1.4, 2.0], [4.0, -2]];
export function teras() { // en üst döşeme
  const G = new Geo(), y = P.KOT.kat, D = P.KOT.doseme; G.yan(plaka, () => [{ k: 'cati|bant', y0: y - D, y1: y + .02 }]); G.flat('cati|teras', plaka, y + .02, 1, .5); G.flat('cati|cephe_alt', sub(plaka, zarf), y - D, -1); G.flat('cati|tavan', uni(delik), y - D, -1, .4);
  const r = plaka[0][0]; for (let i = 0; i < r.length - 1; i++) { const a = r[i], b = r[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < .05) continue; const nx = -dz / L, nz = dx / L, o = new Obj(G, 'cati', (a[0] + b[0]) / 2 + nx * .08, (a[1] + b[1]) / 2 + nz * .08, -Math.atan2(dz, dx) * 180 / Math.PI, true); o.box('bant', L, .5, .16, 0, y + .02, 0, .002).box('dograma', L + .04, .03, .22, 0, y + .52, 0, .004); }
  return G;
}

// Komşu binaların pencereleri çalışma anında örneklenir: [x, y, z, açı, tür] (0 pencere, 1 balkon kapısı, 2/3 uzak karşılıkları)
export const CAMLAR = [];
const camEkle = (t, x, y, z, nx, nz, tip) => (t.cam ??= []).push([x, y, z, nx, nz, tip]);
let bs = 77; const br = () => (bs = bs * 48271 % 2147483647) / 2147483647;
const gunesEnerjisi = (o, x, y, z, rot = 0, s = 1) => { // çatı su ısıtıcısı: panel + depo + ayak
  const e = Math.sin(rot), f = Math.cos(rot); o.box('cam_koyu', 1.9 * s, .07, 1.7 * s, x, y + .62, z, 0, rot, .62); o.box('komsu_beyaz', 1.98 * s, .05, 1.78 * s, x, y + .585, z, 0, rot, .62); o.put('metal', new THREE.CylinderGeometry(.27 * s, .27 * s, 1.75 * s, 10, 1), x - e * .78, y + 1.42, z - f * .78, 0, rot, Math.PI / 2); for (const k of [-.7, .7]) o.box('komsu_gri', .05, 1.25, .05, x - e * .72 + f * k, y, z - f * .72 - e * k, 0, rot);
};
function blok(G, { x0, x1, z0, z1, y0, kat: n, duvar = 'komsu', aks = 'komsu_gri', yon = [], pen = 3, yakin = true }) {
  const H = n * 3, k = m => 'cevre|' + m, o = new Obj(G, 'cevre', 0, 0, 0, true), C = yakin ? 1 : 1.5;
  const f = [[x0, z1, x1, z1], [x1, z1, x1, z0], [x1, z0, x0, z0], [x0, z0, x0, z1]];
  f.forEach(([a, b, c, d], fi) => {
    G.quad(k(duvar), V(a, y0 - 7, b), V(c, y0 - 7, d), V(c, y0, d), V(a, y0, b), 3); G.quad(k(duvar), V(a, y0, b), V(c, y0, d), V(c, y0 + H, d), V(a, y0 + H, b), C);
    const L = Math.hypot(c - a, d - b), ux = (c - a) / L, uz = (d - b) / L, w = Math.max(1, Math.floor(L / pen)), ox = uz === 0 ? 0 : (uz < 0 ? 1 : -1), oz = ux === 0 ? 0 : (ux > 0 ? 1 : -1), rot = -Math.atan2(uz, ux), bal = yon.includes(fi);
    const P = (t, e) => [a + ux * t + ox * e, b + uz * t + oz * e], kutu = (m, t, y, e, W, h, D, r = 0) => { const [x, z] = P(t, e); o.box(m, W, h, D, x, y, z, r, rot); };
    kutu('komsu_koyu_x', L / 2, y0 - 2, .03, L + .06, 2.7, .06); for (let i = 1; i < n; i++) if (!bal) kutu('komsu_beyaz_x', L / 2, y0 + i * 3 - .12, .02, L + .04, .16, .05); // subasman, kat silmesi
    if (!bal) { const j = Math.max(0, (w >> 1) - 1); kutu(aks + '_x', (j + 1) / w * L, y0 + .7, .035, L / w * .42, H - .9, .07); } // renkli düşey bant
    for (const t of [.25, L - .25]) { const [x, z] = P(t, .07); o.put('komsu_beyaz_x', new THREE.CylinderGeometry(.05, .05, H + .5, 6, 1), x, y0 + H / 2, z); }
    for (let i = 0; i < n; i++) {
      const y = y0 + i * 3;
      for (let j = 0; j < w; j++) { const t = (j + .5) / w * L, kapi = bal && j % 3 === 1, [x, z] = P(t, .035); camEkle(G, x, kapi ? y + 1.13 : y + 1.62, z, ox, oz, kapi ? 1 : 0);
        if (!kapi && br() < (bal ? .1 : .3)) { const yk = bal ? y + 2.42 : y + .22; if (!bal || i === 0) { kutu('komsu_beyaz_x', t + .1, yk, .2, .8, .54, .3, 0); const [cx, cz] = P(t, .357); o.put('komsu_koyu', new THREE.CylinderGeometry(.19, .19, .012, 14), cx, yk + .27, cz, Math.PI / 2, 0, -Math.atan2(ox, oz)); } } }
      if (bal && i > 0) {
        const bL = L * .76, b0 = (L - bL) / 2, bol = Math.max(1, Math.round(bL / 6)); kutu(aks, L / 2, y - .22, .7, bL, .3, 1.4); kutu('komsu_beyaz', L / 2, y + 1.02, 1.36, bL, .05, .06);
        for (let q = 0; q <= bol; q++) kutu(duvar, b0 + bL * q / bol, y, .68, .14, i === n - 1 ? 2.75 : 2.74, 1.3); for (const h of [.22, .42, .62, .82]) kutu('komsu_gri_x', L / 2, y + h, 1.36, bL, .022, .022); for (let q = 0; q <= bol * 3; q++) kutu('komsu_beyaz', b0 + bL * q / (bol * 3), y + .06, 1.36, .04, .96, .04);
        for (let q = 0; q < bol; q++) if (br() < .6) { const t = b0 + bL * (q + .25 + br() * .5) / bol; kutu(br() < .5 ? 'komsu_koyu' : 'komsu_krem', t, y + .08, .8, .5, .8, .5, 0); if (br() < .5) kutu('komsu_beyaz', t + .9, y + .08, .75, .9, .7, .6, 0); }
      }
    }
    if (fi === yon[0]) { kutu('komsu_koyu', L * .5, y0 + 2.45, .9, 3, .18, 1.8); kutu('cam_koyu', L * .5, y0, .06, 1.8, 2.4, .1); }
  });
  G.flat(k('komsu_dam'), [[R(x0, z0, x1, z1).concat([[x0, z0]])]], y0 + H, 1, 3); for (const [a, b, c, d] of f) { const L = Math.hypot(c - a, d - b); o.box('komsu_beyaz', L + .24, .62, .22, (a + c) / 2, y0 + H - .06, (b + d) / 2, 0, -Math.atan2(d - b, c - a)); o.box(aks, L + .34, .07, .34, (a + c) / 2, y0 + H + .56, (b + d) / 2, 0, -Math.atan2(d - b, c - a)); }
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; o.box(duvar, 4.2, 2.7, 3.4, mx - 2, y0 + H, mz, 0).box('komsu_gri', 4.6, .14, 3.8, mx - 2, y0 + H + 2.7, mz, 0).box('komsu_koyu', .9, 2, .06, mx - 2, y0 + H, mz + 1.72, 0); // merdiven kulesi
  for (const [q, r] of [[0, 1], [1, 1], [2, 1], [3, 1], [0, -1], [1, -1], [2, -1], [3, -1]]) { const x = x0 + 2.2 + q * (x1 - x0 - 4.4) / 3, z = mz + r * (z1 - z0) * .33; if (br() < .85) gunesEnerjisi(o, x, y0 + H, z); }
  for (let q = 0; q < 3; q++) { const x = x0 + 1.5 + br() * (x1 - x0 - 3), z = z0 + 1 + br(); o.put('komsu_beyaz', new THREE.CylinderGeometry(.42, .06, .16, 12), x, y0 + H + 1.1, z, 1.1, 0, 0).box('komsu_gri', .04, 1.1, .04, x, y0 + H, z - .1, 0); }
}

// Uydu görüntüsünden okunan yerleşim. T: gerçek doğu/güney (m) → plan ekseni
const TH = 6.5 * Math.PI / 180, T = ([e, g]) => { const n = -g; return [e * Math.cos(TH) - n * Math.sin(TH), -(e * Math.sin(TH) + n * Math.cos(TH))]; };
const U3 = p => p.map(([x, y]) => T([(x - 533) / .69, (y - 862) / .69])); // bölge görüntüsü pikseli → plan
const SOKAK = [[-200, -36], [-120, -33], [-70, -30], [-40, -27], [-11, -24.5], [3, -23], [15, -18.5], [28, -7.5], [39, 7], [50, 24], [61, 43], [76, 66], [95, 100], [112, 140], [124, 172]].map(T);
const D400 = U3([[1100, 660], [924, 770], [780, 890], [620, 985], [480, 1075], [340, 1190], [200, 1330], [0, 1500], [-160, 1680]]);
const KASABA = [[[520, 838], [380, 805], [370, 640], [290, 620], [150, 620], [130, 800], [60, 870], [-60, 1000], [-60, 1500], [200, 1310], [335, 1175], [475, 1060], [600, 975], [560, 885]], [[640, 1015], [590, 1100], [640, 1120], [640, 1180], [755, 1195], [775, 1260], [700, 1410], [560, 1490], [505, 1430], [410, 1300], [310, 1250], [350, 1205], [485, 1095]], [[650, 1035], [735, 990], [775, 1035], [700, 1075]]].map(U3);
const pin = ([x, y], p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const kasaba = (x, z) => KASABA.findIndex(k => pin([x, z], k)), yolUz = (x, z, p) => { let m = 1e9; for (let i = 0; i < p.length - 1; i++) { const [a, b] = p[i], dx = p[i + 1][0] - a, dz = p[i + 1][1] - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(x - a - t * dx, z - b - t * dz)); } return m; };
// yakın komşular: merkez (gerçek doğu, güney), boyut, dönüş, kat
const KOMSU = [
  { c: [-31, -3.5], w: 27, d: 18, r: 0, kat: 7, aks: 'komsu_sari', yon: [1, 2, 0], y: 2 }, { c: [-19, 32], w: 22, d: 19, r: 8, kat: 7, yon: [0], y: 1.2 }, { c: [22, 22], w: 17, d: 18, r: -24, kat: 4, aks: 'komsu_koyu', yon: [2, 1], y: -3.2 },
  { c: [30, 45], w: 19, d: 17, r: -20, kat: 4, aks: 'komsu_gri', yon: [1], y: -4.5 }, { c: [37, 65], w: 23, d: 16, r: -14, kat: 4, aks: 'komsu_gri', yon: [1], y: -6 }, { c: [4, 62], w: 21, d: 19, r: 10, kat: 4, aks: 'komsu_sari', yon: [0], y: -5 },
  { c: [-46, 22], w: 13, d: 15, r: 5, kat: 4, yon: [0], y: .5 }, { c: [-59, -8], w: 14, d: 21, r: 3, kat: 6, aks: 'komsu_koyu', yon: [2], y: 2.4 }, { c: [-86, -10], w: 16, d: 16, r: 4, kat: 5, aks: 'komsu_sari', yon: [2], y: 3 }];
export const agaclar = [], MAKI = []; const ornekle = (y, st, dy) => { const c = new THREE.CatmullRomCurve3(y.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), n = Math.round(c.getLength() / st); return Array.from({ length: n + 1 }, (_, i) => { const p = c.getPointAt(i / n); return [+p.x.toFixed(2), +(yuk(p.x, p.z) + dy).toFixed(2), +p.z.toFixed(2)]; }); }; export const YOLLAR = () => ({ d400: ornekle(D400, 14, 1.15), sokak: ornekle(SOKAK, 6, .06) }); export const LAMBA_S = [[-34, -22.6], [-6, -20.4], [22, -9.5], [45, 22]].map(T);

export function cevre() {
  const G = new Geo(), o = new Obj(G, 'cevre', 0, 0, 0, true); let s = 11; const r = () => (s = s * 48271 % 2147483647) / 2147483647;
  const yuzey = (m, xs, zs, dy = 0, cut = () => false) => { const b = G.bk('cevre|' + m); for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) { const a = xs[i], c = xs[i + 1], d = zs[j], e = zs[j + 1]; if (cut((a + c) / 2, (d + e) / 2)) continue; const p = (x, z) => V(x, yuk(Math.min(Math.max(x, a + 1e-4), c - 1e-4), z) + dy, z), q = [p(a, d), p(a, e), p(c, e), p(c, d)], n = [[a, d], [a, e], [c, e], [c, d]].map(([x, z]) => V(yuk(x - 1, z) - yuk(x + 1, z), 2, yuk(x, z - 1) - yuk(x, z + 1)).normalize()); const yk = Math.abs(a) < 20 && Math.abs(d) < 20, f = V().crossVectors(q[1].clone().sub(q[0]), q[3].clone().sub(q[0])).normalize(); const N = yk ? [f, f, f, f] : n; const id = q.map((w, k) => G.v(b, w, N[k], V(0, 0, 0))); b.i.push(id[0], id[1], id[2], id[0], id[2], id[3]); } };
  const L = (a, b, st) => { const n = Math.max(1, Math.round((b - a) / st)); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); }, J = (...a) => [...new Set(a.flat().map(v => +v.toFixed(3)))].sort((x, y) => x - y);
  const UZ = [52, 60, 69, 79, 90, 103, 118, 135, 154, 175, 198, 223, 250, 280, 313, 350, 390, 435, 485, 540, 600, 670, 750, 850, 970, 1120, 1320, 1570, 1880, 2260, 2720, 3300], ayna = UZ.map(v => -v).reverse();
  const X = J(ayna, L(-45, -18, 3), L(-18, -9.8, 2), L(-9.8, 14, 2), L(14, 45, 3), UZ), Z = J(ayna, L(-45, -14, 3), L(-14, 14, 2), L(14, 45, 3), UZ);
  yuzey('arazi', X, Z, -.05, (x, z) => x > -18 && x < 14 && z > -14 && z < 14);
  // yol şeritleri: çizgi boyunca araziye oturur
  const serit = (m, yol, g, st, dy, x0 = -g / 2) => {
    const cv = new THREE.CatmullRomCurve3(yol.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), n = Math.round(cv.getLength() / st), k = Math.max(1, Math.round(g / 1.6)), b = G.bk('cevre|' + m); let on;
    for (let i = 0; i <= n; i++) { const p = cv.getPointAt(i / n), t = cv.getTangentAt(i / n), q = []; for (let j = 0; j <= k; j++) { const e = x0 + g * j / k, x = p.x - t.z * e, z = p.z + t.x * e; q.push(V(x, yuk(p.x, p.z) * .5 + yuk(x, z) * .5 + dy, z)); } if (on) for (let j = 0; j < k; j++) { G.tri(b, on[j], on[j + 1], q[j + 1], V(0, 1, 0)); G.tri(b, on[j], q[j + 1], q[j], V(0, 1, 0)); } on = q; }
    return cv;
  };
  const so = serit('asfalt', SOKAK, 6.4, 1.6, .06); serit('toprak', SOKAK, 2.2, 2.4, .02, 3.1); serit('toprak', SOKAK, 2.4, 2.4, .02, -5.4);
  serit('asfalt', D400, 11, 9, 1.1, 1.5); serit('asfalt', D400, 11, 9, 1.1, -12.5); serit('toprak', D400, 3, 9, 1.15); serit('toprak', D400, 5, 9, .9, 12.5); serit('toprak', D400, 5, 9, .9, -17.5);
  yuzey('beton_yol', L(-18, -9.82, .8), L(-20.5, 14, .8), .03); yuzey('beton_yol', L(-7, 6, .8), L(-19.5, -13.4, .8), .02);
  G.flat('cevre|toprak', [[R(-19, -14.8, 14.8, 14.8).concat([[-19, -14.8]])]], -.09, 1, 1.2);
  G.flat('cevre|kilit', [[R(-9.7, -13.6, 9.2, 10.6).concat([[-9.7, -13.6]])]], 0, 1, .34); G.flat('cevre|cim', [[R(9.2, -14, 14, 14).concat([[9.2, -14]])]], .04, 1, .5); G.flat('cevre|cim', [[R(-9.7, 10.6, 9.2, 14).concat([[-9.7, 10.6]])]], .04, 1, .5);
  o.box('bordur', .14, .12, 24.4, 9.2, 0, -1.6, 0).box('bordur', 18.9, .12, .14, -.25, 0, 10.6, 0);
  // batı istinat duvarı + tel çit (şantiye fotoğrafı)
  for (let z = -14; z < 26; z += 1) { const h = yuk(-10, z + .5) + .35; o.box('kolon', .24, h, 1, -9.82, 0, z + .5, 0); }
  for (let z = -14; z <= 14.1; z += 2) o.box('cit_direk', .07, 1.45, .07, -9.82, yuk(-10, z) + .3, z, 0);
  for (let z = -14; z < 14; z += 2) { const a = yuk(-10, z) + .35, b = yuk(-10, z + 2) + .35, e = Math.atan2(b - a, 2); for (const h of [.1, .5, .9, 1.3]) o.box('cit', .012, .012, 2, -9.82, (a + b) / 2 + h, z + 1, 0, 0, -e); for (let q = 0; q < 12; q++) o.box('cit', .008, 1.3, .008, -9.82, a + (b - a) * q / 12 + .05, z + q / 6, 0); }
  // komşular (döndürülmüş kütleler)
  const aktar = (t, m) => { for (const [x, y, z, nx, nz, tip] of t.cam || []) { const p = V(x, y, z).applyMatrix4(m), n = V(nx, 0, nz).transformDirection(m); CAMLAR.push(p.x, p.y, p.z, Math.atan2(n.x, n.z), tip); } for (const [k, b] of t.b) { if (!b.i.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setIndex(b.i); g.applyMatrix4(m); G.add(k, g); } };
  const km = KOMSU.map(k => ({ ...k, p: T(k.c) }));
  for (const k of km) { const t = new Geo(); blok(t, { x0: -k.w / 2, x1: k.w / 2, z0: -k.d / 2, z1: k.d / 2, y0: 0, kat: k.kat, aks: k.aks, yon: k.yon, yakin: Math.hypot(...k.p) < 48 }); aktar(t, new THREE.Matrix4().makeTranslation(k.p[0], k.y, k.p[1]).multiply(new THREE.Matrix4().makeRotationY(-(k.r + 6.5) * Math.PI / 180 * -1 * -1))); }
  const yakin = (x, z, m = 13) => (x > -26 && x < 22 && z > -22 && z < 22) || km.some(k => Math.hypot(k.p[0] - x, k.p[1] - z) < Math.max(k.w, k.d) / 2 + m), yolda = (x, z, a = 5, b = 20) => yolUz(x, z, SOKAK) < a || yolUz(x, z, D400) < b;
  // kasaba dokusu
  const ev = []; for (let i = 0; i < 9000 && ev.length < 330; i++) {
    const a = r() * 6.283, R0 = 45 + r() ** .85 * 820, x = Math.cos(a) * R0, z = Math.sin(a) * R0, b = kasaba(x, z); if (b < 0 || yakin(x, z) || yolda(x, z, 14, 30) || ev.some(e => Math.abs(e[0] - x) < 19 && Math.abs(e[1] - z) < 19)) continue;
    const w = 9 + r() * 6, d = 9 + r() * 7, y = Math.min(yuk(x - w / 2, z), yuk(x + w / 2, z), yuk(x, z - d / 2), yuk(x, z + d / 2)) + .3; if (y < DENIZ + 2) continue; ev.push([x, z]);
    const g = Math.atan2(z, x) * 57.3, acik = g > -15 && g < 112, ust = 7 - R0 * .02, n = b === 2 ? 2 : acik ? Math.max(1, Math.min(2 + (r() * 3 | 0), Math.floor((ust - y) / 3))) : 2 + (r() * 4 | 0), H = n * 3, du = ['komsu', 'komsu_krem', 'komsu_beyaz', 'komsu', 'komsu_seftali', 'komsu_krem', 'komsu_gok'][i % 7], t = new Geo();
    const f = [[-w / 2, d / 2, w / 2, d / 2], [w / 2, d / 2, w / 2, -d / 2], [w / 2, -d / 2, -w / 2, -d / 2], [-w / 2, -d / 2, -w / 2, d / 2]]; for (const [p, q, u, v] of f) t.quad('cevre|' + du, V(p, -4, q), V(u, -4, v), V(u, H, v), V(p, H, q), 7);
    if (b === 2 || (n < 4 && r() > .5)) { const c = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).toNonIndexed(); c.rotateY(Math.PI / 4); c.scale(w + 1, 1.9, d + 1); c.translate(0, H + .95, 0); c.computeVertexNormals(); t.add('cevre|kiremit', c); } else t.flat('cevre|komsu_dam', [[R(-w / 2, -d / 2, w / 2, d / 2).concat([[-w / 2, -d / 2]])]], H, 1, 8);
    if (R0 < 620) for (let k = 0; k < n; k++) for (const q of [-.28, .28]) { camEkle(t, -w / 2 - .04, k * 3 + 1.55, q * d, -1, 0, 2); camEkle(t, q * w, k * 3 + 1.55, -d / 2 - .04, 0, -1, q > 0 && k ? 3 : 2); if (R0 < 420) { camEkle(t, w / 2 + .04, k * 3 + 1.55, q * d, 1, 0, 2); camEkle(t, q * w, k * 3 + 1.55, d / 2 + .04, 0, 1, 2); } }
    if (R0 < 420) { const ot = new Obj(t, 'cevre', 0, 0, 0, true), ak = ['komsu_gri', 'komsu_beyaz', 'komsu_koyu'][i % 3]; for (let k = 1; k < n; k++) ot.box(ak, w * .62, .22, 1.2, w * .1, k * 3 - .1, -d / 2 - .6, 0).box('komsu_beyaz', w * .62, .8, .05, w * .1, k * 3 + .1, -d / 2 - 1.17, 0); if (b !== 2 && !t.b.has('cevre|kiremit')) { ot.box('komsu_beyaz', w + .2, .5, .2, 0, H - .05, -d / 2, 0).box('komsu_beyaz', w + .2, .5, .2, 0, H - .05, d / 2, 0).box('komsu_beyaz', .2, .5, d, -w / 2, H - .05, 0, 0).box('komsu_beyaz', .2, .5, d, w / 2, H - .05, 0, 0); for (let q = 0; q < 2 + i % 2; q++) gunesEnerjisi(ot, -w / 2 + 2 + q * 2.6, H, d * .15, i * .2); } }
    aktar(t, new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY((-8 + (x > 60 ? 28 : 0)) * Math.PI / 180)));
  }
  for (const [x, z] of LAMBA_S) { const y = yuk(x, z); o.cyl('celik_koyu', .05, 5.4, x, y, z, .035, 10); o.box('celik_koyu', .08, .06, 1.3, x, y + 5.38, z - .6, .01).box('isik', .1, .02, .5, x, y + 5.35, z - 1, .004); }
  // bitki örtüsü: [tür, x, y, z, ölçek, dönüş]
  const ek = (t, x, z, k) => agaclar.push([t, +x.toFixed(2), +yuk(x, z).toFixed(2), +z.toFixed(2), +k.toFixed(2), +(r() * 6.28).toFixed(2)]);
  ek('selvi', 12.6, -11.4, 1.15); ek('selvi', 12.4, 12.4, .8); ek('agac', 11.6, -7.6, .62); ek('agac', 11.9, 3.5, .55); ek('agac', 4.5, 12.6, .5); ek('agac', -5.5, 12.7, .5);
  for (let z = -12.8; z < 13.5; z += 1.15) ek('cali', 13.6 + r() * .2, z, .8 + r() * .35); for (let x = -9; x < 9; x += 1.2) ek('cali', x, 13.6 + r() * .2, .75 + r() * .3);
  const bos = (x, z, m) => !yakin(x, z, m) && !ev.some(e => Math.abs(e[0] - x) < 10 && Math.abs(e[1] - z) < 10) && yuk(x, z) > DENIZ + 2.5;
  for (let i = 0; i < 1500 && agaclar.length < 460; i++) { const a = r() * 6.283, R0 = 36 + r() ** .8 * 560, x = Math.cos(a) * R0, z = Math.sin(a) * R0; if (kasaba(x, z) < 0 || yolda(x, z, 6, 20) || !bos(x, z, 3)) continue; const g = Math.atan2(z, x) * 57.3; ek(r() > .8 ? 'selvi' : 'agac', x, z, g > -15 && g < 112 ? Math.min(.8, .4 + r() * .4) : .5 + r() * .5); }
  // küçük orman: öbekler ve açıklıklar; gövdeler arası en az ~3 m
  const gz = (x, z) => { const f = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, i = Math.floor(x), j = Math.floor(z), u = ss(x - i, 0, 1), v = ss(z - j, 0, 1); return f(i, j) * (1 - u) * (1 - v) + f(i + 1, j) * u * (1 - v) + f(i, j + 1) * (1 - u) * v + f(i + 1, j + 1) * u * v; };
const iz = new Map(), hucre = (x, z) => Math.floor(x / 4) * 5000 + Math.floor(z / 4);
  for (let i = 0; i < 260000 && MAKI.length < 15000; i++) { const a = r() * 6.283, R0 = 25 + r() ** 1.3 * 900, x = Math.cos(a) * R0, z = Math.sin(a) * R0, o = gz(x / 34, z / 34) * .65 + gz(x / 11, z / 11) * .35; if (r() > ss(o, .2, .46) || kasaba(x, z) >= 0 || yolda(x, z, 7.5, 23) || !bos(x, z, 4)) continue; const ara = 2.7 + R0 / 260; let sik = false; for (let u = -1; u < 2 && !sik; u++) for (let v = -1; v < 2 && !sik; v++) for (const q of iz.get(hucre(x + u * 4, z + v * 4)) ?? []) if (Math.hypot(q[0] - x, q[1] - z) < Math.min(4, ara)) { sik = true; break; } if (sik) continue;
    const h = hucre(x, z); iz.has(h) ? iz.get(h).push([x, z]) : iz.set(h, [[x, z]]); const y = yuk(x, z), bk = .5 + r() ** 1.5 * .5 + (o - .4) * .35 + R0 / 2600, tur = r() < .34 ? 3 : r() < .4 ? 0 : r() < .55 ? 1 : 2; MAKI.push([x, y, z, bk, tur * 2 + (r() < .5 ? 1 : 0), (yuk(x - 1.5, z) - yuk(x + 1.5, z)) / 3, (yuk(x, z - 1.5) - yuk(x, z + 1.5)) / 3]); }
  MAKI.sort((a, b) => Math.hypot(a[0], a[2]) - Math.hypot(b[0], b[2])); // yakından uzağa: arkadaki pikseller boyanmaz
  return G;
}
