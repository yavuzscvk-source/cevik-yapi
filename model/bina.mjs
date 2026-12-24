// Çevre binaları: cephe modüllerinden (pencere, balkon, cumba, merdiven şeridi, dükkân) kurulan apartman ve evler. Biçimler temsilîdir; yerleri uydu görüntüsünden.
// Renk ve yüzey tipi köşede taşınır, böylece bütün binalar tek malzemeyle çizilir. Malzeme adı: komsu~<renk>~<tip>
// tip: 0 sıva, 1 boya/plastik, 2 kiremit, 3 koyu cam, 4 taş kaplama, 5 ahşap görünüm, 6 dam betonu, 7 çizgili tente, 8 metal
import * as THREE from 'three';
import { Obj } from './mobilya.mjs';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const K = (renk, tip = 0, x = '') => `komsu~${renk}~${tip}${x}`;
export const camEkle = (t, x, y, z, nx, nz, tip) => (t.cam ??= []).push([x, y, z, nx, nz, tip]);
const BYZ = 'f1efe9', GRI = '8f9396', KOYU = '43474b', MET = 'c9ccce', CAM = '16202a', KUTU = 'ecebe6';
export const TARZ = [
  { d: 'f0ede4', v: 'd9ad52', v2: 'f6f4ee', vt: 0, ray: 'metal', tas: 'a79c8c', ray_r: 'eceae4' },
  { d: 'ece9e1', v: '9a6a43', v2: '6d7174', vt: 5, ray: 'cam', tas: '8b8680', panjur: 1 },
  { d: 'e9e4d6', v: '7d8488', v2: 'f3f1ea', vt: 0, ray: 'dolu', tas: '9c8f7c', cumba: 1 },
  { d: 'e3d3b8', v: 'b9835a', v2: 'f4eee0', vt: 0, ray: 'metal', tas: '94785c', ray_r: '3c4043', cumba: 1 },
  { d: 'f2f1ed', v: '4a4f54', v2: '8f9599', vt: 1, ray: 'cam', tas: '6f7276', pergola: 1 },
  { d: 'dfe3e2', v: '7fa0ad', v2: 'f5f5f1', vt: 0, ray: 'metal', tas: '9aa0a0', ray_r: 'f1f1ee' },
  { d: 'e8c9a6', v: 'c4774f', v2: 'f6efe2', vt: 0, ray: 'dolu', tas: 'a08465', panjur: 1 },
  { d: 'f3efe2', v: 'a9ad9a', v2: '8a8f7e', vt: 4, ray: 'cam', tas: '9b9482', cumba: 1 },
];
const TENTE = ['b5502f', '2f6f63', '30527d', 'b8923e', '7d3340'], CAMASIR = ['e9e7e2', '8497ab', 'b08a80', 'cdc0a4', '93a08f', '5a5f64'], TABELA = ['b13a2c', '1f5b8f', '2f7a4e', '2b2e31', 'c98a1d'];

// Güneş enerjisi: iki cam panel, boru ayak, parlak depo
export function gunes(o, x, y, z, r = 0, ince = true) {
  const s = Math.sin(r), c = Math.cos(r), P = (a, b) => [x + c * a + s * b, z - s * a + c * b], ek = (m, a, h, b, w, H, d, rx = 0) => { const [X, Z] = P(a, b); o.box(K(...m), w, H, d, X, y + h, Z, 0, r, rx); };
  for (const a of ince ? [-.5, .5] : [0]) { ek(['26313c', 3], a, .6, .1, ince ? .94 : 1.94, .07, 1.7, .62); if (ince) ek([MET, 8], a, .575, .1, .99, .06, 1.76, .62); }
  const [X, Z] = P(0, -.78); o.put(K(MET, 8), new THREE.CylinderGeometry(.27, .27, 1.8, ince ? 12 : 7, 1), X, y + 1.45, Z, 0, r, Math.PI / 2);
  for (const a of [-.75, .75]) { ek([GRI, 1], a, 0, -.72, .05, 1.25, .05); if (ince) ek([GRI, 1], a, 0, .8, .04, .25, .04); }
}
// ince çubuk (3 yüzlü, kapaksız) ve klima pervanesi: kutunun yarısı kadar üçgen
const CUBUK = new THREE.CylinderGeometry(.5, .5, 1, 3, 1, true), PERVANE = new THREE.CircleGeometry(.18, 9);
const canak = (o, x, y, z, r) => { o.box(K(GRI, 1, '_y'), .04, 1.05, .04, x, y, z, 0); o.put(K(KUTU, 1, '_y'), new THREE.CylinderGeometry(.42, .08, .14, 12), x + Math.sin(r) * .1, y + 1.1, z + Math.cos(r) * .1, 1.05, r, 0); };

// Her binanın sıvası kendi yaşında: açık renkler farklı derecede solmuş, sararmış ya da grileşmiş (aynı ölçü → aynı ton)
const ESKI = [[.80, .77, .71], [.74, .74, .74], [.88, .85, .78], [.82, .72, .58], [.70, .75, .78], [.84, .79, .74], [.90, .89, .86], [.78, .68, .60]];
const eskit = (T, h, det) => { const e = Math.floor(Math.abs(Math.sin(h) * 43758.5) % 1 * ESKI.length), g = det === 2 ? .45 : 1, k = ESKI[e], c = x => [0, 2, 4].map((i, j) => Math.round(parseInt(x.slice(i, i + 2), 16) * (1 - g + g * k[j] * 1.06)).toString(16).padStart(2, '0')).join(''); return { ...T, d: c(T.d), v2: c(T.v2) }; };
/** Eğimde duran bina: zemin kat arazinin en yüksek köşesine oturur (hiçbir kat toprağa gömülmez), aşağıda kalan taraf taş etekle kapanır, kapı en yüksek cepheye alınır.
 * dus: kapı önünde inilecek yükseklik */
export function oturt({ x, z, w, d, a }, yon, araziY) {
  const c = Math.cos(a), s = Math.sin(a), h = (u, v) => araziY(x + u * w / 2 * c + v * d / 2 * s, z - u * w / 2 * s + v * d / 2 * c), l = [-1, -.5, 0, .5, 1].flatMap(u => [-1, -.5, 0, .5, 1].map(v => h(u, v))), alt = Math.min(...l), y = Math.max(...l) + .1;
  const giris = [[0, h(0, 1.25)], [1, h(1.25, 0)], [2, h(0, -1.25)], [3, h(-1.25, 0)]].filter(q => !yon.includes(q[0])).sort((p, q) => q[1] - p[1])[0] ?? [0, y];
  return { y, etek: Math.max(5, y - alt + 1), giris: giris[0], dus: Math.max(0, y - giris[1]) };
}
/** w: x genişliği, d: z derinliği, n: kat, det: 2 yakın · 1 orta · 0 uzak, yon: balkonlu cepheler (0 +z, 1 +x, 2 −z, 3 −x), giris: giriş cephesi */
export function bina(G, { w, d, n, st, det = 2, yon = [0], giris = 2, dukkan = false, cati = 'duz', cam = true, etek = 7, H0 = 3, dus = 0 }, r) {
  const T = eskit(typeof st === 'number' ? TARZ[st % TARZ.length] : st, w * 7.3 + d * 13.7 + n * 3.1, det), o = new Obj(G, 'cevre', 0, 0, 0, true), H = n * H0, kv = m => 'cevre|' + m, x0 = -w / 2, x1 = w / 2, z0 = -d / 2, z1 = d / 2, bol = det === 2 ? 1.2 : det ? 3.2 : 7;
  const F = [[x0, z1, x1, z1], [x1, z1, x1, z0], [x1, z0, x0, z0], [x0, z0, x0, z1]];
  F.forEach(([ax, az, cx, cz], fi) => {
    const L = Math.hypot(cx - ax, cz - az), ux = (cx - ax) / L, uz = (cz - az) / L, ox = -uz, oz = ux, nx = fi === 1 ? 1 : fi === 3 ? -1 : 0, nz = fi === 0 ? 1 : fi === 2 ? -1 : 0, rot = -Math.atan2(uz, ux), bal = yon.includes(fi) && n > 1, giriste = fi === giris;
    const P = (t, e) => [ax + ux * t + nx * e, az + uz * t + nz * e], kutu = (m, t, y, e, W, h, D, rx = 0) => { const [x, z] = P(t, e); o.box(m, W, h, D, x, y, z, 0, rot, rx); };
    const cubuk = (m, t, y, e, k, h) => { const [x, z] = P(t, e); o.put(m, CUBUK.clone().scale(k, h, k), x, y + h / 2, z, 0, rot, 0); };
    const pervane = (t, e, y) => { const [x, z] = P(t, e); o.put(K(KOYU, 1, '_y'), PERVANE.clone(), x, y, z, 0, Math.atan2(nx, nz), 0); };
    const duv = (y0, y1, m, c) => G.quad(kv(m), V(ax, y0, az), V(cx, y0, cz), V(cx, y1, cz), V(ax, y1, az), c);
    duv(-etek, .75, K(T.tas, 4), det === 2 ? 2 : 6); duv(.75, H, K(T.d), bol); if (det) kutu(K(BYZ, 1, '_x'), L / 2, .73, .03, L + .07, .06, .07);
    const m = Math.max(1, Math.round(L / (det ? 3.4 : 4.4))), mw = L / m, orta = m >> 1, tur = j => (bal ? (m < 3 ? (j === 0 ? 'K' : 'P') : j % 3 === 1 ? 'K' : T.cumba && det && j % 3 === 0 && (j < m - 1 || j % 3 === 0) ? 'C' : 'P') : giriste && j === orta ? 'S' : 'P');
    if (det) { for (let i = 1; i < n; i++) kutu(K(T.v2, 1, '_x'), L / 2, i * H0 - .13, .022, L + .05, .14, .05); if (!bal && !giriste && m > 2) kutu(K(T.v, T.vt), (orta + .5) * mw + mw * .5, .8, .03, Math.min(1.1, mw * .4), H - .85, .07); }
    if (det === 2) for (const t of [.22, L - .22]) { const [x, z] = P(t, .08); o.put(K(KUTU, 1, '_x'), new THREE.CylinderGeometry(.05, .05, H - .2, 6, 1), x, H / 2 + .1, z); }
    for (let j = 0; j < m; j++) {
      const t = (j + .5) * mw, q = tur(j), pen = (y, e, tip = 0, dt = 0) => { if (!cam) return; const [x, z] = P(t + dt, e + .035); camEkle(G, x, y + (tip % 2 ? 1.13 : 1.62), z, nx, nz, det === 2 ? tip : tip + 2); };
      if (q === 'S') { // merdiven camı ve giriş
        if (det && dus > .2) { const nb = Math.min(9, Math.ceil(dus / .17)), bh = dus / nb; for (let i = 0; i < nb; i++) { const en = 1.1 + (nb - 1 - i) * .3; kutu(K(T.tas, 4), t, -dus - .4, en / 2, 2.1, (i + 1) * bh + .4 - .02, en); } }
        if (det) { kutu(K(CAM, 3), t, 3.1, .05, 1.5, H - 3.6, .1); for (let i = 1; i < n * 2; i++) kutu(K(BYZ, 1, '_x'), t, 3 + i * 1.5 - 1.45, .09, 1.56, .07, .06); for (const s of [-.78, 0, .78]) kutu(K(BYZ, 1, '_x'), t + s, 3.1, .09, .07, H - 3.6, .07); }
        kutu(K(CAM, 3), t, .16, .05, 1.7, 2.3, .1); if (!det) continue; kutu(K(T.v, T.vt), t - 1.25, 0, .07, .7, 2.9, .14); kutu(K(T.v, T.vt), t + 1.25, 0, .07, .7, 2.9, .14); kutu(K(T.v2, 1), t, 2.72, .85, 3.6, .2, 1.7); kutu(K('b9b4aa', 4), t, -.35, .8, 3, .5, 1.6); kutu(K('b9b4aa', 4), t, -.6, 1.15, 3.4, .55, 1.6);
        if (det === 2) { for (const s of [-.86, 0, .86]) kutu(K(KOYU, 1), t + s, .16, .11, .06, 2.32, .06); kutu(K(MET, 8), t + .16, .9, .16, .04, .6, .05); for (const s of [-1.6, 1.6]) kutu(K(MET, 8), t + s, .15, 1.55, .07, 2.6, .07); kutu(K('fff2d8', 1), t, 2.69, .9, 1.2, .03, .2); }
        continue; }
      for (let i = 0; i < n; i++) {
        const y = i * H0;
        if (i === 0 && dukkan && fi === giris) { kutu(K(CAM, 3), t, .2, .06, mw - .5, 2.2, .1); kutu(K(TABELA[(j + n) % 5], 1), t, 2.42, .12, mw - .3, .48, .2); if (det) { for (const s of [-.5, 0, .5]) kutu(K(KOYU, 1), t + s * (mw - .55), .2, .13, .06, 2.2, .06); if (r() < .6) kutu(K(TENTE[r() * 5 | 0], 7), t, 2.0, .85, mw - .5, .05, 1.5, .28); } continue; }
        if (q === 'C' && i > 0) continue;
        if (q === 'K' && i > 0) {
          const bw = Math.min(mw * 1.5, mw + 1.6), D = 1.4; pen(y, 0, 1); if (bw > 4.4) pen(y, 0, 0, bw * .36);
          kutu(K(T.v2, 0), t, y - .17, D / 2, bw, .17, D); if (!det) { kutu(K(T.ray === 'dolu' ? T.d : MET, 1), t, y - .02, D - .04, bw, .9, .05); continue; }
          const ry = y, ren = T.ray_r ?? MET;
          if (T.ray === 'dolu') { kutu(K(T.v), t, ry, D - .06, bw, .82, .1); for (const s of [-1, 1]) kutu(K(T.v), t + s * (bw / 2 - .05), ry, D / 2, .1, .82, D); kutu(K(BYZ, 1, '_x'), t, ry + .82, D - .06, bw + .06, .05, .18); if (det === 2) kutu(K(MET, 8), t, ry + .98, D - .06, bw, .04, .04); }
          else if (T.ray === 'cam') { kutu(K('8fa9ae', 3), t, ry + .08, D - .05, bw - .06, .86, .02); for (const s of [-1, 1]) kutu(K('8fa9ae', 3), t + s * (bw / 2 - .03), ry + .08, D / 2, .02, .86, D - .1); kutu(K(MET, 8), t, ry + .96, D - .05, bw, .045, .05); if (det === 2) for (const s of [-.5, -.17, .17, .5]) kutu(K(MET, 8), t + s * (bw - .1), ry, D - .05, .04, .96, .05); }
          else { for (const [h, k] of det === 2 ? [[.1, .03], [.98, .05]] : [[.3, .07], [.6, .07], [.95, .07]]) kutu(K(ren, 1), t, ry + h, D - .05, bw, k, .05); const ad = det === 2 ? Math.round(bw / .3) : 3; for (let q2 = 0; q2 <= ad; q2++) cubuk(K(ren, 1, '_y'), t - bw / 2 + .03 + (bw - .06) * q2 / ad, ry, D - .05, det === 2 ? .032 : .06, 1); if (det === 2) for (const s of [-1, 1]) { kutu(K(ren, 1), t + s * (bw / 2 - .03), ry + .98, D / 2, .05, .05, D); for (let q2 = 1; q2 < 5; q2++) cubuk(K(ren, 1, '_y'), t + s * (bw / 2 - .03), ry, D * q2 / 5, .032, 1); } }
          if (r() < .55 || i === 1) for (const s of r() < .5 ? [-1, 1] : [r() < .5 ? -1 : 1]) kutu(K(T.d), t + s * (bw / 2 - .06), y, D / 2 - .05, .12, H0 - .17, D - .1); // yan perde duvar
          if (det === 2) { const a = r();
                        if (a < .16) { for (const e of [.45, .75]) kutu(K(MET, 1, '_y'), t, y + 1.5, e, bw - .06, .015, .015); for (let c = 0; c < 5; c++) if (r() < .8) { const rk = CAMASIR[r() * 6 | 0], en = .42 + r() * .16, boy = .62 + r() * .2; r(); kutu(K(rk, 1, '_y'), t - bw * .34 + c * bw * .17, y + 1.51 - boy, c % 2 ? .45 : .75, en, boy, .02); } }
            if (r() < .4) { kutu(K(KUTU, 1), t + bw * .32, y + 2.05, .15, .8, .5, .3); pervane(t + bw * .32 - .08, .305, y + 2.3); } }
          continue; }
        const genis = det === 2 && mw > 3.7 && !bal; pen(y, 0, 0, genis ? -.8 : 0); if (genis) pen(y, 0, 0, .8); if (!det) continue;
        if (T.panjur) kutu(K(T.v2, 1, '_x'), t, y + 2.34, .06, 1.56, .2, .13); else if (det === 2) kutu(K(T.v2, 1, '_x'), t, y + 2.36, .05, 1.7, .08, .12);
        if (det === 2 && r() < .3) { kutu(K(KUTU, 1), t + .1, y + .2, .15, .8, .54, .3); pervane(t, .37, y + .47); }
      }
      if (q === 'C') { const D = .85, bw = mw - .25; pen(0, 0, 0); kutu(K(T.v, T.vt), t, H0 - .2, D / 2, bw, H - H0 - .1, D); for (let i = 1; i < n; i++) { pen(i * H0, D, 0); if (i > 1) kutu(K(T.v2, 1, '_x'), t, i * H0 - .13, D + .01, bw + .05, .12, .05); if (T.panjur) kutu(K(T.v2, 1, '_x'), t, i * H0 + 2.34, D + .06, 1.56, .2, .13); } kutu(K(T.v2, 1), t, H - .3, D / 2 + .05, bw + .2, .12, D + .2); }
    }
  });
  if (cati === 'kiremit') {
    const e = .55, h = Math.min(w, d) * .24, a = w + e * 2, b = d + e * 2, s = Math.max(0, (a - b) / 2), k = Math.max(0, (b - a) / 2), q = [V(-a / 2, H + .12, -b / 2), V(a / 2, H + .12, -b / 2), V(a / 2, H + .12, b / 2), V(-a / 2, H + .12, b / 2)], t0 = V(-s, H + .12 + h, -k), t1 = V(s, H + .12 + h, k), kr = kv(K('a86650', 2)), g = G.bk(kr), yz = (...p) => { const nn = V().crossVectors(p[1].clone().sub(p[0]), p[2].clone().sub(p[0])).normalize(); if (nn.y < 0) nn.negate(); G.tri(g, p[0], p[1], p[2], nn); if (p[3]) G.tri(g, p[0], p[2], p[3], nn); };
    const A = a >= b ? [[q[3], q[2], t1, t0], [q[1], q[0], t0, t1], [q[2], q[1], t1], [q[0], q[3], t0]] : [[q[2], q[1], t0, t1], [q[0], q[3], t1, t0], [q[3], q[2], t1], [q[1], q[0], t0]]; A.forEach(p => yz(...p)); o.box(K(BYZ, 1), a, .14, b, 0, H - .02, 0, 0);
    if (det) { o.box(K('b06a4c', 4), .6, 1.3, .5, w * .22, H + h * .35, d * .12, 0).box(K(GRI, 1), .75, .1, .65, w * .22, H + h * .35 + 1.3, d * .12, 0); if (r() < .7) gunes(o, -w * .18, H + h * .55, d * .22, 0, det === 2); }
  } else {
    G.flat(kv(K('b5ada0', 6)), [[[[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]]]], H, 1, det === 2 ? 2.4 : 8);
    for (const [ax, az, cx, cz] of F) { const L = Math.hypot(cx - ax, cz - az), rt = -Math.atan2(cz - az, cx - ax); o.box(K(T.d, det ? 0 : 1), L + .2, det ? .78 : .55, .2, (ax + cx) / 2, H - .08, (az + cz) / 2, 0, rt); if (det) o.box(K(T.v, 1), L + .36, .08, .36, (ax + cx) / 2, H + .7, (az + cz) / 2, 0, rt); }
    if (!det) { o.box(K(T.d, 1), 3.8, 2.4, 3.2, 0, H, 0, 0); for (const i of [-1, 1]) if (r() < .75) o.box(K('26313c', 3), 1.9, .08, 1.7, i * w * .3, H + .8, d * .25, 0, 0, .6); return; } const mx = (r() - .5) * w * .3;
    if (w > 11) { o.box(K(T.d), 4.2, 2.6, 3.4, mx, H, 0, 0).box(K(T.v2, 1), 4.7, .16, 3.9, mx, H + 2.6, 0, 0).box(K(KOYU, 1), .9, 2.05, .06, mx, H, 1.73, 0); if (det === 2) { o.box(K(MET, 8), .05, 2.6, .05, mx + 1.4, H + 2.7, .6, 0); for (let i = 0; i < 4; i++) o.box(K(MET, 8), .9 - i * .15, .03, .03, mx + 1.4, H + 4.2 + i * .28, .6, 0); } }
    const sat = Math.max(2, Math.floor((w - 2.4) / 2.7)); for (const z of d > 13 ? [z1 - 2.4, z0 + 2.6] : [z1 - 2.2]) for (let i = 0; i < sat; i++) { const x = x0 + 1.9 + i * (w - 3.8) / Math.max(1, sat - 1); if (Math.abs(x - mx) < 3.2 && Math.abs(z) < 3) continue; if (r() < (det === 2 ? .8 : .55)) gunes(o, x, H, z, (r() - .5) * .16, det === 2); }
    if (det === 2) { for (let i = 0; i < 2; i++) canak(o, x0 + 1 + r() * (w - 2), H, z0 + .8 + r() * .5, r() * .6 - .3); for (const x of [x0 + 1.4, x1 - 1.6]) o.box(K('b8ada0', 4), .55, 1.35, .55, x, H, 0, 0).box(K(GRI, 1), .75, .08, .75, x, H + 1.35, 0, 0);
      for (let i = 0; i < 2; i++) o.put(K('3d5f8a', 1), new THREE.CylinderGeometry(.55, .55, 1.3, 14, 1), mx + 3.1 + i * 1.25, H + .75, -1.2); if (T.pergola) { const px = x1 - 3.2; for (const a of [-2.3, 2.3]) for (const b of [-1.6, 1.6]) o.box(K('7a5a3e', 5), .12, 2.4, .12, px + a * .9, H, b, 0); for (let i = 0; i < 9; i++) o.box(K('7a5a3e', 5), .07, .14, 3.8, px - 2.2 + i * .55, H + 2.4, 0, 0); o.box(K('d8d2c4', 1), 1.6, .06, .9, px, H + .72, 0, 0).box(K(KOYU, 1), .5, .72, .3, px, H, 0, 0); } }
  }
}

/** Sade cami: kare gövde, kasnaklı kubbe, son cemaat yeri, şerefeli tek minare */
export function cami(G, b = 16) {
  const o = new Obj(G, 'cevre', 0, 0, 0, true), t = K('e9e3d6', 4), k = K('7f8c93', 8), s = K('f1eee6', 1);
  o.box(t, b, 12, b, 0, -5, 0, 0).box(s, b + .5, .3, b + .5, 0, 7, 0, 0).put(t, new THREE.CylinderGeometry(b * .36, b * .38, 2.2, 16, 1, true), 0, 8.3, 0).put(k, new THREE.SphereGeometry(b * .37, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0, 9.3, 0);
  for (const i of [-1, 0, 1]) { o.put(k, new THREE.SphereGeometry(b * .15, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), i * b * .32, 4.8, b / 2 + 2.2); for (const q of [-.5, .5]) o.box(s, .4, 9.4, .4, i * b * .32 + q * b * .3, -5, b / 2 + 4.1, 0); } o.box(s, b, .5, 4.4, 0, 4.4, b / 2 + 2.2, 0);
  for (const r of [0, 1, 2, 3]) for (const i of [-1, 0, 1]) { const a = r * Math.PI / 2, x = i * b * .3; o.box(K(CAM, 3), 1.3, 2.6, .1, Math.cos(a) * x + Math.sin(a) * (b / 2 + .02), 2.2, -Math.sin(a) * x + Math.cos(a) * (b / 2 + .02), 0, a); }
  const mx = b / 2 + 1.4, mz = b / 2 - 1; o.box(t, 2.4, 14, 2.4, mx, -5, mz, 0).put(s, new THREE.CylinderGeometry(.75, .85, 15, 12, 1, true), mx, 16.5, mz).put(t, new THREE.CylinderGeometry(1.45, .8, 1, 12), mx, 19.5, mz).put(s, new THREE.CylinderGeometry(1.45, 1.45, .9, 12, 1, true), mx, 20.4, mz).put(s, new THREE.CylinderGeometry(.6, .6, 4.4, 12, 1, true), mx, 22.2, mz).put(k, new THREE.ConeGeometry(.85, 5, 12), mx, 26.8, mz);
}
