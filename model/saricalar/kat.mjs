// İkinci projenin kat geometrisi: beş ortak döşeme düzeni, her biri kendi planıyla (y = 0 o katın döşemesi).
import * as THREE from 'three';
import * as P from './plan.mjs';
import { Geo, close, uni, sub, inside, alan } from '../geo.mjs';
import { Obj, YER } from '../mobilya.mjs'; import { dograma, kasa, korkuluk, iceri, eksen, merdiven, DUVAR } from '../kat.mjs'; import { anahtar } from '../detay.mjs'; import { esya } from './mobilya.mjs';
const mp = p => p.map(P.m), H = P.KOT.tavan, D = P.KOT.doseme, ic = (x, z, m) => m.some(p => inside([x, z], p[0]) && !p.slice(1).some(h => inside([x, z], h)));
const ZEMIN = { parke: 'parke', salon: 'seramik', saft: 'granit', seramik: 'seramik', islak: 'seramik_koyu', hol: 'granit', kabin: 'granit', dukkan: 'kolon' }, BALKON = { otopark: 'beton_yol', teras: 'teras' }, DV = { ...DUVAR, dukkan: 'boya' };
export const cekirdek = P.MERDIVENLER.map(q => ({ ...q, delik: mp(q.delik), dis: mp(q.dis), ic: mp(q.ic), bas: q.dis.slice(0, -1).map((_, i) => mp([q.dis[i], q.dis[i + 1], q.ic[i + 1], q.ic[i]])) }));
/** Katın bütün çokgenleri (metre, sahne ekseni) */
export const katlar = P.KATLAR.map((q, k) => {
  if (!q) return null; const kolU = uni(...q.kol.map(p => close(mp(p)))), zarf = uni(...q.dis.map(p => close(mp(p))), kolU);
  const odalar = q.oda.map(o => { const p = mp(o.p), net = sub(close(p), kolU, ...(o.cik ?? []).map(c => close(mp(c)))); return { ...o, p, net, alan: alan(net) }; });
  const balkonlar = q.balkon.map(b => { const p = mp(b.p), dis = mp(b.dis ?? b.p), net = b.tip ? sub(close(p), zarf) : sub(close(p), kolU); return { ...b, p, dis, net, alan: alan(net) }; });
  const kapilar = q.kapi.map(b => ({ ...b, r: mp(b.r), y0: 0, y1: b.y / 100, tip: b.tip === 'bina' ? 'surme' : b.tip, sabit: b.sabit ?? 1 })), pencereler = q.pen.map(b => ({ ...b, r: mp(b.r), y0: b.vitrin ? 0 : (220 - b.y) / 100, y1: b.vitrin ? 2.5 : 2.2, tip: 'pencere' })), bosluk = [...kapilar, ...pencereler];
  const duvar = sub(zarf, ...odalar.map(o => o.net), ...bosluk.map(b => close(b.r))), teras = k === 5 ? [close(mp(P.TERAS))] : [];
  const plaka = uni(zarf, ...balkonlar.filter(b => !b.tip).map(b => close(b.dis)), ...(q.fr ?? []).map(f => close(mp(f))), ...teras);
  return { k, kolU, kol: q.kol.map(mp), zarf, odalar, balkonlar, kapilar, pencereler, bosluk, duvar, plaka, inen: cekirdek.filter(c => c.alt < k && k <= c.ust), cikan: cekirdek.filter(c => c.alt <= k && k < c.ust) };
});
const delikler = l => l.map(c => close(c.delik));
export const odaBul = (q, x, z) => q.odalar.find(o => ic(x, z, o.net)) || q.balkonlar.find(b => inside([x, z], b.p));
/** korkuluk hatları: balkonlar, pencere önleri, merdiven boşluğu */
const hatlar = q => [...q.balkonlar.filter(b => b.ray).map(b => iceri(b.dis, .05).slice(0, b.ray)), ...q.inen.map(c => c.duz ? mp([[2332, -535], [2730, -535]]) : null).filter(Boolean), ...q.inen.filter(c => !c.duz && q.k === c.ust).map(c => [[c.delik[0][0], c.delik[0][1] - .03], [c.delik[0][0] + 1.25, c.delik[0][1] - .03]])];
export function kat(k) {
  const q = katlar[k], G = new Geo(), { zarf, duvar, bosluk, odalar, plaka } = q; YER.length = 0; YER.push(...odalar.map(o => o.p), ...q.balkonlar.map(b => b.p));
  const sinif = (y0, y1, icte) => (x, z) => {
    const b = icte && bosluk.find(b => inside([x, z], b.r)); if (b) return [{ k: 'shell|boya', y0: b.y0, y1: b.y1 }];
    const o = odalar.find(o => ic(x, z, o.net)); if (o) { const m = DV[o.tip]; return y0 === 0 && m.startsWith('boya') ? [{ k: 'shell|supurgelik', y0: 0, y1: .08 }, { k: 'shell|' + m, y0: .077, y1 }] : [{ k: 'shell|' + m, y0, y1 }]; }
    return ic(x, z, zarf) ? null : [{ k: 'shell|cephe', y0, y1 }]; }, C = .32;
  G.yan(duvar, sinif(0, H, true), C);
  for (const b of bosluk) { const p = uni(close(b.r)); G.yan(p, sinif(b.y1, H), C); G.flat('shell|boya', p, b.y1, -1, C); if (b.y0) { G.yan(p, sinif(0, b.y0), C); G.flat('shell|mermer', p, b.y0, 1, C); } else G.flat('shell|mermer', p, .002, 1, C);
    if (b.id === 'D-giris' || b.id === 'D-vitrin' || b.id === 'D-p2') vitrin(G, b); else if (b.tip === 'balkon') camKapi(G, b); else if (b.tip === 'pencere' || b.tip === 'surme') dograma(G, b); else kasa(G, b); }
  G.flat('kesit|kesit', uni(duvar, ...bosluk.map(b => close(b.r))), H + .003, 1, 1);
  const inen = delikler(q.inen), cikan = delikler(q.cikan);
  for (const o of odalar) { G.flat('shell|' + ZEMIN[o.tip], inen.length ? sub(o.net, ...inen) : o.net, 0, 1, C); if (o.tip !== 'kabin') G.flat('tavan|tavan', cikan.length ? sub(o.net, ...cikan) : o.net, H, -1, C); else G.flat('tavan|isik', o.net, H, -1, .6); }
  for (const b of q.balkonlar) G.flat('shell|' + (BALKON[b.tip] ?? 'balkon'), b.tip === 'teras' ? sub(close(mp(P.TERAS)), zarf) : sub(close(b.dis), zarf), 0, 1, b.tip ? .6 : C);
  G.yan(plaka, () => [{ k: 'shell|bant', y0: -D, y1: 0 }], .4);
  if (inen.length) for (const c of q.inen) G.yan([[[...c.delik, c.delik[0]].reverse()]], (x, z) => [{ k: 'shell|boya_hol', y0: -D, y1: 0 }], C);
  if (k > 1) G.flat('shell|cephe_alt', sub(plaka, katlar[k - 1].zarf), -D, -1, C);
  hatlar(q).forEach(h => korkuluk(G, h));
  for (const f of P.KATLAR[k].fr ?? []) { const r = mp(f), gun = r[0][1] > 4, h = gun ? [r[0], r[3], r[2], r[1]] : [r[3], r[0], r[1], r[2]], g = iceri(h, .05); korkuluk(G, g); G.flat('shell|balkon', sub(close(r), zarf), .004, 1, C); } // pencere önü cam korkuluğu
  if (k === 3) dukkanOnu(G);
  if (k === 5) parapet(G, 'shell', sub(close(mp(P.TERAS)), zarf)[0][0], 1.05, p => p.x < -.4);
  const iz = esya(G, k); anahtar(G, { kapilar: q.kapilar, eksen, odaBul: (x, z) => q.odalar.find(o => ic(x, z, o.net)), icinde: ic, duvar });
  return { G, iz };
}
// boş dükkânın vitrini: alüminyum doğrama, üst kayıt, tekmelik, kepenk kutusu ve kılavuz rayları, yazısız tabela (açıklık ölçüleri plandan, donanım temsilî)
const DIC = P.m([3200, -300]);
function vitrin(G, b) {
  const { c, u, w } = eksen(b.r); let rot = -Math.atan2(u[1], u[0]) * 180 / Math.PI; { const q = rot * Math.PI / 180; if (Math.sin(q) * (DIC[0] - c[0]) + Math.cos(q) * (DIC[1] - c[1]) > 0) rot += 180; } // yerel +z dışarı
  const o = new Obj(G, 'shell', c[0], c[1], rot, true), F = 'dograma', h = b.y1, us = Math.min(2.08, h - .3), kapi = b.tip === 'surme', z0 = .02;
  const cam = (x, y0, y1, ww, z = z0) => G.add('cam|cam', new THREE.PlaneGeometry(ww, y1 - y0), o.m.clone().multiply(new THREE.Matrix4().makeTranslation(x, (y0 + y1) / 2, z)));
  for (const s of [-1, 1]) o.box(F, .07, h, .11, s * (w / 2 - .035), 0, z0, .004); o.box(F, w, .07, .11, 0, h - .07, z0, .004).box(F, w - .14, .055, .1, 0, us, z0, .004); // kasa, üst kayıt
  const n = kapi ? 2 : 3, g = (w - .14) / n; for (let i = 0; i < n; i++) cam(-w / 2 + .07 + g * (i + .5), us + .055, h - .07, g - (i ? 0 : .02)); for (let i = 1; i < n; i++) o.box(F, .05, h - .07 - us, .07, -w / 2 + .07 + g * i, us, z0, .003);
  if (kapi) { // otomatik kayar kapı: iki kanat sabit tarafta üst üste, geçiş açık
    const e = eksen(b.r), yon = Math.sign(b.sabit * (Math.cos(rot * Math.PI / 180) * e.u[0] - Math.sin(rot * Math.PI / 180) * e.u[1])) || 1, k = w / 2 + .01, x = yon * (w / 4 - .02); o.box('metal', w - .16, .1, .07, 0, us - .09, z0 - .07, .006).box('siyah', .1, .035, .03, 0, us - .055, z0 - .115, .004).box('metal', w - .14, .012, .16, 0, 0, z0, .003);
    for (const [z, d] of [[z0 - .025, 0], [z0 + .025, -.05]]) { const q = x + yon * d; for (const s of [-1, 1]) o.box(F, .055, us - .05, .035, q + s * (k / 2 - .0275), .02, z, .004); o.box(F, k, .16, .035, q, .02, z, .004).box(F, k, .06, .035, q, us - .09, z, .004); cam(q, .18, us - .09, k - .11, z); for (const y of [.95, 1.0]) if (y < 1) o.box('metal', k - .1, .05, .002, q, y, z + .002, 0); }
    o.cyl('metal', .014, .9, x - yon * (k / 2 - .1), .62, z0 + .1, .014, 12); for (const y of [.72, 1.42]) o.box('metal', .012, .02, .06, x - yon * (k / 2 - .1), y, z0 + .07, .003);
  } else { for (let i = 1; i < n; i++) o.box(F, .055, us, .1, -w / 2 + .07 + g * i, .16, z0, .004).l; for (let i = 0; i < n; i++) cam(-w / 2 + .07 + g * (i + .5), .2, us, g); o.box(F, w - .14, .2, .1, 0, 0, z0, .004).box('mermer', w + .06, .03, .34, 0, -.01, 0, .005); }
  // kepenk: yan raylar, lamelli toplama kutusu; önünde yazısız tabela ve onu yıkayan ışık çizgisi
  for (const s of [-1, 1]) o.box('metal', .06, h, .035, s * (w / 2 + .02), 0, .118, .004).box('siyah', .012, h - .02, .006, s * (w / 2 + .02), 0, .137, 0);
  const T = H - h - .012, ty = h + .004; if (T > .1) { o.box(F, w + .2, T, .2, 0, ty, .2, .006).box('beyaz', w + .08, T - .05, .012, 0, ty + .025, .304, .004).box('isik', w + .02, .012, .02, 0, ty - .004, .27, .003); for (let i = 0; i < 3; i++) o.box('metal', w - .02, .028, .02, 0, h - .012 - i * .034, .118, .008); }
}
// dükkân önü: konsolun altında gömme spotlar, granit süpürgelik, sayaç kutusu; içeride ray spot, sarkan kablo uçları, boya kovaları ve merdiven
function dukkanOnu(G) {
  const S = (x, z, l = 'shell', r = 0) => { const [a, b] = P.m([x, z]); return new Obj(G, l, a, b, r, true); }; for (const [x, z] of [[3630, -290], [3630, -130], [3560, -345], [3490, -440], [3280, -625], [3130, -700], [2960, -775]]) S(x, z).cyl('metal', .062, .008, 0, H - .0, 0, .062, 20).cyl('isik', .046, .006, 0, H - .004, 0, .046, 20);
  const F = (x, z, r) => S(x, z, 'sabit', r); for (const [x, z, L, r] of [[3180, -370, 3.6, 0], [3180, -140, 3.6, 0], [2980, -610, 2.6, -26]]) { const o = F(x, z, r); o.box('siyah', L, .025, .035, 0, H - .03, 0, .003); for (let i = 0; i < 4; i++) { const q = -L / 2 + L * (i + .5) / 4; o.cyl('siyah', .032, .13, q, H - .19, .03, .032, 14).cyl('isik', .026, .004, q, H - .192, .03, .026, 14).cyl('siyah', .008, .05, q, H - .07, .0, .008, 8); } }
  for (const [x, z] of [[2835.5, -230], [2835.5, -90]]) { const o = F(x, z, 90); o.box('beyaz', .085, .085, .01, 0, .32, .008, .003).box('beyaz', .085, .085, .01, .1, .32, .008, .003); } { const o = F(2836, -330, 90); o.box('beyaz', .36, .48, .06, 0, 1.45, .03, .006).box('siyah', .2, .06, .004, 0, 1.76, .061, 0); for (const i of [-1, 0, 1]) o.cyl('siyah', .005, .3 + i * .05, .4 + i * .05, 1.4 - i * .05, .02, .005, 6); }
  { const m = S(2905, -60, 'mob'); m.cyl('beyaz', .14, .34, 0, 0, 0, .15, 24).cyl('metal', .152, .012, 0, .34, 0, .152, 24).cyl('beyaz', .14, .34, .36, 0, .02, .15, 24).cyl('metal', .152, .012, .36, .34, .02, .152, 24).cyl('beyaz', .12, .26, .16, .354, 0, .13, 24).box('keten', .7, .02, .5, .95, 0, -.05, .003); }
  { const L = S(2850, -150, 'mob', 90), q = .11; for (const s of [-1, 1]) L.box('metal', .03, 2.0, .06, s * .2, 0, .16, .004, 0, -q); for (let i = 0; i < 6; i++) L.box('metal', .38, .025, .06, 0, .28 + i * .29, .15 - i * .0, .003); }
}
// açık duran camlı balkon kapısı: kasa ve dışarı katlanmış kanat
function camKapi(G, b) { const { c, u, w } = eksen(b.r), rot = -Math.atan2(u[1], u[0]) * 180 / Math.PI, o = new Obj(G, 'shell', c[0], c[1], rot, true), F = 'dograma', h = b.y1; for (const s of [-1, 1]) o.box(F, .055, h, .075, s * (w / 2 - .0275), 0, 0, .004); o.box(F, w, .055, .075, 0, h - .055, 0, .004).box(F, w, .02, .075, 0, 0, 0, .002);
  const yz = b.yon[0], a = new Obj(G, 'shell', c[0] + yz * (.1 + .42), c[1] - w / 2 + .07, 0, true); for (const s of [-1, 1]) a.box(F, .06, h - .1, .04, s * .37, .04, 0, .004); a.box(F, .8, .06, .04, 0, .04, 0, .004).box(F, .8, .06, .04, 0, h - .12, 0, .004); G.add('cam|cam', new THREE.PlaneGeometry(.68, h - .22), a.m.clone().multiply(new THREE.Matrix4().makeTranslation(0, h / 2 - .01, 0))); a.box('metal', .012, .14, .03, yz * .35, 1.0, .03, .003); }
export function parapet(G, l, r, h, sec = () => true, y = 0) { for (let i = 0; i < r.length - 1; i++) { const a = r[i], b = r[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; if (L < .02) continue; if (l === 'shell' && ((mx > -11.8 && mx < -6.5 && mz > .1 && mz < 4.6) || mx > -.36)) continue; const nx = -dz / L, nz = dx / L, o = new Obj(G, l, mx + nx * .08, mz + nz * .08, -Math.atan2(dz, dx) * 180 / Math.PI, true); o.box('cephe', L + (L > 1 ? 0 : .1), h, .16, 0, y, 0, .002).box('dograma', L + .06, .03, .22, 0, y + h, 0, .004); } }
/** k. kattan yukarı çıkan merdivenler */
export function merdivenler(k) { const G = new Geo(); for (const c of katlar[k].cikan) merdiven(G, 'merdiven', 0, P.KOT.kat, c.bas, c.ic); return G; }
/** Üst örtü: 2. girişin damı ve iki alçak merdiven/asansör kulesi (kalıp planında 3,60 m; kullanıcının isteğiyle alçaltıldı, saçak ve kaplama temsilî) */
const KULE = [[615, 1135, H + .2], [2310, 2830, 2.4]];
export function cati() {
  const G = new Geo(), k1 = uni(close(mp(P.R(615, -430, 1135, 0)))), k2 = uni(close(mp(P.R(2310, -430, 2830, 0)))), b = sub(uni(close(mp(P.KATLAR[5].dis[1])), close(mp(P.KATLAR[5].balkon[0].dis))));
  // ince saçak plağı, altında gölge fugası; duvarlar düz beyaz. Dam kulesinin kapısı ve holü teras kulesininkiyle aynı görünür (temsilî: planda dama çıkan merdiven yok)
  const kapili = (p, y0, y1) => { const r = mp(P.R(2395, -430, 2495, -400)), ho = close(mp(P.R(2330, -400, 2590, -20))), kp = uni(close(r)), h = 2.1, [cx, cz] = P.m([2445, -415]), w = Math.abs(r[1][0] - r[0][0]), t = Math.abs(r[2][1] - r[1][1]);
    const s = (a, b) => (x, z) => [{ k: ic(x, z, [ho]) ? 'cati|boya_hol' : 'cati|cephe', y0: a, y1: b }]; G.yan(sub(p, ho, kp), s(y0, y1), .4); G.yan(kp, s(y0 + h, y1), .4); G.flat('cati|cephe', kp, y0 + h, -1, .4); G.flat('cati|granit', uni(ho, kp), y0 + .006, 1, .4); G.flat('cati|boya_hol', [ho], y1, -1, .4);
    const o = new Obj(G, 'cati', cx, cz, 0, true), M = 'kapi_koyu'; for (const q of [-1, 1]) { o.box(M, .045, h, t + .02, q * (w / 2 - .0225), y0, 0, .004); for (const z of [-1, 1]) o.box(M, .075, h + .075, .014, q * (w / 2 + .02), y0, z * (t / 2 + .006), .004); }
    o.box(M, w - .08, .045, t + .02, 0, y0 + h - .045, 0, .004); for (const z of [-1, 1]) o.box(M, w + .1, .075, .014, 0, y0 + h, z * (t / 2 + .006), .004); o.box('mermer', w, .012, t + .01, 0, y0 - .002, 0, .002);
    o.box(M, .045, h - .06, w - .1, w / 2 - .02, y0 + .012, t / 2 + (w - .1) / 2 + .02, .004).box('metal', .05, .02, .12, w / 2 - .06, y0 + 1.02, t / 2 + w - .22, .004); // içeri açık kanat
    for (const y of [.12, .95]) o.box('siyah', 1.3, .04, .04, .35, y0 + y, 1.6, .004); for (let j = 0; j < 12; j++) o.box('siyah', .014, .83, .014, -.28 + j * .115, y0 + .12, 1.6, .002); o.cyl('isik', .13, .02, .1, y1 - .022, 1.5, .13, 20); };
  const kul = (i, taban, y0) => { const [x0, x1, h] = KULE[i], y1 = taban + h, S = 16, F = 3, p = [k1, k2][i], sac = uni(close(mp(P.R(x0 - S, -430 - S, x1 + S, S)))), fug = uni(close(mp(P.R(x0 + F, -430 + F, x1 - F, -F))));
    if (i) kapili(p, y0, y1 - .17); else G.yan(p, () => [{ k: 'cati|cephe', y0, y1: y1 - .17 }], .5); G.flat('cati|cephe', sub(p, fug), y1 - .17, 1, .5); G.yan(fug, () => [{ k: 'cati|dograma', y0: y1 - .17, y1: y1 - .11 }], .5);
    G.flat('cati|cephe_alt', sub(sac, fug), y1 - .11, -1, .4); G.yan(sac, () => [{ k: 'cati|cephe', y0: y1 - .11, y1: y1 - .02 }, { k: 'cati|dograma', y0: y1 - .02, y1 }], .4); G.flat('cati|teras', sac, y1, 1, .6); };
  const y = P.kot(5) + P.KOT.kat; G.yan(b, () => [{ k: 'cati|bant', y0: y - D, y1: y + .02 }], .5); G.flat('cati|teras', sub(b, k2), y + .02, 1, .5); G.flat('cati|cephe_alt', sub(b, katlar[5].zarf), y - D, -1, .5); parapet(G, 'cati', b[0][0], .5, undefined, y + .02); kul(1, y + .02, y);
  kul(0, P.kot(5), P.kot(5) + H); G.flat('cati|tavan', uni(close(cekirdek[0].delik)), P.kot(5) + H, -1, .5); G.flat('cati|tavan', uni(close(cekirdek[1].delik)), y - D, -1, .5);
  return G;
}
const y3 = v => Math.round(v * 1000) / 1000, y2 = a => a.map(q => q.map(y3)), my = a => a.map(p => p.map(y2));
export function plan2D(k, iz) {
  const q = katlar[k], kapsa = (r, d) => { const { c, u, w, t } = eksen(r), n = [-u[1], u[0]]; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c[0] + u[0] * a * w / 2 + n[0] * b * (t / 2 + d), c[1] + u[1] * a * w / 2 + n[1] * b * (t / 2 + d)]); };
  const engel = sub(q.zarf, ...q.odalar.map(o => o.net), ...q.kapilar.filter(b => b.tip !== 'asansor').map(b => close(kapsa(b.r, .01)))), rk = a => a.map(([x0, z0, x1, z1]) => y2(mp(P.R(x0, z0, x1, z1))));
  return { odalar: [...q.odalar, ...q.balkonlar].map(o => ({ id: o.id, daire: o.daire ?? null, giris: o.giris ?? null, ad: o.ad, temsili: o.temsili ?? 0, etiket: o.etiket ?? null, olculen: +o.alan.toFixed(2), p: y2(o.tip === 'otopark' ? o.p : o.p) })), duvar: my(q.duvar), engel: my(engel),
    kapilar: q.kapilar.map(b => { const e = eksen(b.r); return { id: b.id, tip: b.tip, y: b.y1, r: y2(b.r), c: e.c.map(y3), u: e.u.map(y3), w: y3(e.w), t: y3(e.t), mentese: b.mentese, ac: b.ac, sabit: b.tip === 'surme' ? b.sabit : undefined }; }), pencereler: q.pencereler.map(b => y2(b.r)), kolon: q.kol.map(y2),
    korkuluk: [...hatlar(q).map(y2), ...q.balkonlar.filter(b => b.tip).map(b => y2(b.tip === 'otopark' ? [b.p[0], b.p[1]] : [...b.p, b.p[0]]))], ayakSabit: rk(iz.sabit), ayakMob: rk(iz.mob) };
}
export const merdivenVeri = cekirdek.map(c => ({ alt: c.alt, ust: c.ust, delik: y2(c.delik), basamak: c.bas.map(y2), ic: y2(c.ic) }));
export const daireAlani = Object.fromEntries(Object.entries(P.DAIRELER).map(([d, [k, p]]) => [d, { kat: k, p: y2(mp(p)) }]));
