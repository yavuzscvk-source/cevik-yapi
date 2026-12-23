// Sabit donanım (mutfak, banyo, vestiyer) ve serbest mobilya. Yerleşim planda çizili konumlardan; tasarımın kendisi temsilidir.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { S, OX, OZ } from './plan.mjs';
const M = THREE.Matrix4;
export class Obj { // yerel eksen: ön = +z
  constructor(G, layer, px, pz, rot = 0, metre = false) { this.G = G; this.l = layer; this.m = new M().makeTranslation(metre ? px : (px - OX) / S, 0, metre ? pz : (pz - OZ) / S).multiply(new M().makeRotationY(rot * Math.PI / 180)); }
  put(mat, g, x, y, z, rx = 0, ry = 0, rz = 0) { this.G.add(this.l + '|' + mat, g, this.m.clone().multiply(new M().makeTranslation(x, y, z)).multiply(new M().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)))); return this; }
  // y: alt kot
  box(mat, w, h, d, x = 0, y = 0, z = 0, r = .012, ry = 0, rx = 0, rz = 0) {
    const seg = r > .03 ? 3 : 1; r = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
    const g = r > .003 ? new RoundedBoxGeometry(w, h, d, seg, r) : new THREE.BoxGeometry(w, h, d, ...[w, h, d].map(v => Math.ceil(v / (this.l === 'cevre' ? 5 : .45))));
    return this.put(mat, g, x, y + h / 2, z, rx, ry, rz);
  }
  cyl(mat, r, h, x = 0, y = 0, z = 0, r2 = r, seg = 16, rx = 0, rz = 0) { return this.put(mat, new THREE.CylinderGeometry(r2, r, h, seg, 1), x, rx || rz ? y : y + h / 2, z, rx, 0, rz); }
  lathe(mat, pts, x, y, z, seg = 20) { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg); return this.put(mat, g, x, y, z); }
}
const px = v => v / S;

function dolapYuz(o, mat, w, h, d, y, n, kulp = 'metal', z = 0) { // n kapaklı gövde
  o.box(mat, w, h, d - .02, 0, y, z - .01, .004);
  const e = w / n; for (let i = 0; i < n; i++) { const x = -w / 2 + e * (i + .5); o.box(mat, e - .006, h - .006, .02, x, y + .003, z + d / 2 - .008, .004); if (kulp) o.box(kulp, .012, Math.min(.22, h * .5), .018, x + (i % 2 ? -1 : 1) * (e / 2 - .045), h > 1.2 ? y + h * .42 : y > 1 ? y + .03 : y + h - .28, z + d / 2 + .008, .005); }
}
const musluk = (o, x, y, z, s = 1) => o.cyl('metal', .012, .26 * s, x, y, z).cyl('metal', .01, .16 * s, x, y + .25 * s, z + .075 * s, .01, 10, Math.PI / 2).cyl('metal', .011, .04, x, y + .215 * s, z + .15 * s);

function tezgah(o, L, lavabo, ocak, bm) { // duvar boyunca L m; x merkezde
  o.box('siyah', L, .1, .52, 0, 0, -.03, .002);
  const n = Math.round(L / .6), save = o.m.clone(); dolapYuz(o, 'dolap', L, .76, .58, .1, n);
  o.box('mermer', L + .01, .035, .62, 0, .86, .01, .006); o.box('mermer', L, .56, .015, 0, .895, -.292, .002); o.m = save;
  if (lavabo !== null) { o.box('metal', .78, .006, .44, lavabo, .895, 0, .002); o.box('celik_koyu', .36, .008, .36, lavabo - .17, .897, 0, .003); musluk(o, lavabo - .17, .9, -.23, 1.2); }
  if (ocak !== null) { o.box('cam_siyah', .58, .012, .5, ocak, .895, 0, .004); for (const [a, b, r] of [[-.15, -.11, .09], [.15, -.11, .07], [-.15, .12, .07], [.15, .12, .09]]) o.cyl('celik_koyu', r, .003, ocak + a, .907, b, r, 20); o.box('cam_siyah', .58, .56, .02, ocak, .2, .29, .004); o.box('metal', .46, .018, .03, ocak, .68, .315, .008); }
  if (bm !== null) { o.box('metal', .59, .74, .02, bm, .11, .287, .004); o.box('celik_koyu', .5, .02, .03, bm, .78, .3, .005); }
}
function ust(o, L, y = 1.46, h = .72) { const n = Math.max(1, Math.round(L / .55)); dolapYuz(o, 'ahsap', L, h, .34, y, n, null, -.13); o.box('isik', L - .1, .008, .02, 0, y - .008, -.05, .002); }
function buzdolabi(o, w = .6) { o.box('metal', w - .02, 1.98, .6, 0, .02, 0, .012); o.box('celik_koyu', w - .02, .006, .605, 0, .72, .001, .001); o.box('celik_koyu', .02, .6, .03, -w / 2 + .06, .85, .315, .008); o.box('celik_koyu', .02, .35, .03, -w / 2 + .06, .32, .315, .008); o.box('dolap', w, .32, .6, 0, 2.02, 0, .004); }
function kuvet(o, w, L) { o.box('beyaz', w, .5, L, 0, 0, 0, .02); o.box('banyo_ic', w - .14, .012, L - .16, 0, .497, 0, .005); o.box('beyaz', w, .06, .07, 0, .5, -L / 2 + .035, .015).box('beyaz', w, .06, .07, 0, .5, L / 2 - .035, .015).box('beyaz', .07, .06, L, -w / 2 + .035, .5, 0, .015).box('beyaz', .07, .06, L, w / 2 - .035, .5, 0, .015);
  o.cyl('metal', .012, 1.2, 0, .95, L / 2 - .05).cyl('metal', .11, .015, 0, 2.12, L / 2 - .3, .11, 20).cyl('metal', .01, .28, 0, 2.13, L / 2 - .17, .01, 10, Math.PI / 2); o.box('metal', .18, .04, .05, 0, .8, L / 2 - .04, .01); }
function klozet(o) { o.box('beyaz', .36, .34, .5, 0, .06, .03, .09).box('beyaz', .38, .04, .47, 0, .4, .05, .02).box('beyaz', .38, .38, .16, 0, .4, -.24, .03).box('metal', .1, .008, .05, 0, .78, -.24, .003); }
function lavabo(o, w) { dolapYuz(o, 'ahsap', w, .5, .44, .3, 2, null); o.box('beyaz', w + .02, .06, .48, 0, .8, 0, .015); o.lathe('beyaz', [[.0, .01], [.13, .015], [.185, .06], [.19, .13], [.175, .13], [.165, .06], [.12, .03], [0, .025]], 0, .85, .02, 28); musluk(o, 0, .86, -.17, 1); o.box('ayna', w - .05, .8, .02, 0, 1.12, -.22, .004); o.box('isik', w - .15, .02, .03, 0, 1.95, -.215, .004); }
function yatak(o, w, L, tek) { // başlık -z
  o.box('ahsap', w + .06, .26, L - .06, 0, .06, 0, .02); o.box('kumas_koyu', w + (tek ? .04 : .3), 1.02, .09, 0, .06, -L / 2 + .04, .04);
  o.box('keten', w, .22, L - .12, 0, .3, .03, .07); o.box('nevresim', w + .05, .13, L * .66, 0, .44, L * .165, .06); o.box('nevresim', w + .05, .07, .32, 0, .535, -L * .13, .035);
  o.box('battaniye', w + .07, .05, .5, 0, .55, L * .33, .025);
  for (const s of tek ? [0] : [-1, 1]) { o.box('keten', .62, .15, .4, s * w * .25, .51, -L / 2 + .33, .07, 0, -.35); if (!tek) o.box('yastik', .46, .13, .3, s * w * .23, .56, -L / 2 + .52, .06, 0, -.5); }
}
export function kitaplar(o, x, y, z, n) { let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647, R = ['kitap', 'yastik', 'keten', 'battaniye', 'celik_koyu', 'ahsap']; for (let i = 0; i < n; i++) { const w = .018 + r() * .02, h = .17 + r() * .07; o.box(R[i % 6], w, h, .13 + r() * .03, x + w / 2, y, z, .002, 0, 0, i === n - 1 ? .16 : 0); x += w + .002; } }
export function dal(o, x, y, z, L, n) { for (let i = 0; i < n; i++) { const a = i * 2.4, e = .12 + (i % 3) * .11, g = new THREE.CylinderGeometry(.0015, .002, L, 4); g.translate(0, L / 2, 0); o.put('ahsap', g, x, y, z, e, a, 0); for (const t of [.55, .75, .95]) { const p = new THREE.PlaneGeometry(.035, .075, 1, 2); p.translate(0, .03, 0); const v = new THREE.Vector3(0, L * t, 0).applyEuler(new THREE.Euler(e, a, 0)); o.put('yaprak', p, x + v.x, y + v.y, z + v.z, e + .5, a + t * 9, .3); } } }
export const tabak = (o, x, y, z) => o.lathe('beyaz', [[0, .004], [.075, .004], [.118, .018], [.12, .02], [.078, .001], [0, 0]], x, y, z, 24), bardak = (o, x, y, z) => o.lathe('seramik_vazo', [[0, 0], [.028, 0], [.033, .1], [.031, .1], [.026, .006], [0, .006]], x, y, z, 14);
function komodin(o, w = .5) { o.box('ahsap', w, .34, .4, 0, .14, 0, .012).box('ahsap', w - .02, .15, .02, 0, .31, .2, .004).box('ahsap', w - .02, .15, .02, 0, .15, .2, .004); o.cyl('celik_koyu', .06, .02, 0, .48, 0).cyl('celik_koyu', .012, .2, 0, .5, 0).cyl('abajur', .13, .18, 0, .68, 0, .1, 20); if (w > .4) o.box('kitap', .13, .025, .19, -.15, .48, .06, .003, .25).box('yastik', .12, .02, .17, -.15, .505, .06, .003, .1); }
function koltuk(o, w, n) { // ön +z, derinlik .86
  o.box('kumas', w, .2, .84, 0, .12, 0, .05).box('kumas', w, .5, .2, 0, .3, -.32, .08); for (const s of [-1, 1]) o.box('kumas', .17, .46, .84, s * (w / 2 - .085), .12, 0, .07);
  const e = (w - .36) / n; for (let i = 0; i < n; i++) { const x = -w / 2 + .18 + e * (i + .5); o.box('kumas', e - .01, .17, .62, x, .3, .09, .06).box('kumas', e - .02, .42, .17, x, .43, -.2, .075, 0, -.16); }
  if (n > 1) { o.box('yastik', .42, .42, .13, -w / 2 + .42, .45, .0, .06, .2, -.3); o.box('battaniye', .4, .4, .12, w / 2 - .42, .45, .0, .055, -.2, -.3); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) o.cyl('celik_koyu', .015, .12, a * (w / 2 - .1), 0, b * .34);
}
function sandalye(o) { o.box('kumas_koyu', .45, .07, .44, 0, .43, 0, .03).box('kumas_koyu', .44, .36, .05, 0, .55, -.21, .024, 0, -.12); for (const a of [-1, 1]) for (const b of [-1, 1]) o.cyl('celik_koyu', .011, .44, a * .19, 0, b * .18, .013, 8); }
function yemekMasasi(G, l, x, z, w, d) {
  const o = new Obj(G, l, x, z); o.box('ahsap', w, .04, d, 0, .71, 0, .012); for (const a of [-1, 1]) o.box('celik_koyu', .05, .71, d - .3, a * (w / 2 - .2), 0, 0, .006);
  o.lathe('seramik_vazo', [[0, 0], [.06, .005], [.09, .06], [.08, .14], [.035, .19], [.04, .22], [.03, .22], [.025, .19]], 0, .75, 0, 18);
  for (const [a, b] of [[-w / 4, -d / 2 + .17], [w / 4, -d / 2 + .17], [-w / 4, d / 2 - .17], [w / 4, d / 2 - .17]]) { o.box('kumas_koyu', .4, .003, .28, a, .75, b, 0); tabak(o, a, .753, b); bardak(o, a + .16, .753, b - Math.sign(b) * .1); for (const s of [-.155, .15]) o.box('metal', .012, .003, .19, a + s * .95, .754, b, 0); }
  const k = .5 * w / 2; for (const a of [-k, k]) { new Obj(G, l, x + a * S, z - (d / 2 + .12) * S, 0).l && sandalye(new Obj(G, l, x + a * S, z - (d / 2 + .1) * S, 0)); sandalye(new Obj(G, l, x + a * S, z + (d / 2 + .1) * S, 180)); }
  sandalye(new Obj(G, l, x - (w / 2 + .12) * S, z, 90)); sandalye(new Obj(G, l, x + (w / 2 + .12) * S, z, -90));
  const p = new Obj(G, l, x, z); p.cyl('celik_koyu', .004, .75, 0, 1.9, 0, .004, 6); p.lathe('abajur', [[.05, .22], [.2, .05], [.24, 0], [.23, 0], [.19, .05], [.045, .2]], 0, 1.7, 0, 28); p.cyl('isik', .06, .02, 0, 1.74, 0);
}
function sehpa(o, w = .62) { o.box('mermer', w, .03, w, 0, .34, 0, .01); o.box('celik_koyu', w * .7, .34, .03, 0, 0, 0, .004).box('celik_koyu', .03, .34, w * .7, 0, 0, 0, .004); o.box('kitap', .24, .03, .17, -.1, .37, .08, .004, .2).box('yastik', .2, .025, .15, -.1, .4, .08, .004, .35); }
function tv(o, w) { o.box('ahsap', w, .3, .36, 0, .16, 0, .008); const n = 3; for (let i = 0; i < n; i++) o.box('ahsap', w / n - .008, .27, .015, -w / 2 + w / n * (i + .5), .175, .18, .003); o.box('ahsap_panel', w * .96, 1.5, .03, 0, .75, -.165, .003); o.box('ekran', 1.32, .76, .035, 0, 1.0, -.13, .006); o.box('isik', w * .9, .012, .012, 0, .74, -.14, .002); kitaplar(o, -w / 2 + .12, .46, -.02, 6); o.box('celik_koyu', .9, .06, .08, 0, .46, .03, .015); o.lathe('seramik_vazo', [[0, 0], [.05, .004], [.075, .05], [.06, .13], [.03, .17], [.034, .19], [.024, .19], [.02, .16]], w / 2 - .16, .46, .02, 18); dal(o, w / 2 - .16, .62, .02, .34, 9); }
function hali(G, l, x, z, w, d, rot = 0, mat = 'hali') { const o = new Obj(G, l, x, z, rot); o.box(mat, w, .014, d, 0, .002, 0, .005); for (const s of [-1, 1]) o.box('kumas_koyu', w - .22, .003, .022, 0, .0155, s * (d / 2 - .12), 0).box('kumas_koyu', .022, .003, d - .22, s * (w / 2 - .12), .0155, 0, 0); }
function perde(o, w, y1 = 2.6) { // duvara paralel, ön +z; iki yanda kumaş, ortada tül
  o.cyl('celik_koyu', .012, w + .3, 0, y1 - .01, .1, .012, 8, 0, Math.PI / 2);
  for (const s of [-1, 1]) { const n = 26, W = .34, pos = [], idx = []; for (let i = 0; i <= n; i++) { const x = s * (w / 2 + .1) - s * W * i / n, z = .1 + Math.sin(i / n * Math.PI * 9) * .028; for (const y of [.02, .9, 1.8, y1 - .02]) pos.push(x, y, z); if (i < n) for (let j = 0; j < 3; j++) { const a = i * 4 + j; idx.push(a, a + 4, a + 5, a, a + 5, a + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); o.put('perde', g, 0, 0, 0); }
}
function bitki(o, h = 1.1) { o.lathe('seramik_vazo', [[0, 0], [.13, 0], [.17, .3], [.155, .3], [.14, .26], [0, .26]], 0, 0, 0, 20); o.cyl('ahsap', .012, h * .45, 0, .25, 0, .01, 6);
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const a = i * 2.4, t = .25 + r() * .75, L = .3 + r() * .22, g = new THREE.PlaneGeometry(.11, L, 2, 3), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const v = p.getY(k) / L + .5, w = Math.max(0, Math.sin(Math.min(1, v) * Math.PI)) ** .7; p.setXYZ(k, p.getX(k) * w, p.getY(k) + L / 2, -v * v * .16 + Math.abs(p.getX(k)) * .3); } g.computeVertexNormals(); const e = new THREE.Euler(.45 + r() * .7, a, 0, 'YXZ'); g.applyMatrix4(new M().makeRotationFromEuler(e)); o.put('yaprak', g, Math.sin(a) * .03, .3 + t * h * .55, Math.cos(a) * .03); } }
function tablo(o, w, h, y, mat = 'tablo') { o.box('celik_koyu', w, h, .025, 0, y, 0, .003).box(mat, w - .04, h - .04, .006, 0, y + .02, .013, .001); }

export function sabit(G) {
  const O = (x, z, r) => new Obj(G, 'sabit', x, z, r);
  // Daire A mutfak: güney duvarı + batı niş
  { const L = px(765.9 - 577.6), c = (765.9 + 577.6) / 2, o = O(c, 981.1 - .3 * S, 180); const X = v => (c - v) / S; tezgah(o, L, X(625), X(733), X(595)); }
  { const o = O(577.6 - .3 * S, 930, 90), L = px(981 - 880); o.box('dolap', L, .86, .58, 0, 0, 0, .004).box('mermer', L, .035, .6, 0, .86, 0, .006); dolapYuz(o, 'dolap', px(941.5 - 880), .76, .6, .1, 1); }
  { const o = O(715, 981.1 - .3 * S, 180); ust(o, px(765.9 - 700)); } { const o = O(608, 981.1 - .3 * S, 180); ust(o, px(653 - 577.6) * .8); }
  { const o = O(733, 981.1 - .3 * S, 180); o.box('celik_koyu', .56, .05, .3, 0, 1.42, -.1, .006); }
  { const o = O(538 + .3 * S, 850, 90); buzdolabi(o, .88); }
  // Daire B mutfak: kuzey duvarı
  { const L = px(249 - 41), c = 145, o = O(c, 1125.3 + .3 * S, 0); const X = v => (v - c) / S; tezgah(o, L, X(178), X(73), X(229)); ust(O(c, 1125.3 + .3 * S, 0), L); new Obj(G, 'sabit', 73, 1125.3 + .3 * S).box('celik_koyu', .56, .05, .3, 0, 1.42, -.1, .006); buzdolabi(O(279, 1125.3 + .3 * S, 0), .88); }
  // Vestiyerler
  dolapYuz(O(462, 720.5 + 13, 0), 'dolap', px(94), 2.3, px(25.5), 0, 3); dolapYuz(O(277, 1116.5 - 13.2, 180), 'dolap', px(73), 2.3, px(26), 0, 2);
  // Banyolar
  kuvet(O(54 + 26.5, 769.8, 0), px(53), px(99)); klozet(O(156.6, 720 + 22, 0)); lavabo(O(215, 720 + 16.5, 0), px(64));
  kuvet(O(40 + 26.5, 1066.7, 0), px(53), px(99)); klozet(O(133, 1116.5 - 22, 180)); lavabo(O(197, 1116.5 - 16.5, 180), px(64));
  // tavan armatürleri
  for (const [x, z] of [[232, 590], [423, 590], [310, 770], [440, 780], [150, 775], [135, 1072], [300, 1062], [540, 1100], [335, 918]]) O(x, z).cyl('beyaz', .17, .05, 0, 2.6, 0, .17, 28).cyl('isik', .15, .01, 0, 2.592, 0, .15, 28);
}
export function mobilya(G) {
  const O = (x, z, r) => new Obj(G, 'mob', x, z, r);
  // A yatak 1
  yatak(O((193.4 + 328.9) / 2, 555.8, -90), 1.58, 2.02); komodin(O(328.9 - 14, 481, -90)); komodin(O(328.9 - 14, 629, -90)); dolapYuz(O(81.1 + 21, 641, 90), 'dolap', px(139), 2.4, px(42), 0, 4); hali(G, 'mob', 225, 556, 1.7, 2.4); perde(O(226.4, 464), 1.55); tablo(O(328.9 - 1, 555.8, -90), 1.1, .7, 1.35);
  // A yatak 2
  for (const z of [528.8, 629.5]) yatak(O(444, z, -90), .88, 1.92, 1); komodin(O(494, 481.5, -90), .38); komodin(O(494, 582, -90), .38); perde(O(420.5, 464), 1.55); hali(G, 'mob', 400, 582, 1.2, 1.9);
  tablo(O(339, 600, 90), .6, .8, 1.3, 'tablo2');
  // A salon
  tv(O(517.3 + 12, 660, 90), px(137)); koltuk(O(657, 590, -27.9), 1.95, 3); koltuk(O(733, 687, -90), 1.45, 2); sehpa(O(632, 665), .64); koltuk(O(668, 772, 195), .84, 1); hali(G, 'mob', 645, 672, 2.3, 2.3);
  yemekMasasi(G, 'mob', 676, 870, 1.2, .72); bitki(O(745, 612), 1.3); perde(O(658, 545, -27.9), 2.05); tablo(O(764.8, 687, -90), 1.0, .7, 1.4);
  // B salon
  tv(O(41 + 12, 1346, 90), px(134)); koltuk(O(233, 1258, 0), 1.5, 2); koltuk(O(314, 1351, -90), 1.95, 3); sehpa(O(207, 1350), .64); hali(G, 'mob', 215, 1348, 2.3, 2.0); yemekMasasi(G, 'mob', 118, 1226, 1.05, .66); bitki(O(365, 1234), 1.2); perde(O(386, 1311, -90), 1.5); perde(O(41, 1223, 90), 1.3); tablo(O(384.9, 1190, -90), .5, .7, 1.4, 'tablo2');
  // B yatak
  yatak(O(568.2, 998 + 67, 0), 1.58, 2.0); komodin(O(500, 1014, 0)); komodin(O(638, 1014, 0)); hali(G, 'mob', 568, 1105, 2.3, 1.6); perde(O(680, 1060, -90), 1.55); tablo(O(568, 999.4), 1.1, .7, 1.4); { const o = O(440, 1183, 180); o.box('ahsap', 1.0, .7, .4, 0, .08, 0, .01).box('ayna', .6, .9, .02, 0, 1.0, -.18, .004); }
  // balkonlar
  for (const [x, z] of [[862, 735], [150, 1505]]) { const o = O(x, z); o.cyl('celik_koyu', .3, .02, 0, .7, 0, .3, 28).cyl('celik_koyu', .02, .7, 0, 0, 0).cyl('celik_koyu', .18, .015, 0, 0, 0, .18, 20); sandalye(O(x - (x > 500 ? 0 : 44), z - (x > 500 ? 42 : 0), x > 500 ? 0 : 90)); sandalye(O(x + (x > 500 ? 0 : 44), z + (x > 500 ? 42 : 0), x > 500 ? 180 : -90)); }
  bitki(O(794, 632), .8); bitki(O(52, 1546), .9);
}
// serbest dolaşımda çarpışacak mobilya ayak izleri (px): [x0,z0,x1,z1]
export const AYAK_SABIT = [[577.6, 941.5, 765.9, 981], [538, 820, 577.6, 981], [41, 1125.3, 309, 1165], [415, 720.5, 509, 746], [240.3, 1089.7, 313.6, 1116.5], [54, 720, 107, 819], [144, 720, 169, 765], [181, 720, 249, 752], [40, 1017, 93, 1116.5], [120, 1072, 146, 1116.5], [165, 1083.5, 232, 1116.5], [781, 641, 803, 695], [48, 1438, 102, 1460]];
export const AYAK_MOB = [[528, 518, 552, 542], [351, 1390, 377, 1412], [193.4, 500, 328.9, 611], [300, 466, 328.9, 498], [300, 612, 328.9, 645], [81.1, 571.4, 124, 711], [379.5, 498.6, 508, 559], [379.5, 599.5, 508, 659.5], [480, 468, 508, 495], [480, 568, 508, 596], [517, 591, 542, 728], [705, 640, 760, 736], [611, 644, 653, 686], [642, 745, 696, 800], [636, 848, 717, 892],
  [41, 1278, 66, 1413], [183, 1231, 283, 1285], [286, 1286, 342, 1416], [186, 1329, 228, 1371], [83, 1205, 153, 1248], [513, 998, 623, 1133], [477, 998, 511, 1030], [626, 998, 659, 1030], [407, 1168, 473, 1197]];
export const AYAK_KOSE = [[[600, 520], [716, 582], [690, 632], [574, 570]]]; // köşe koltuğu (açılı)
