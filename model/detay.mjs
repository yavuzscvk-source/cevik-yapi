// İnce ayrıntılar: priz/anahtar, klima, banyo ve mutfak aksesuarları, lambader... (hepsi temsili)
import * as THREE from 'three'; import { S } from './plan.mjs'; import { Obj, dal, bardak } from './mobilya.mjs';
export function detay(G, { kapilar, eksen, odaBul, icinde, duvar }) {
  const F = (x, z, r) => new Obj(G, 'sabit', x, z, r), O = (x, z, r) => new Obj(G, 'mob', x, z, r);
  // kapı kolu tarafına ışık anahtarı (duvar uygunsa)
  for (const k of kapilar) if (k.tip === 'ic' || k.tip === 'giris') {
    const { c, u, w, t } = eksen(k.r), yon = k.mentese?.[1] === '+' ? -1 : 1, n = [-u[1], u[0]];
    for (const s of [-1, 1]) for (const y of [yon, -yon]) { const e = y * (w / 2 + .16), wx = c[0] + u[0] * e, wz = c[1] + u[1] * e, on = [wx + n[0] * s * (t / 2 + .05), wz + n[1] * s * (t / 2 + .05)]; if (!odaBul(...on) || !icinde(wx, wz, duvar)) continue;
      const o = new Obj(G, 'sabit', wx + n[0] * s * t / 2, wz + n[1] * s * t / 2, Math.atan2(n[0] * s, n[1] * s) * 180 / Math.PI, true); o.box('beyaz', .082, .082, .009, 0, 1.06, .004, .003).box('kasa', .056, .056, .006, 0, 1.073, .009, .002); break; }
  }
  const priz = (x, z, r, y = .3) => { const o = F(x, z, r); o.box('beyaz', .082, .082, .009, 0, y, .004, .003).cyl('kasa', .022, .004, 0, y + .041, .009, .022, 16, Math.PI / 2); };
  for (const p of [[517.3, 575, 90], [328.9, 455 + 20, -90], [328.9, 660, -90], [508, 512, -90], [766, 760, -90], [41, 1290, 90], [386, 1372, -90], [396.5, 1030, 90], [309, 720.5, 0]]) priz(...p);
  for (const x of [640, 690]) priz(x, 981, 180, 1.08); for (const x of [120, 205]) priz(x, 1125.4, 0, 1.08);
  // salon ve yatak odalarında klima iç ünitesi, balkonda dış ünite
  for (const [x, z, r] of [[517.3, 660, 90], [190, 711, 180], [458, 711, 180], [41, 1346, 90], [560, 1198, 180]]) { const o = F(x, z, r); o.box('beyaz', .84, .27, .19, 0, 2.31, .1, .035).box('celik_koyu', .74, .02, .01, 0, 2.335, .192, .002).box('kasa', .76, .055, .012, 0, 2.36, .194, .003); }
  for (const [x, z, r] of [[781.2, 668, 90], [75, 1438.2, 0]]) { const o = F(x, z, r); o.box('beyaz', .8, .54, .27, 0, .1, .18, .02).cyl('celik_koyu', .2, .012, -.12, .37, .318, .2, 28, Math.PI / 2).cyl('metal', .045, .014, -.12, .37, .322, .045, 16, Math.PI / 2); for (const s of [-1, 1]) o.box('celik_koyu', .05, .1, .25, s * .3, 0, .18, .004); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; o.box('metal', .39, .004, .004, -.12, .368, .327, 0, 0, 0, a); } }
  // banyolar: duş camı, havluluk, kâğıtlık, paspas
  const cam = (o, w, h, y, z) => { const g = new THREE.BoxGeometry(w, h, .008); o.l = 'cam'; o.put('cam', g, 0, y + h / 2, z); o.l = 'sabit'; o.box('metal', w, .015, .014, 0, y + h, z, .002).box('metal', .014, h, .014, -w / 2, y, z, .002); };
  cam(F(105, 791, 90), .82, 1.42, .56, 0); cam(F(91, 1086, 90), .82, 1.42, .56, 0);
  const havlu = (o, y = 1.15) => { o.box('metal', .56, .014, .014, 0, y, .07, .004); for (const s of [-1, 1]) o.box('metal', .014, .014, .07, s * .27, y, .035, .002); o.box('keten', .36, .5, .022, -.04, y - .48, .078, .01).box('battaniye', .2, .32, .014, .02, y - .305, .094, .006); };
  havlu(F(190, 819.5, 180)); havlu(F(150, 1017, 0));
  for (const [x, z, r] of [[128, 720.3, 0], [104, 1116.3, 180]]) { const o = F(x, z, r); o.box('metal', .13, .012, .05, 0, .78, .03, .002).cyl('keten', .05, .1, 0, .72, .06, .05, 18, 0, Math.PI / 2); }
  for (const [x, z, r] of [[215, 736.5, 0], [197, 1100, 180]]) { const o = F(x, z, r), k = O(x, z, r); k.lathe('battaniye', [[0, 0], [.032, 0], [.032, .11], [.012, .125], [.012, .15], [0, .15]], .33, .86, -.08, 16); bardak(k, -.33, .86, -.1); k.box('yastik', .008, .15, .008, -.325, .87, -.1, .001, 0, 0, .18).box('dolap', .008, .15, .008, -.337, .87, -.097, .001, 0, .1, -.14); o.box('dograma', .925, .012, .03, 0, 1.108, -.215, .002).box('dograma', .925, .012, .03, 0, 1.92, -.215, .002); }
  O(140, 795, 0).box('hali', .75, .012, .42, 0, .002, 0, .004); O(150, 1050, 0).box('hali', .7, .012, .4, 0, .002, 0, .004);
  // mutfak tezgâhı: su ısıtıcı, kesme tahtası, bıçaklık, meyve, baharat
  const tez = (o, a, b, c) => {
    if (a !== null) o.lathe('metal', [[0, 0], [.075, 0], [.08, .02], [.06, .17], [.045, .19], [0, .2]], a, .897, -.08, 24).box('siyah', .02, .13, .025, a + .1, .94, -.08, .008).cyl('siyah', .012, .02, a, 1.095, -.08);
    if (b === undefined) return;
    o.box('ahsap', .3, .4, .018, b, .9, -.262, .008, 0, -.1).box('ahsap_panel', .22, .3, .016, b + .13, .9, -.24, .008, 0, -.12);
    o.lathe('seramik_vazo', [[0, .0], [.06, .004], [.13, .06], [.14, .08], [.13, .078], [.055, .014], [0, .012]], c, .897, .02, 26); for (const [x, z, r, m] of [[-.05, 0, .038, 'yastik'], [.04, .04, .036, 'yastik'], [.02, -.05, .037, 'yaprak'], [0, .01, .036, 'yastik']]) { const g = new THREE.SphereGeometry(r, 14, 10); o.put(m, g, c + x, .955 + (x === 0 ? .04 : 0), .02 + z); }
    for (let i = 0; i < 4; i++) o.cyl('seramik_vazo', .025, .08, b - .28 - i * .065, .897, -.23, .025, 14).cyl('ahsap', .026, .015, b - .28 - i * .065, .977, -.23, .026, 14);
  };
  { const c = (765.9 + 577.6) / 2, X = v => (c - v) / S; tez(O(c, 981.1 - .3 * S, 180), X(700)); tez(O(577.6 - .3 * S, 915, 90), null, .22, -.2); } { const c = 145, X = v => (v - c) / S; tez(O(c, 1125.3 + .3 * S, 0), X(125), X(228), X(222)); }
  // lambaderler
  for (const [x, z] of [[540, 530], [364, 1401]]) O(x, z).cyl('celik_koyu', .14, .02, 0, 0, 0, .14, 28).cyl('celik_koyu', .011, 1.45, 0, .02, 0).cyl('abajur', .19, .27, 0, 1.42, 0, .15, 28);
  // kat holü: paspas, asansör paneli, yangın dolabı, duman dedektörü
  F(340, 853, 0).box('kumas_koyu', .66, .014, .42, 0, .002, 0, .004); F(345, 985, 0).box('kumas_koyu', .66, .014, .4, 0, .002, 0, .004);
  { const o = F(380, 960, -90); o.box('metal', .09, .2, .012, 0, 1.0, .006, .003).cyl('isik', .014, .006, 0, 1.13, .014, .014, 16, Math.PI / 2).cyl('celik_koyu', .014, .006, 0, 1.07, .014, .014, 16, Math.PI / 2); }
  { const o = F(380, 919, -90); o.box('ekran', .24, .075, .015, 0, 2.27, .008, .003).box('isik', .05, .035, .004, 0, 2.29, .017, 0); }
  for (const [x, z] of [[250, 950], [640, 720], [215, 1300], [380, 770]]) F(x, z).cyl('beyaz', .05, .03, 0, 2.62, 0, .06, 22);
}
