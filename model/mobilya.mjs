// Sabit donanım (mutfak, banyo, vestiyer) ve serbest mobilya. Yerleşim planda çizili konumlardan; tasarımın kendisi temsilidir.
import * as THREE from 'three';
import { mergeVertices, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { S, OX, OZ, ODALAR, BALKONLAR } from './plan.mjs';
const M = THREE.Matrix4;
export class Obj { // yerel eksen: ön = +z
  constructor(G, layer, px, pz, rot = 0, metre = false) { this.G = G; this.l = layer; this.m = new M().makeTranslation(metre ? px : (px - OX) / S, 0, metre ? pz : (pz - OZ) / S).multiply(new M().makeRotationY(rot * Math.PI / 180)); }
  static iz = null; // test: konan her parçayı bildirir
  put(mat, g, x, y, z, rx = 0, ry = 0, rz = 0) { const m = this.m.clone().multiply(new M().makeTranslation(x, y, z)).multiply(new M().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))); Obj.iz?.(this, mat, g, m); this.G.add(this.l + '|' + mat, g, m); return this; }
  // y: alt kot
  box(mat, w, h, d, x = 0, y = 0, z = 0, r = .012, ry = 0, rx = 0, rz = 0) {
    const seg = r > .03 ? 3 : 1; r = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
    const g = r > .003 ? new RoundedBoxGeometry(w, h, d, seg, r) : new THREE.BoxGeometry(w, h, d, ...[w, h, d].map(v => Math.ceil(v / (this.l === 'cevre' ? 5 : .45))));
    return this.put(mat, g, x, y + h / 2, z, rx, ry, rz);
  }
  cyl(mat, r, h, x = 0, y = 0, z = 0, r2 = r, seg = 16, rx = 0, rz = 0) { return this.put(mat, new THREE.CylinderGeometry(r2, r, h, seg, 1), x, rx || rz ? y : y + h / 2, z, rx, 0, rz); }
  lathe(mat, pts, x, y, z, seg = 20) { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg); return this.put(mat, g, x, y, z); }
}
// döşeme gövdesi: yumuşak köşe + yastık gibi şişkin yüzler. bm: yüzlerin kabarma payı [x, y, z]
function yumusak(w, h, d, r, bm = [0, .02, 0], n = [9, 4, 9]) {
  const g0 = new THREE.BoxGeometry(2, 2, 2, ...n); g0.deleteAttribute('uv'); g0.deleteAttribute('normal'); const g = mergeVertices(g0, 1e-4), p = g.attributes.position, H = [w / 2, h / 2, d / 2], v = [0, 0, 0]; r = Math.min(r, ...H.map(q => q * .98));
  for (let i = 0; i < p.count; i++) { const s = [p.getX(i), p.getY(i), p.getZ(i)].map(t => Math.sign(t) * (1 - (1 - Math.abs(t)) ** 1.7)), q = s.map((t, k) => Math.max(-H[k] + r, Math.min(H[k] - r, t * H[k]))), e = s.map((t, k) => t * H[k] - q[k]), L = Math.hypot(...e) || 1;
    for (let k = 0; k < 3; k++) { v[k] = q[k] + e[k] / L * r; const a = s[(k + 1) % 3], b = s[(k + 2) % 3]; v[k] += s[k] * bm[k] * (1 - a * a) * (1 - b * b) * Math.abs(s[k]); } p.setXYZ(i, ...v); }
  g.computeVertexNormals(); return g;
}
// kenar biyesi: yuvarlak köşeli dikdörtgen boyunca ince fitil (yatay düzlemde)
function biye(w, d, r, kal = .0045) { const l = []; for (const [x, z, a] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 3; i++) { const t = (a + i / 3) * Math.PI / 2; l.push(new THREE.Vector3(x * (w / 2 - r) + Math.cos(t) * r, 0, z * (d / 2 - r) + Math.sin(t) * r)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l, true, 'centripetal'), 40, kal, 4, true); }
// kırlent: köşeleri sivri, ortası dolgun
function kirlent(w, h, t, n = 9) { const g0 = new THREE.BoxGeometry(2, 2, 2, n, n, 1); g0.deleteAttribute('uv'); g0.deleteAttribute('normal'); const g = mergeVertices(g0, 1e-4), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = Math.sign(p.getZ(i)), k = ((1 - x * x) * (1 - y * y)) ** .42, kr = Math.sin(x * 7 + y * 3) * Math.sin(y * 6 - x * 2) * .035 * k; p.setXYZ(i, x * w / 2 * (1 - .085 * (1 - y * y)), y * h / 2 * (1 - .085 * (1 - x * x)), z * t / 2 * (k + kr + .03)); } g.computeVertexNormals(); return g; }
// örtü: yatağın üstünden iki yana ve ayak ucuna dökülen kıvrımlı kumaş. y: üst kot, sar: sarkma
function ortu(w, z0, z1, y, sar, kiv, uc = true, nx = 40, nz = 26) { const g = new THREE.PlaneGeometry(2, 2, nx, nz), p = g.attributes.position, kr = .055, X = w / 2 + sar, L = z1 - z0 + (uc ? sar : 0);
  const kat = (t, h) => { const a = t - h; if (a <= 0) return [t, 0]; const yay = kr * Math.PI / 2; if (a < yay) return [h + Math.sin(a / kr) * kr, kr * (1 - Math.cos(a / kr))]; return [h + kr, kr + a - yay]; };
  for (let i = 0; i < p.count; i++) { const s = p.getX(i), t = (1 - p.getY(i)) / 2, [x, dx] = kat(Math.abs(s) * X, w / 2 - kr), [z, dz] = kat(t * L, uc ? z1 - z0 - kr : 9), sg = Math.sign(s), dus = Math.max(dx, dz), ya = Math.min(1, dx / .12), yb = Math.min(1, dz / .12), f = Math.sin((z0 + z) * 17 + 1.3 * Math.sin((z0 + z) * 5)) * .011 * ya, f2 = Math.sin(x * sg * 16 + 1.1 * Math.sin(x * 4 * sg)) * .013 * yb, ust = (1 - ya) * (1 - yb) * kiv * (Math.sin(x * sg * 9 + (z0 + z) * 5.2) * Math.sin((z0 + z) * 7.3 - x * sg * 3) + .5 * Math.sin(x * sg * 21 - (z0 + z) * 13) * Math.sin((z0 + z) * 11 + 2)); p.setXYZ(i, sg * (x + f), y - dus + ust, z0 + z + f2); }
  g.deleteAttribute('uv'); g.computeVertexNormals(); return g; }
const px = v => v / S;

function dolapYuz(o, mat, w, h, d, y, n, kulp = 'metal', z = 0) { // n kapaklı gövde
  o.box(mat, w, h, d - .02, 0, y, z - .01, .004);
  const e = w / n; for (let i = 0; i < n; i++) { const x = -w / 2 + e * (i + .5); o.box(mat, e - .006, h - .006, .02, x, y + .003, z + d / 2 - .008, .004); if (kulp) o.box(kulp, .012, Math.min(.22, h * .5), .018, x + (i % 2 ? -1 : 1) * (e / 2 - .045), h > 1.2 ? y + h * .42 : y > 1 ? y + .03 : y + h - .28, z + d / 2 + .008, .005); }
}
const musluk = (o, x, y, z, s = 1) => o.cyl('metal', .012, .26 * s, x, y, z).cyl('metal', .01, .16 * s, x, y + .25 * s, z + .075 * s, .01, 10, Math.PI / 2).cyl('metal', .011, .04, x, y + .215 * s, z + .15 * s);

function tezgah(o, L, lavabo, ocak, bm, pano = .56) { // duvar boyunca L m; x merkezde
  o.box('siyah', L, .1, .52, 0, 0, -.03, .002);
  const n = Math.round(L / .6), save = o.m.clone(); dolapYuz(o, 'dolap', L, .76, .58, .1, n);
  o.box('mermer', L + .01, .035, .62, 0, .86, .01, .006); o.box('mermer', L, pano, .015, 0, .895, -.292, .002); o.m = save;
  if (lavabo !== null) { o.box('metal', .78, .006, .44, lavabo, .895, 0, .002); o.box('celik_koyu', .36, .008, .36, lavabo - .17, .897, 0, .003); musluk(o, lavabo - .17, .9, -.23, 1.2); }
  if (ocak !== null) { o.box('cam_siyah', .58, .012, .5, ocak, .895, 0, .004); for (const [a, b, r] of [[-.15, -.11, .09], [.15, -.11, .07], [-.15, .12, .07], [.15, .12, .09]]) o.cyl('celik_koyu', r, .003, ocak + a, .907, b, r, 20); o.box('cam_siyah', .58, .56, .02, ocak, .2, .29, .004); o.box('metal', .46, .018, .03, ocak, .68, .315, .008); }
  if (bm !== null) { o.box('metal', .59, .74, .02, bm, .11, .287, .004); o.box('celik_koyu', .5, .02, .03, bm, .78, .3, .005); }
}
function ust(o, L, y = 1.46, h = .72) { const n = Math.max(1, Math.round(L / .55)); dolapYuz(o, 'ahsap', L, h, .34, y, n, null, -.13); o.box('isik', L - .1, .008, .02, 0, y - .008, -.05, .002); }
function buzdolabi(o, w = .6) { o.box('metal', w - .02, 1.98, .6, 0, .02, 0, .012); o.box('celik_koyu', w - .02, .006, .605, 0, .72, .001, .001); o.box('celik_koyu', .02, .6, .03, -w / 2 + .06, .85, .315, .008); o.box('celik_koyu', .02, .35, .03, -w / 2 + .06, .32, .315, .008); o.box('dolap', w, .32, .6, 0, 2.02, 0, .004); }
// Modern duşakabin (temsilî tasarım): köşede taş tekne, siyah profilli berrak cam, sürgülü kapı, tepe duşu. Köşe (-x,-z) duvarda; ön +z, açık yan +x.
function dusakabin(o, w, d, H = 2.02) {
  const P = 'dograma', c = .03, cam = (x, y, z, W, h, ry) => { const g = new THREE.BoxGeometry(W, h, .008), l = o.l; o.l = 'cam'; o.put('cam', g, x, y + h / 2, z, 0, ry, 0); o.l = l; };
  o.box('banyo_ic', w, .045, d, 0, 0, 0, .008).box('beyaz', w - .1, .006, d - .1, 0, .043, 0, .002).box('metal', .5, .004, .05, 0, .049, -d / 2 + .12, .002);
  // çerçeve
  for (const [x, z] of [[w / 2 - c / 2, d / 2 - c / 2], [-w / 2 + c / 2, d / 2 - c / 2], [w / 2 - c / 2, -d / 2 + c / 2]]) o.box(P, c, H, c, x, .045, z, .003);
  for (const y of [.045, .045 + H - c]) o.box(P, w, c, c, 0, y, d / 2 - c / 2, .003).box(P, c, c, d, w / 2 - c / 2, y, 0, .003);
  cam(w / 2 - c / 2, .075, 0, d - .06, H - .06, Math.PI / 2); cam(-w / 4 + .02, .075, d / 2 - c / 2, w / 2, H - .06, 0); cam(w / 4 - .05, .075, d / 2 - c / 2 - .022, w / 2, H - .06, 0);
  o.box(P, .022, H - .06, .014, .03, .075, d / 2 - c / 2 - .022, .002).box(P, .02, .34, .03, .075, .95, d / 2 + .012, .006); // sürgü kenarı ve tutamak
  // arka duvar: gömme mermer pano, raf nişi, batarya, tepe duşu, el duşu
  o.box('mermer', w - .02, 2.25, .012, 0, .05, -d / 2 + .006, .001).box('celik_koyu', .32, .34, .008, w / 2 - .26, 1.12, -d / 2 + .013, .002).box('mermer', .3, .015, .09, w / 2 - .26, 1.12, -d / 2 + .05, .002);
  o.lathe('seramik_vazo', [[0, 0], [.028, 0], [.028, .13], [.012, .145], [.012, .165], [0, .165]], w / 2 - .33, 1.135, -d / 2 + .05, 14).lathe('battaniye', [[0, 0], [.026, 0], [.026, .1], [.012, .11], [0, .11]], w / 2 - .22, 1.135, -d / 2 + .05, 14);
  const X = -w / 2 + .26; o.box(P, .035, 1.18, .035, X, 1.0, -d / 2 + .035, .008).box(P, .026, .026, .36, X, 2.15, -d / 2 + .2, .005).box(P, .27, .012, .27, X, 2.125, -d / 2 + .37, .005).box(P, .2, .045, .05, X, 1.0, -d / 2 + .05, .01).cyl(P, .02, .05, X + .075, 1.02, -d / 2 + .095, .02, 14, Math.PI / 2).cyl(P, .012, .2, X + .12, 1.42, -d / 2 + .09, .014, 10, -.35);
}
// Portmanto: paftada asansör perdesine dayalı 100×20'lik alan
function portmanto(o, w = .98) { o.box('ahsap_panel', w, 1.95, .02, 0, .08, -.085, .003).box('ahsap', w, .035, .19, 0, 1.72, .0, .005).box('ahsap', w, .05, .19, 0, .42, .0, .006); for (const x of [-1, 1]) o.box('celik_koyu', .025, .42, .17, x * (w / 2 - .05), 0, 0, .004); for (let i = 0; i < 5; i++) o.cyl('celik_koyu', .012, .06, -w / 2 + w * (i + .5) / 5, 1.55, -.045, .016, 12, Math.PI / 2); o.box('kumas_koyu', .3, .78, .07, -w * .2, .76, -.01, .03).box('battaniye', .27, .7, .06, w * .02, .84, -.015, .028); o.box('kitap', .24, .1, .12, w * .28, 1.755, 0, .01); }
// Çalışma masası
function masa(o, w = 1.2) { o.box('ahsap', w, .03, .55, 0, .72, 0, .006); for (const x of [-1, 1]) o.box('celik_koyu', .03, .72, .5, x * (w / 2 - .04), 0, 0, .004); o.box('metal', .34, .012, .24, -.05, .75, .06, .004).box('ekran', .34, .22, .01, -.05, .765, -.08, .003, 0, -.22); o.cyl('celik_koyu', .07, .015, w / 2 - .18, .75, -.12, .07, 20).cyl('celik_koyu', .008, .36, w / 2 - .18, .76, -.12).cyl('abajur', .09, .12, w / 2 - .18, 1.1, -.12, .06, 20); kitaplar(o, -w / 2 + .08, .75, -.06, 6); }
function klozet(o) { // gömme görünümlü gövde, yuvarlak önlü kapak
  const D = (w, d, h, k) => { const s = new THREE.Shape(), a = w / 2 - k, b = d - k * 2 - a * 1.15; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, b); s.absellipse(0, b, a, a * 1.15, 0, Math.PI, false); s.lineTo(-a, 0); const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, h - k * 2), bevelEnabled: true, bevelThickness: k, bevelSize: k, bevelSegments: 3, curveSegments: 14 }); g.rotateX(-Math.PI / 2); g.scale(1, 1, -1); const ix = g.index; if (!ix) { const q = g.attributes.position.array; for (let i = 0; i < q.length; i += 9) for (let j = 0; j < 3; j++) [q[i + 3 + j], q[i + 6 + j]] = [q[i + 6 + j], q[i + 3 + j]]; } g.deleteAttribute('uv'); g.deleteAttribute('normal'); g.translate(0, k, k); return yuzle(g); };
  o.put('beyaz', D(.3, .5, .35, .03), 0, .02, -.31).put('beyaz', D(.37, .55, .05, .012), 0, .365, -.31).put('beyaz', D(.365, .43, .022, .009), 0, .417, -.18); o.put('beyaz', yumusak(.38, .38, .165, .03, [0, 0, .004], [6, 6, 3]), 0, .61, -.232); o.box('beyaz', .39, .025, .175, 0, .795, -.23, .01).cyl('metal', .028, .006, 0, .819, -.23, .028, 20); }
// keskin kenarı ayıran düzgün normaller
function yuzle(g) { const q = toCreasedNormals(g.index ? g.toNonIndexed() : g, .9), n = q.attributes.position.count; if (!q.index) q.setIndex(Array.from({ length: n }, (_, i) => i)); return mergeVertices(q, 1e-4); }
function lavabo(o, w) { dolapYuz(o, 'ahsap', w, .5, .44, .3, 2, null); o.box('beyaz', w + .02, .06, .48, 0, .8, 0, .015); o.lathe('beyaz', [[.0, .01], [.13, .015], [.185, .06], [.19, .13], [.175, .13], [.165, .06], [.12, .03], [0, .025]], 0, .85, .02, 28); musluk(o, 0, .86, -.17, 1); o.box('ayna', w - .05, .8, .02, 0, 1.12, -.22, .004); o.box('isik', w - .15, .02, .03, 0, 1.95, -.215, .004); }
function yatak(o, w, L, tek) { // başlık -z
  o.box('ahsap', w + .06, .2, L - .06, 0, .1, 0, .02); for (const a of [-1, 1]) for (const b of [-1, 1]) o.box('celik_koyu', .05, .1, .05, a * (w / 2 - .08), 0, b * (L / 2 - .14), .004);
  const bw = w + (tek ? .04 : .3), n = tek ? 3 : 5; o.box('kumas_koyu', bw, .98, .05, 0, .06, -L / 2 + .02, .02); for (let i = 0; i < n; i++) o.put('kumas_koyu', yumusak(bw / n - .004, .74, .06, .028, [0, 0, .016], [6, 8, 2]), -bw / 2 + bw / n * (i + .5), .7, -L / 2 + .065); // dilimli kapitone başlık
  o.put('keten', yumusak(w, .24, L - .1, .06, [0, .008, 0], [8, 3, 10]), 0, .42, .03);
  o.put('nevresim', ortu(w + .02, -L * .13, L / 2 - .01, .575, .2, .0065), 0, 0, 0); o.put('keten', ortu(w + .035, -L * .185, -L * .02, .592, .17, .004, false, 40, 7), 0, 0, 0);
  o.put('battaniye', ortu(w + .055, L * .2, L * .42, .594, .235, .0065, false, 40, 12), 0, 0, 0);
  for (const s of tek ? [0] : [-1, 1]) { o.put('keten', kirlent(.66, .44, .19, 10), s * w * .25, .625, -L / 2 + .34, -Math.PI / 2 + .5); if (!tek) o.put('yastik', kirlent(.44, .44, .16), s * w * .22, .70, -L / 2 + .52, -.55, s * -.12); }
}
export function kitaplar(o, x, y, z, n) { let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647, R = ['kitap', 'yastik', 'keten', 'battaniye', 'celik_koyu', 'ahsap']; for (let i = 0; i < n; i++) { const w = .018 + r() * .02, h = .17 + r() * .07; o.box(R[i % 6], w, h, .13 + r() * .03, x + w / 2, y, z, .002, 0, 0, i === n - 1 ? .16 : 0); x += w + .002; } }
export function dal(o, x, y, z, L, n) { for (let i = 0; i < n; i++) { const a = i * 2.4, e = .12 + (i % 3) * .11, g = new THREE.CylinderGeometry(.0015, .002, L, 4); g.translate(0, L / 2, 0); o.put('ahsap', g, x, y, z, e, a, 0); for (const t of [.55, .75, .95]) { const p = new THREE.PlaneGeometry(.035, .075, 1, 2); p.translate(0, .03, 0); const v = new THREE.Vector3(0, L * t, 0).applyEuler(new THREE.Euler(e, a, 0)); o.put('yaprak', p, x + v.x, y + v.y, z + v.z, e + .5, a + t * 9, .3); } } }
export const tabak = (o, x, y, z) => o.lathe('beyaz', [[.002, .007], [.072, .007], [.124, .021], [.128, .017], [.08, .001]], x, y, z, 28), bardak = (o, x, y, z) => o.lathe('seramik_vazo', [[0, 0], [.028, 0], [.033, .1], [.031, .1], [.026, .006], [0, .006]], x, y, z, 14);
function komodin(o, w = .5) { o.box('ahsap', w, .34, .4, 0, .14, 0, .012).box('ahsap', w - .02, .15, .02, 0, .31, .2, .004).box('ahsap', w - .02, .15, .02, 0, .15, .2, .004); o.cyl('celik_koyu', .06, .02, 0, .48, 0).cyl('celik_koyu', .012, .2, 0, .5, 0).cyl('abajur', .13, .18, 0, .68, 0, .1, 20); if (w > .4) o.box('kitap', .13, .025, .19, -.15, .48, .06, .003, .25).box('yastik', .12, .02, .17, -.15, .505, .06, .003, .1); }
function koltuk(o, w, n) { // ön +z, derinlik .86
  o.put('kumas', yumusak(w - .3, .18, .8, .03, [0, 0, .004], [6, 2, 4]), 0, .21, 0); o.put('kumas', yumusak(w - .02, .6, .2, .075, [0, .004, .012], [10, 6, 4]), 0, .5, -.32);
  for (const s of [-1, 1]) { o.put('kumas', yumusak(.18, .5, .84, .07, [.008, .01, .006], [5, 6, 9]), s * (w / 2 - .09), .37, 0); }
  const e = (w - .37) / n; for (let i = 0; i < n; i++) { const x = -w / 2 + .185 + e * (i + .5); o.put('kumas', yumusak(e - .008, .17, .64, .05, [0, .024, .012]), x, .385, .085); o.put('kumas', biye(e - .016, .632, .05), x, .444, .085); o.put('kumas', yumusak(e - .016, .42, .18, .07, [0, .012, .034], [9, 8, 4]), x, .655, -.185, -.17); }
  if (n > 1) { o.put('yastik', kirlent(.45, .45, .17), -w / 2 + .43, .665, .02, -.32, .22); o.put('battaniye', kirlent(.43, .43, .16), w / 2 - .43, .66, .02, -.32, -.24); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) o.cyl('ahsap', .013, .13, a * (w / 2 - .12), 0, b * .33, .02, 10);
}
function sandalye(o) { o.put('kumas_koyu', yumusak(.46, .075, .45, .034, [0, .012, .01], [8, 2, 8]), 0, .465, 0);
  const g = yumusak(.45, .38, .055, .025, [0, 0, .008], [10, 7, 2]), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, p.getZ(i) + x * x * 1.15 - .02); } g.computeVertexNormals(); o.put('kumas_koyu', g, 0, .755, -.225, -.13);
  for (const a of [-1, 1]) o.cyl('celik_koyu', .01, .2, a * .15, .43, -.225, .01, 8, -.1); for (const a of [-1, 1]) for (const b of [-1, 1]) o.cyl('celik_koyu', .009, .44, a * .195, .0, b * .185, .014, 8); }
function yemekMasasi(G, l, x, z, w, d, uc = true) {
  const o = new Obj(G, l, x, z); o.box('ahsap', w, .04, d, 0, .71, 0, .012); for (const a of [-1, 1]) o.box('celik_koyu', .05, .71, d - .3, a * (w / 2 - .2), 0, 0, .006);
  o.lathe('seramik_vazo', [[0, 0], [.06, .005], [.09, .06], [.08, .14], [.035, .19], [.04, .22], [.03, .22], [.025, .19]], 0, .75, 0, 18);
  for (const [a, b] of [[-w / 4, -d / 2 + .17], [w / 4, -d / 2 + .17], [-w / 4, d / 2 - .17], [w / 4, d / 2 - .17]]) { o.box('kumas_koyu', .4, .003, .28, a, .75, b, 0); tabak(o, a, .753, b); bardak(o, a + .16, .753, b - Math.sign(b) * .1); for (const s of [-.155, .15]) o.box('metal', .012, .003, .19, a + s * .95, .754, b, 0); }
  const k = .5 * w / 2; for (const a of [-k, k]) { new Obj(G, l, x + a * S, z - (d / 2 + .12) * S, 0).l && sandalye(new Obj(G, l, x + a * S, z - (d / 2 + .1) * S, 0)); sandalye(new Obj(G, l, x + a * S, z + (d / 2 + .1) * S, 180)); }
  if (uc) sandalye(new Obj(G, l, x - (w / 2 + .12) * S, z, 90)); if (uc) sandalye(new Obj(G, l, x + (w / 2 + .12) * S, z, -90));
  const p = new Obj(G, l, x, z); p.cyl('celik_koyu', .004, .75, 0, 1.9, 0, .004, 6); p.lathe('abajur', [[.045, .225], [.09, .2], [.16, .125], [.21, .05], [.235, 0], [.228, 0], [.2, .05], [.15, .12], [.08, .19], [.045, .21]], 0, 1.7, 0, 36); p.cyl('isik', .06, .02, 0, 1.74, 0);
}
function sehpa(o, w = .62) { o.box('mermer', w, .03, w, 0, .34, 0, .01); o.box('celik_koyu', w * .7, .34, .03, 0, 0, 0, .004).box('celik_koyu', .03, .34, w * .7, 0, 0, 0, .004); o.box('kitap', .24, .03, .17, -.1, .37, .08, .004, .2).box('yastik', .2, .025, .15, -.1, .4, .08, .004, .35); }
function tv(o, w) { o.box('ahsap', w, .3, .36, 0, .16, 0, .008); const n = 3; for (let i = 0; i < n; i++) o.box('ahsap', w / n - .008, .27, .015, -w / 2 + w / n * (i + .5), .175, .18, .003); o.box('ahsap_panel', w * .96, 1.5, .03, 0, .75, -.165, .003); o.box('ekran', 1.32, .76, .035, 0, 1.0, -.13, .006); o.box('isik', w * .9, .012, .012, 0, .74, -.14, .002); kitaplar(o, -w / 2 + .12, .46, -.02, 6); o.box('celik_koyu', .9, .06, .08, 0, .46, .03, .015); o.lathe('seramik_vazo', [[0, 0], [.05, .004], [.075, .05], [.06, .13], [.03, .17], [.034, .19], [.024, .19], [.02, .16]], w / 2 - .16, .46, .02, 18); dal(o, w / 2 - .16, .62, .02, .34, 9); }
function hali(G, l, x, z, w, d, rot = 0, mat = 'hali') { const o = new Obj(G, l, x, z, rot); o.box(mat, w, .018, d, 0, .001, 0, .008); for (const s of [-1, 1]) o.box('kumas_koyu', w - .22, .003, .018, 0, .0178, s * (d / 2 - .12), 0).box('kumas_koyu', .018, .003, d - .22, s * (w / 2 - .12), .0178, 0, 0); }
function perde(o, w, y1 = 2.6) { // duvara paralel, ön +z; iki yanda kumaş, ortada tül
  o.cyl('celik_koyu', .012, w + .3, 0, y1 - .01, .1, .012, 8, 0, Math.PI / 2);
  for (const s of [-1, 1]) { const n = 44, W = .36, pos = [], idx = []; for (let i = 0; i <= n; i++) { const x = s * (w / 2 + .1) - s * W * i / n, f = i / n * Math.PI * 9; for (const y of [.02, .7, 1.5, y1 - .02]) { const a = .036 - .016 * y / y1; pos.push(x, y, .1 + (Math.sin(f) + .16 * Math.sin(f * 2.7 + y)) * a); } if (i < n) for (let j = 0; j < 3; j++) { const a = i * 4 + j; idx.push(a, a + 4, a + 5, a, a + 5, a + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); o.put('perde', g, 0, 0, 0); }
}
// yaprak duvardan geçmez: dışarı taşan köşe en yakın duvar yüzüne yaslanır
export const YER = [...ODALAR, ...BALKONLAR].map(q => q.p.map(([x, z]) => [(x - OX) / S, (z - OZ) / S]));
function yasla(o, g, x, y, z) { const m = o.m.clone().multiply(new M().makeTranslation(x, y, z)), t = m.clone().invert(), c = new THREE.Vector3().setFromMatrixPosition(o.m), ic = (X, Z, p) => { let s = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > Z) !== (p[j][1] > Z) && X < (p[j][0] - p[i][0]) * (Z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) s = !s; return s; }, oda = YER.find(p => ic(c.x, c.z, p)), p = g.attributes.position, v = new THREE.Vector3(); if (!oda) return;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); if (ic(v.x, v.z, oda)) continue; let e = 9, n = null; oda.forEach((a, k) => { const b = oda[(k + 1) % oda.length], dx = b[0] - a[0], dz = b[1] - a[1], u = Math.max(0, Math.min(1, ((v.x - a[0]) * dx + (v.z - a[1]) * dz) / (dx * dx + dz * dz))), X = a[0] + dx * u, Z = a[1] + dz * u, d = Math.hypot(X - v.x, Z - v.z); if (d < e) { e = d; n = [X, Z]; } }); const L = Math.hypot(c.x - n[0], c.z - n[1]) || 1, pay = .004 + (i % 3) * .004; v.x = n[0] + (c.x - n[0]) / L * pay; v.z = n[1] + (c.z - n[1]) / L * pay; v.applyMatrix4(t); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); }
function bitki(o, h = 1.1) { o.lathe('seramik_vazo', [[0, 0], [.13, 0], [.17, .3], [.155, .3], [.14, .26], [0, .26]], 0, 0, 0, 20); o.cyl('ahsap', .012, h * .45, 0, .25, 0, .01, 6);
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const a = i * 2.4, t = .25 + r() * .75, L = .3 + r() * .22, g = new THREE.PlaneGeometry(.11, L, 2, 3), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const v = p.getY(k) / L + .5, w = Math.max(0, Math.sin(Math.min(1, v) * Math.PI)) ** .7; p.setXYZ(k, p.getX(k) * w, p.getY(k) + L / 2, -v * v * .16 + Math.abs(p.getX(k)) * .3); } g.computeVertexNormals(); const e = new THREE.Euler(.45 + r() * .7, a, 0, 'YXZ'); g.applyMatrix4(new M().makeRotationFromEuler(e)); yasla(o, g, Math.sin(a) * .03, .3 + t * h * .55, Math.cos(a) * .03); o.put('yaprak', g, Math.sin(a) * .03, .3 + t * h * .55, Math.cos(a) * .03); } }
// [malzeme, merkez x y z, sağ yön x z, en, boy]: resmin çerçeveye oturması için (src/malzeme.ts)
export const TABLOLAR = [];
function tablo(o, w, h, y, mat = 'tablo') { { const c = new THREE.Vector3(0, y + h / 2, 0).applyMatrix4(o.m), u = new THREE.Vector3(1, 0, 0).transformDirection(o.m), q = [mat, c.x, c.y, c.z, u.x, u.z, w - .04, h - .04].map(v => typeof v === 'number' ? +v.toFixed(3) : v); if (!TABLOLAR.some(t => '' + t === '' + q)) TABLOLAR.push(q); }  o.box('celik_koyu', w, h, .025, 0, y, 0, .003).box(mat, w - .04, h - .04, .006, 0, y + .02, .013, .001); }

export function sabit(G) {
  const O = (x, z, r) => new Obj(G, 'sabit', x, z, r);
  // 1 nolu daire mutfağı: güney duvarı (evye, ocak) + batı kolu + buzdolabı
  { const c = 905, o = O(c, 745, 180), X = v => (c - v) / S; tezgah(o, 3.4, X(872), X(1018), X(940)); o.box('mermer', .71, .56, .06, X(836), .895, -.272, .002); /* kolon yüzü */ ust(O(815, 745, 180), 1.6); ust(O(937, 745, 180), .78); O(1018, 745, 180).box('celik_koyu', .58, .05, .32, 0, 1.42, -.1, .006).box('celik_koyu', .26, .72, .24, 0, 1.47, -.16, .004); O(1064, 757, 0).box('boya', .2, 1.74, .34, 0, .9, 0, .003); }
  { const o = O(765, 657, 90), L = 1.14; o.box('dolap', L, .86, .58, 0, 0, 0, .004).box('mermer', L - .014, .035, .62, 0, .86, .01, .004).box('mermer', L, .56, .015, 0, .895, -.292, .002); dolapYuz(o, 'dolap', L, .76, .6, .1, 2); ust(O(765, 672, 90), .84); }
  buzdolabi(O(766, 568, 90), .66);
  // 2 nolu daire mutfağı: doğu duvarı (evye pencere önünde)
  { const c = 1190, o = O(485, c, -90), X = v => (v - c) / S; tezgah(o, 2.7, X(1200), X(1275), X(1130), .3); o.box('mermer', .61, .3, .11, X(1085), .895, -.245, .002); ust(O(485, 1105, -90), .92); O(485, 1275, -90).box('celik_koyu', .56, .05, .32, 0, 1.42, -.1, .006).box('celik_koyu', .26, .72, .24, 0, 1.47, -.16, .004); O(492, 1315, 0).box('boya', .4, 1.74, .2, 0, .9, 0, .003); }
  buzdolabi(O(472, 1020, -90), .68);
  // Vestiyerler ve portmantolar
  dolapYuz(O(572, 517, 180), 'dolap', .86, 2.3, .36, 0, 2); dolapYuz(O(466, 957, 180), 'dolap', .76, 2.3, .36, 0, 2); portmanto(O(676, 525, 180)); portmanto(O(578, 805, 0));
  // Banyolar
  dusakabin(O(65, 430, 0), .9, .9); klozet(O(162, 417, 0)); lavabo(O(258, 409, 0), .66);
  dusakabin(O(45, 870, 0), .9, .9); klozet(O(140, 943, 180)); lavabo(O(236, 951, 180), .66);
  // tavan armatürleri
  for (const [x, z] of [[285, 200], [567, 200], [400, 460], [540, 460], [170, 460], [165, 900], [400, 890], [730, 950], [430, 680]]) O(x, z).cyl('beyaz', .17, .05, 0, 2.6, 0, .17, 28).cyl('isik', .15, .01, 0, 2.592, 0, .15, 28);
}
export function mobilya(G) {
  const O = (x, z, r) => new Obj(G, 'mob', x, z, r), D = (x, z, r) => new Obj(G, 'bmob', x, z, r); // bmob: dışarıdan görünenler (perde, balkon), bütün katlarda çizilir
  // 1 nolu daire, yatak odası 1
  yatak(O(249, 150, 90), 1.58, 2.02); komodin(O(179, 44, 90), .44); komodin(O(179, 256, 90), .44); dolapYuz(O(228, 345, 180), 'dolap', 1.74, 2.4, .58, 0, 4); hali(G, 'mob', 290, 150, 1.9, 2.2); perde(D(285, 20), 1.45); tablo(O(429, 150, -90), 1.1, .7, 1.35);
  // yatak odası 2
  yatak(O(631, 232, 0), .9, 1.98, 1); komodin(O(655, 104, -90), .38); perde(D(578, 20), 1.45); masa(O(548, 63, 0), 1.1); sandalye(O(540, 107, 180)); dolapYuz(O(470, 205, 90), 'dolap', 1.3, 2.4, .58, 0, 3); hali(G, 'mob', 545, 232, 1.0, 1.7); tablo(O(679, 232, -90), .8, .6, 1.4, 'tablo2');
  // salon
  tv(O(724, 280, 90), 1.7); koltuk(O(1030, 322, -90), 2.15, 3); koltuk(O(838, 208, 12), .84, 1); sehpa(O(885, 322), .64); hali(G, 'mob', 890, 322, 2.2, 2.2); yemekMasasi(G, 'mob', 912, 565, 1.15, .72, false); bitki(O(733, 176), 1.3); perde(D(838, 150), 1.45); tablo(O(1074, 300, -90), 1.0, .7, 1.4);
  // 2 nolu daire, salon
  tv(O(122, 1003, 0), 1.7); koltuk(O(122, 1208, 180), 1.95, 3); sehpa(O(122, 1108), .6); hali(G, 'mob', 122, 1110, 2.2, 1.8); yemekMasasi(G, 'mob', 338, 1192, .95, .66, false); bitki(O(26, 1298), 1.2); perde(D(0, 1160, 90), 1.45); tablo(O(285, 986, 0), .5, .7, 1.4, 'tablo2');
  // 2 nolu daire, yatak odası
  yatak(O(748, 988, 180), 1.58, 2.0); komodin(O(640, 1057, 180), .44); komodin(O(856, 1057, 180), .44); hali(G, 'mob', 748, 950, 2.4, 1.6); perde(D(950, 885, -90), 1.6); tablo(O(748, 1089, 180), 1.1, .7, 1.45); dolapYuz(O(555, 1020, 90), 'dolap', 1.46, 2.4, .56, 0, 3); O(800, 796, 0).box('ahsap', 1.1, .05, .24, 0, .86, .12, .008).box('ayna', .7, 1.0, .02, 0, 1.05, .015, .004);
  // balkonlar
  for (const [x, z, y] of [[1190, 400, 1], [385, 1435, 0]]) { const o = D(x, z); o.cyl('celik_koyu', .3, .02, 0, .7, 0, .3, 28).cyl('celik_koyu', .02, .7, 0, 0, 0).cyl('celik_koyu', .18, .015, 0, 0, 0, .18, 20); sandalye(D(x - (y ? 0 : 56), z - (y ? 56 : 0), y ? 0 : 90)); sandalye(D(x + (y ? 0 : 56), z + (y ? 56 : 0), y ? 180 : -90)); }
  bitki(D(1118, 236), .8); bitki(D(26, 1474), .9); bitki(D(500, 1372), .7);
}
// serbest dolaşımda çarpışacak mobilya ayak izleri (cm): [x0,z0,x1,z1]
export const AYAK_SABIT = [[735, 714, 1075, 775], [735, 535, 800, 775], [455, 1055, 515, 1325], [438, 985, 515, 1055], [529, 499, 617, 535], [428, 939, 515, 975], [627, 515, 726, 535], [528, 795, 628, 815],
  [20, 385, 112, 477], [143, 385, 181, 442], [224, 385, 292, 433], [0, 825, 92, 917], [121, 918, 159, 975], [202, 927, 270, 975], [1095, 262, 1125, 344], [16, 1345, 100, 1375]];
export const AYAK_MOB = [[140, 70, 352, 230], [158, 20, 201, 72], [158, 232, 201, 282], [140, 314, 316, 375], [586, 132, 695, 332], [636, 84, 680, 124], [493, 30, 604, 91], [517, 84, 563, 130], [440, 139, 501, 271],
  [705, 194, 744, 366], [985, 214, 1075, 430], [795, 165, 882, 252], [853, 290, 917, 354], [854, 529, 970, 601], [716, 159, 750, 193],
  [36, 985, 208, 1022], [24, 1165, 220, 1252], [92, 1078, 152, 1138], [290, 1159, 386, 1225], [10, 1282, 43, 1315],
  [668, 885, 828, 1095], [614, 1037, 666, 1080], [827, 1037, 879, 1080], [525, 946, 586, 1095]];
export const AYAK_KOSE = [];
export { yumusak, tezgah, ust, buzdolabi, dusakabin, portmanto, masa, klozet, lavabo, yatak, komodin, koltuk, sandalye, yemekMasasi, sehpa, tv, hali, perde, bitki, tablo, dolapYuz };
