// İnce ayrıntılar: priz/anahtar, klima, banyo ve mutfak aksesuarları, lambader... (hepsi temsili)
import * as THREE from 'three'; import { S } from './plan.mjs'; import { Obj, dal, bardak } from './mobilya.mjs';
export function detay(G, { kapilar, eksen, odaBul, icinde, duvar }) {
  const F = (x, z, r) => new Obj(G, 'sabit', x, z, r), O = (x, z, r) => new Obj(G, 'mob', x, z, r);
  anahtar(G, { kapilar, eksen, odaBul, icinde, duvar });
  const priz = (x, z, r, y = .3) => { const o = F(x, z, r); o.box('beyaz', .082, .082, .009, 0, y, .004, .003).cyl('kasa', .022, .004, 0, y + .041, .009, .022, 16, Math.PI / 2); };
  for (const p of [[705, 215, 90], [705, 350, 90], [430, 70, -90], [430, 300, -90], [140, 60, 90], [695, 95, -90], [1075, 455, -90], [40, 985, 0], [205, 985, 0], [525, 935, 90], [340, 385, 0]]) priz(...p);
  for (const x of [830, 960]) priz(x, 774.5, 180, 1.08); for (const z of [1090, 1148]) priz(514.5, z, -90, 1.0);
  // salon ve yatak odalarında klima iç ünitesi, balkonda dış ünite
  for (const [x, z, r] of [[1075, 520, -90], [240, 374.5, 180], [500, 20.5, 0], [122, 985.5, 0], [690, 795.5, 0]]) klima(F(x, z, r));
  for (const [x, z, r] of [[1095.5, 303, 90], [58, 1345.5, 0]]) { disUnite(new Obj(G, 'dis', x, z, r)); }
  // banyolar: havluluk, kâğıtlık, paspas
  havlu(F(170, 534.5, 180)); havlu(F(150, 825.5, 0));
  for (const [x, z, r] of [[196, 385.5, 0], [106, 974.5, 180]]) { const o = F(x, z, r); o.box('dograma', .13, .012, .05, 0, .78, .03, .002).cyl('keten', .05, .1, 0, .72, .06, .05, 18, 0, Math.PI / 2); }
  for (const [x, z, r] of [[258, 409, 0], [236, 951, 180]]) { const o = F(x, z, r), k = O(x, z, r); k.lathe('battaniye', [[0, 0], [.032, 0], [.032, .11], [.012, .125], [.012, .15], [0, .15]], .27, .86, -.08, 16); bardak(k, -.27, .86, -.1); k.box('yastik', .008, .15, .008, -.265, .87, -.1, .001, 0, 0, .18).box('dolap', .008, .15, .008, -.277, .87, -.097, .001, 0, .1, -.14); o.box('dograma', .625, .012, .03, 0, 1.108, -.215, .002).box('dograma', .625, .012, .03, 0, 1.92, -.215, .002); }
  O(150, 480, 0).box('hali', .7, .012, .42, 0, .002, 0, .004); O(128, 890, 90).box('hali', .6, .012, .4, 0, .002, 0, .004);
  // mutfak tezgâhı: su ısıtıcı, kesme tahtası, bıçaklık, meyve, baharat
  { const c = 905, X = v => (c - v) / S; tez(O(c, 745, 180), X(925)); tez(O(765, 665, 90), null, .2, -.2); } { const c = 1190, X = v => (v - c) / S; tez(O(485, c, -90), X(1080)); }
  // lambaderler
  for (const [x, z] of [[1052, 232], [238, 1008]]) O(x, z).cyl('celik_koyu', .14, .02, 0, 0, 0, .14, 28).cyl('celik_koyu', .011, 1.45, 0, .02, 0).cyl('abajur', .19, .27, 0, 1.42, 0, .15, 28);
  // kat holü: paspas, asansör paneli, duman dedektörü
  F(423, 582, 0).box('kumas_koyu', .7, .014, .42, 0, .002, 0, .004); F(445, 780, 0).box('kumas_koyu', .7, .014, .42, 0, .002, 0, .004);
  { const o = F(505, 737, -90); o.box('metal', .09, .2, .012, 0, 1.0, .006, .003).cyl('isik', .014, .006, 0, 1.13, .014, .014, 16, Math.PI / 2).cyl('celik_koyu', .014, .006, 0, 1.07, .014, .014, 16, Math.PI / 2); }
  { const o = F(505, 665, -90); o.box('ekran', .24, .075, .015, 0, 2.27, .008, .003).box('isik', .05, .035, .004, 0, 2.29, .017, 0); }
  for (const [x, z] of [[340, 260], [880, 420], [250, 1160], [470, 460]]) F(x, z).cyl('beyaz', .05, .03, 0, 2.62, 0, .06, 22);
}

/** Kapı kolu tarafındaki duvara ışık anahtarı */
export function anahtar(G, { kapilar, eksen, odaBul, icinde, duvar }) {
  // kapı kolu tarafına ışık anahtarı (duvar uygunsa)
  for (const k of kapilar) if (k.tip === 'ic' || k.tip === 'giris') {
    const { c, u, w, t } = eksen(k.r), yon = k.mentese?.[1] === '+' ? -1 : 1, n = [-u[1], u[0]];
    for (const s of [-1, 1]) for (const y of [yon, -yon]) { const e = y * (w / 2 + .16), wx = c[0] + u[0] * e, wz = c[1] + u[1] * e, on = [wx + n[0] * s * (t / 2 + .05), wz + n[1] * s * (t / 2 + .05)]; if (!odaBul(...on) || !icinde(wx, wz, duvar)) continue;
      const o = new Obj(G, 'sabit', wx + n[0] * s * t / 2, wz + n[1] * s * t / 2, Math.atan2(n[0] * s, n[1] * s) * 180 / Math.PI, true); o.box('beyaz', .082, .082, .009, 0, 1.06, .004, .003).box('kasa', .056, .056, .006, 0, 1.073, .009, .002); break; }
  }
}
export const klima = o => { o.box('beyaz', .84, .27, .19, 0, 2.31, .1, .035).box('celik_koyu', .74, .02, .01, 0, 2.335, .192, .002).box('kasa', .76, .055, .012, 0, 2.36, .194, .003); };
export const disUnite = o => { o.box('beyaz', .8, .54, .27, 0, .1, .18, .02).cyl('celik_koyu', .2, .012, -.12, .37, .318, .2, 28, Math.PI / 2).cyl('metal', .045, .014, -.12, .37, .322, .045, 16, Math.PI / 2); for (const s of [-1, 1]) o.box('celik_koyu', .05, .1, .25, s * .3, 0, .18, .004); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; o.box('metal', .39, .004, .004, -.12, .368, .327, 0, 0, 0, a); } };
export const havlu = (o, y = 1.15) => { o.box('dograma', .56, .014, .014, 0, y, .07, .004); for (const s of [-1, 1]) o.box('dograma', .014, .014, .07, s * .27, y, .035, .002); o.box('keten', .36, .5, .022, -.04, y - .48, .078, .01).box('battaniye', .2, .32, .014, .02, y - .305, .094, .006); };
export const tez = (o, a, b, c) => {
    if (a !== null) o.lathe('metal', [[0, 0], [.075, 0], [.08, .02], [.06, .17], [.045, .19], [0, .2]], a, .897, -.08, 24).box('siyah', .02, .13, .025, a + .1, .94, -.08, .008).cyl('siyah', .012, .02, a, 1.095, -.08);
    if (b === undefined) return;
    o.box('ahsap', .3, .4, .018, b, .9, -.262, .008, 0, -.1).box('ahsap_panel', .22, .3, .016, b + .13, .9, -.24, .008, 0, -.12);
    o.lathe('seramik_vazo', [[0, .0], [.06, .004], [.13, .06], [.14, .08], [.13, .078], [.055, .014], [0, .012]], c, .897, .02, 26); for (const [x, z, r, m] of [[-.05, 0, .038, 'yastik'], [.04, .04, .036, 'yastik'], [.02, -.05, .037, 'yaprak'], [0, .01, .036, 'yastik']]) { const g = new THREE.SphereGeometry(r, 14, 10); o.put(m, g, c + x, .955 + (x === 0 ? .04 : 0), .02 + z); }
    for (let i = 0; i < 4; i++) o.cyl('seramik_vazo', .025, .08, b - .28 - i * .065, .897, -.23, .025, 14).cyl('ahsap', .026, .015, b - .28 - i * .065, .977, -.23, .026, 14);
  };
