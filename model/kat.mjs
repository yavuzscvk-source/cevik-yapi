// Plan verisinden kat geometrisi, 2D plan ve çarpışma verisi üretir.
import * as THREE from 'three';
import * as P from './plan.mjs';
import { Geo, close, uni, sub, kes, inside, alan } from './geo.mjs';
import { Obj, sabit, mobilya } from './mobilya.mjs'; import { detay } from './detay.mjs';
const V = (x, y, z) => new THREE.Vector3(x, y, z), mp = p => p.map(P.m), H = P.KOT.tavan, D = P.KOT.doseme;
export const dis = mp(P.DIS), kol = P.KOLONLAR.map(mp), odalar = P.ODALAR.map(o => ({ ...o, p: mp(o.p) })), balkonlar = P.BALKONLAR.map(b => ({ ...b, p: mp(b.p), dis: mp(b.dis) }));
export const kapilar = P.KAPILAR.map(k => ({ ...k, r: mp(k.r), y0: 0, y1: k.y / 100 })), pencereler = P.PENCERELER.map(k => ({ ...k, r: mp(k.r), y0: (220 - k.y) / 100, y1: 2.2, tip: 'pencere' }));
const kolU = uni(...kol.map(close)), bosluk = [...kapilar, ...pencereler];
for (const o of odalar) { o.net = sub(close(o.p), kolU); o.alan = alan(o.net); }
for (const b of balkonlar) { b.net = sub(close(b.p), kolU); b.alan = alan(b.net); }
export const zarf = uni(close(dis), kolU);
export const duvar = sub(zarf, ...odalar.map(o => o.net), ...bosluk.map(b => close(b.r)));
export const plaka = uni(zarf, ...balkonlar.map(b => close(b.dis)));
export const delik = close(mp(P.MERDIVEN.delik)), lift = odalar.find(o => o.id === 'asansor').net;
export const plakaDelikli = sub(plaka, delik, lift);
const icinde = (x, z, m) => m.some(poly => inside([x, z], poly[0]) && !poly.slice(1).some(h => inside([x, z], h)));
export const odaBul = (x, z) => odalar.find(o => icinde(x, z, o.net)) || balkonlar.find(b => inside([x, z], b.p));
export const eksen = r => { const e = [0, 1].map(i => [r[i + 1][0] - r[i][0], r[i + 1][1] - r[i][1]]), L = e.map(a => Math.hypot(...a)), k = L[0] >= L[1] ? 0 : 1; return { c: [(r[0][0] + r[2][0]) / 2, (r[0][1] + r[2][1]) / 2], u: e[k].map(a => a / L[k]), w: L[k], t: L[1 - k] }; };
const cephe = () => 'cephe'; // bütün cephe beyaz
export const DUVAR = { parke: 'boya', salon: 'boya', saft: 'boya_hol', seramik: 'boya', islak: 'seramik_duvar', hol: 'boya_hol', kabin: 'metal_kabin' }, ZEMIN = { parke: 'parke', salon: 'seramik', saft: 'granit', seramik: 'seramik', islak: 'seramik_koyu', hol: 'granit', kabin: 'granit' };
const sinif = (y0, y1, ic) => (x, z, nx, nz) => {
  const b = ic && bosluk.find(b => inside([x, z], b.r)); if (b) return [{ k: 'shell|' + (b.tip === 'pencere' ? 'boya' : 'boya'), y0: b.y0, y1: b.y1 }];
  const o = odalar.find(o => icinde(x, z, o.net));
  if (o) { const k = DUVAR[o.tip]; return y0 === 0 && k.startsWith('boya') ? [{ k: 'shell|supurgelik', y0: 0, y1: .08 }, { k: 'shell|' + k, y0: .077, y1 }] : [{ k: 'shell|' + k, y0, y1 }]; }
  return icinde(x, z, zarf) ? null : [{ k: 'shell|' + cephe(x, z, nx, nz), y0, y1 }];
};
export const lambalar = P.LAMBALAR.map(([x, z, g]) => [...P.m([x, z]), g]);
export const basamak = P.MERDIVEN.dis.slice(0, -1).map((_, i) => mp([P.MERDIVEN.dis[i], P.MERDIVEN.dis[i + 1], P.MERDIVEN.ic[i + 1], P.MERDIVEN.ic[i]]));

export function dograma(G, b) {
  const { c, u } = eksen(b.r), w = eksen(b.r).w, h = b.y1 - b.y0, rot = -Math.atan2(u[1], u[0]) * 180 / Math.PI, o = new Obj(G, 'shell', c[0], c[1], rot, true), F = 'dograma', f = .055, d = .075;
  o.box(F, w, f, d, 0, b.y0, 0, .004).box(F, w, f, d, 0, b.y1 - f, 0, .004).box(F, f, h, d, -w / 2 + f / 2, b.y0, 0, .004).box(F, f, h, d, w / 2 - f / 2, b.y0, 0, .004);
  const cam = (x, ww, z = 0) => { const g = new THREE.PlaneGeometry(ww, h - 2 * f); G.add('cam|cam', g, o.m.clone().multiply(new THREE.Matrix4().makeTranslation(x, b.y0 + h / 2, z))); };
  if (b.tip === 'surme') { // bir kanat sabit, diğeri açık (üst üste)
    const k = w / 2 + .03, yon = b.sabit, x = yon * (w / 4 - .01);
    for (const [z, x1] of [[-.018, x], [.018, x + yon * -.05]]) { for (const s of [-1, 1]) o.box(F, .05, h - .1, .03, x1 + s * (k / 2 - .025), .05, z, .004); o.box(F, k, .05, .03, x1, .05, z, .004).box(F, k, .05, .03, x1, b.y1 - .1, z, .004); cam(x1, k - .1, z); }
    return;
  }
  if (w > 1.2) { o.box(F, .07, h, d, 0, b.y0, 0, .004); cam(-w / 4, w / 2 - .09); cam(w / 4, w / 2 - .09); o.box('metal', .02, .12, .03, .02, b.y0 + h / 2 - .06, d / 2 + .01, .004); } else cam(0, w - .1);
  // mermer denizlik
  o.box('mermer', w + .06, .03, eksen(b.r).t + .06, 0, b.y0 - .03, 0, .005);
}
export function kasa(G, k) {
  const { c, u, w, t } = eksen(k.r), o = new Obj(G, 'shell', c[0], c[1], -Math.atan2(u[1], u[0]) * 180 / Math.PI, true), M = k.tip === 'asansor' ? 'metal' : k.tip === 'giris' ? 'kapi_koyu' : 'kasa', h = k.y1;
  for (const s of [-1, 1]) { o.box(M, .045, h, t + .02, s * (w / 2 - .0225), 0, 0, .004); for (const z of [-1, 1]) o.box(M, .075, h + .075, .014, s * (w / 2 + .02), 0, z * (t / 2 + .006), .004); }
  o.box(M, w - .08, .045, t + .02, 0, h - .045, 0, .004); for (const z of [-1, 1]) o.box(M, w + .1, .075, .014, 0, h, z * (t / 2 + .006), .004);
  o.box('mermer', w, .012, t + .01, 0, -.004, 0, .002);
  if (k.tip === 'asansor') for (const s of [-1, 1]) o.box('metal', w / 2 - .05, h - .05, .03, s * (w / 4 - .02), 0, 0, .003);
}
export function korkuluk(G, dz) { // cam korkuluk
  for (let i = 0; i < dz.length - 1; i++) {
    const [a, b] = [dz[i], dz[i + 1]], dx = b[0] - a[0], d = b[1] - a[1], L = Math.hypot(dx, d), o = new Obj(G, 'shell', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(d, dx) * 180 / Math.PI, true);
    o.box('dograma', L + .04, .1, .05, 0, 0, 0, .004).box('dograma', L + .04, .035, .055, 0, 1.075, 0, .008);
    G.add('cam|cam_korkuluk', new THREE.PlaneGeometry(L - .02, .96), o.m.clone().multiply(new THREE.Matrix4().makeTranslation(0, .59, 0)));
    // cam panel birleşimleri: paslanmaz kelepçe ve dikme pabucu (temsilî)
    const n = Math.max(1, Math.round(L / 1.15)); for (let j = 0; j <= n; j++) { const x = Math.max(-L / 2 + .05, Math.min(L / 2 - .05, -L / 2 + L * j / n));  for (const y of [.108]) o.box('dograma', .04, .045, .036, x, y, 0, 0); }
    o.box('metal', L, .012, .058, 0, .098, 0, 0); for (let j = 0; j < Math.round(L / .6); j++) o.cyl('metal', .012, .003, -L / 2 + .3 + j * L / Math.max(1, Math.round(L / .6)), .05, .026, .012, 6, Math.PI / 2);
  }
}
// korkuluk hattı: balkonun dış hattı, 5 cm içeride (10 cm parapetin ortası)
export const iceri = (p, d) => { const u = p.slice(1).map((b, i) => { const x = b[0] - p[i][0], z = b[1] - p[i][1], L = Math.hypot(x, z); return [x / L, z / L]; }), y = p.reduce((t, a, i) => { const b = p[(i + 1) % p.length]; return t + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1;
  return p.map((q, i) => { const a = u[Math.max(0, i - 1)], b = u[Math.min(u.length - 1, i)], n = [-(a[1] + b[1]) * y, (a[0] + b[0]) * y], L = Math.hypot(...n), k = d / ((n[0] * -a[1] * y + n[1] * a[0] * y) / L); return [q[0] + n[0] / L * k, q[1] + n[1] / L * k]; }); };
export const korkulukHat = balkonlar.map(b => iceri(b.id === 'B-balkon2' ? b.dis.slice(0, -1) : b.dis, .05));

export function merdiven(G, layer, kot, yuk, basamaklar = basamak, ic = P.MERDIVEN.ic.map(P.m)) { // kot: başlangıç, yuk: çıkılan yükseklik
  const h = yuk / 17;
  basamaklar.forEach((p, i) => { const y1 = kot + h * (i + 1), y0 = y1 - h - .13, u = uni(close(p)); G.flat(layer + '|granit', u, y1, 1, .3); G.flat(layer + '|boya_hol', u, y0, -1, .3); G.yan(u, () => [{ k: layer + '|granit', y0, y1 }], .3); });
  // korkuluk: iç kenar boyunca
  const icp = ic, o = new Obj(G, layer, 0, 0, 0, true);
  for (let i = 0; i < icp.length - 1; i++) { const a = V(icp[i][0], kot + h * (i + .6) + .92, icp[i][1]), b = V(icp[i + 1][0], kot + h * (i + 1.6) + .92, icp[i + 1][1]), L = a.distanceTo(b), mm = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1)); G.add(layer + '|dograma', new THREE.CylinderGeometry(.02, .02, L + .02, 10), mm); const c = a.clone().lerp(b, .5); o.cyl('dograma', .008, .92, c.x, c.y - .92, c.z, .008, 6); }
}

export function kat() {
  const G = new Geo();
  G.yan(duvar, sinif(0, H, true));
  for (const b of bosluk) { const p = uni(close(b.r)); G.yan(p, sinif(b.y1, H)); G.flat('shell|boya', p, b.y1, -1); if (b.y0) { G.yan(p, sinif(0, b.y0)); G.flat('shell|mermer', p, b.y0, 1); } else G.flat('shell|mermer', p, .002, 1); if (b.tip === 'pencere' || b.tip === 'surme') dograma(G, b); else kasa(G, b); }
  G.flat('kesit|kesit', uni(duvar, ...bosluk.map(b => close(b.r))), H + .003, 1, .6);
  for (const o of odalar) {
    const d = sub(o.net, delik); if (o.id !== 'asansor') G.flat('shell|' + ZEMIN[o.tip], d, 0); else G.flat('shell|granit', o.net, 0);
    if (o.id !== 'asansor') G.flat('tavan|tavan', o.id === 'hol' ? sub(o.net, delik) : o.net, H, -1); else G.flat('tavan|isik', o.net, H, -1, .6);
  }
  for (const b of balkonlar) { G.flat('shell|balkon', sub(close(b.dis), zarf), 0); }
  // döşeme alnı ve kat altı (balkon altları)
  G.yan(plaka, () => [{ k: 'shell|bant', y0: -D, y1: 0 }]);
  for (const r of sub(plaka, delik)) for (const g of r.slice(1)) G.yan([[g]], () => [{ k: 'shell|boya_hol', y0: -D, y1: 0 }]);
  G.flat('shell|cephe_alt', sub(plaka, zarf), -D, -1);
  korkulukHat.forEach(k => korkuluk(G, k));
  // yağmur iniş boruları (_x: duvara pişmiş gölge düşürmez, seyrek köşelerde geniş kara iz bırakıyordu): cephenin iç köşelerinde, kat silmesinden silmesine; kelepçeli (temsilî)
  for (const [x, z, a, b] of [[.83, -6.32, .075, -.075], [-.97, 3.53, -.075, .075]]) { const o = new Obj(G, 'shell', x + a, z + b, 0, true); o.cyl('beyaz_x', .045, 3, 0, -D, 0, .045, 12).cyl('beyaz_x', .056, .07, 0, 1.2, 0, .056, 12); for (const y of [.35, 2.05]) o.cyl('metal', .05, .03, 0, y, 0, .05, 10).box('metal', .1, .02, .1, -a * .6, y + .005, -b * .6, 0); }
  for (const [x, z] of [[1195, 420], [130, 1440], [390, 1440], [1012, 850]]) new Obj(G, 'tavan', x, z).cyl('beyaz', .13, .04, 0, H - .04, 0, .13, 20).cyl('isik', .11, .01, 0, H - .048, 0, .11, 20);
  sabit(G); mobilya(G); detay(G, { kapilar, eksen, odaBul, icinde, duvar });
  return G;
}
export function plan2D() {
  const y2 = a => a.map(q => q.map(v => Math.round(v * 1000) / 1000)), my = a => a.map(p => p.map(y2));
  const kapsa = (r, d) => { const { c, u, w, t } = eksen(r), n = [-u[1], u[0]]; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c[0] + u[0] * a * w / 2 + n[0] * b * (t / 2 + d), c[1] + u[1] * a * w / 2 + n[1] * b * (t / 2 + d)]); };
  const engel = sub(zarf, ...odalar.map(o => o.net), ...kapilar.filter(k => k.tip !== 'asansor').map(k => close(kapsa(k.r, .01))));
  const rk = a => a.map(([x0, z0, x1, z1]) => y2(mp([[x0, z0], [x1, z0], [x1, z1], [x0, z1]])));
  return {
    odalar: [...odalar.filter(o => o.tip !== 'saft'), ...balkonlar].map(o => ({ id: o.id, daire: o.daire, ad: o.ad, etiket: o.etiket ?? null, olculen: +o.alan.toFixed(2), p: y2(o.p) })),
    duvar: my(duvar), engel: my(engel), plaka: my(plaka),
    kapilar: kapilar.map(k => { const e = eksen(k.r); return { id: k.id, tip: k.tip, y: k.y1, r: y2(k.r), c: e.c, u: e.u, w: e.w, t: e.t, mentese: k.mentese, ac: k.ac, sabit: k.sabit }; }),
    pencereler: pencereler.map(k => y2(k.r)), korkuluk: korkulukHat.map(y2), basamak: basamak.map(y2), basamakIc: y2(P.MERDIVEN.ic.map(P.m)), delik: y2(mp(P.MERDIVEN.delik)),
    kolon: kol.map(y2), daireAlani: { A: y2(mp(P.DAIRE_ALANI.A)), B: y2(mp(P.DAIRE_ALANI.B)) }, kot: P.KOT,
  };
}
export { rk };
function rk(a) { return a.map(([x0, z0, x1, z1]) => mp([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]).map(q => q.map(v => Math.round(v * 1000) / 1000))); }
