// Kullanım: node model/saricalar/build.mjs [ic|cevre|veri] [--hizli] → public/model/saricalar/* + data/saricalar.json
import fs from 'node:fs'; import * as P from './plan.mjs'; import { yerIzgara, yerYaz } from './yer.mjs'; import { Geo } from '../geo.mjs'; import { TABLOLAR } from '../mobilya.mjs'; import { pisir, yaz, hazir, opak, dy, yukYaz, makiYaz } from '../pisir.mjs';
import { kat, merdivenler, cati, plan2D, merdivenVeri, daireAlani } from './kat.mjs'; import { KALE, NEHIRB, SEHIR, UZAKYOL, cevre, yuk, komsular, agaclar, MAKI, OT, CAMLAR, YOLLAR, LAMBA_S, LAMBA_U, PARK_EDEN, DENIZ, TABELA } from './cevre.mjs';
const hizli = process.argv.includes('--hizli'), is = process.argv.find(a => ['ic', 'cevre', 'veri'].includes(a)), KL = 'public/model/saricalar', NV = hizli ? 24 : 144;
// Bütün katlar mutlak kotta, malzeme başına ayrı düğüm: ad `katman|malzeme#kat`; çalışma anında tek ağda birleşir ve kat aralığı çizilir.
const kaldir = (G, k) => { const y = P.kot(k), l = hazir(G); for (const b of l) { for (let i = 1; i < b.p.length; i += 3) b.p[i] += y; b.key += '#' + k; } return l; };
const plan = [], K = [], lamba = [];
for (let k = 1; k <= 5; k++) { const { G, iz } = kat(k); const isik = G.b.get('sabit|isik'); K.push(...kaldir(G, k), ...kaldir(merdivenler(k), k)); plan.push(plan2D(k, iz)); if (isik) { const gor = []; for (let i = 0; i < isik.p.length; i += 3) { const [x, y, z] = [isik.p[i], isik.p[i + 1], isik.p[i + 2]]; if (y - P.kot(k) > 2.55 && !gor.some(q => Math.hypot(q[0] - x, q[1] - z) < .5)) { gor.push([x, z]); } } for (const o of P.KATLAR[k].oda) void o; for (const [x, z] of gor) lamba.push([x, P.kot(k) + 2.5, z, 1.9, 9]); } }
const C = hazir(cati()), E = hazir(cevre()), yerel = b => { for (let i = 0; i < b.p.length; i += 3) if (Math.abs(b.p[i]) < 60 && Math.abs(b.p[i + 2]) < 60) return true; return false; };
fs.mkdirSync(KL, { recursive: true }); fs.writeFileSync(KL + '/cam.bin', new Uint8Array(new Float32Array(CAMLAR).buffer)); fs.writeFileSync(KL + '/ot.bin', new Uint8Array(new Float32Array(OT.flat()).buffer)); makiYaz(MAKI, KL + '/maki.bin');
fs.writeFileSync(KL + '/sehir.bin', new Uint8Array(new Int16Array(SEHIR.flatMap(([x, z, w, d, a, n, y, pay]) => [x * 9, y * 40, z * 9, w * 50, d * 50, Math.atan2(Math.sin(a), Math.cos(a)) * 10000, n + 10 * Math.min(300, Math.ceil(pay * 10))].map(Math.round))).buffer));
fs.writeFileSync(KL + '/nehir.bin', new Uint8Array(new Int16Array(NEHIRB.map(v => Math.round(v))).buffer));
{ const k = new Int16Array(UZAKYOL.kose.map(v => Math.round(v))), d = new Uint32Array(UZAKYOL.dizi), b = new Uint8Array(8 + d.byteLength + k.byteLength); new Uint32Array(b.buffer, 0, 2).set([d.length, k.length / 6]); b.set(new Uint8Array(d.buffer), 8); b.set(new Uint8Array(k.buffer), 8 + d.byteLength); fs.writeFileSync(KL + '/yol.bin', b); console.log('uzak yol', d.length / 3, 'üçgen', (b.length / 1e3 | 0) + ' KB'); }
{ const G = P.GECIT ?? [[.2, -5.2, 1.7, -3.9], [18.1, 2.6, 20, 4.1]]; yerYaz(yerIzgara(E, K.filter(b => !b.kt.endsWith('mob')), { agaclar, lamba: [...LAMBA_S, ...LAMBA_U], park: PARK_EDEN, gecit: G }), KL + '/yer.bin'); }
yukYaz([...E, ...K.filter(b => b.kt === 'shell'), ...C], 'model/saricalar/arazi.json', KL + '/yuk.bin');
const r3 = v => Math.round(v * 1000) / 1000;
fs.writeFileSync('data/saricalar.json', JSON.stringify({ kot: P.KOT, katlar: plan, katAd: P.KATLAR.map(k => k?.ad ?? null), merdiven: merdivenVeri, daireAlani, parsel: P.PARSEL.map(P.m).map(p => p.map(r3)), agaclar, yollar: YOLLAR(), parkEden: PARK_EDEN, tablolar: TABLOLAR, lambaU: LAMBA_U, deniz: DENIZ, kale: KALE.map(r3), komsu: komsular(), tabela: TABELA, lambaS: LAMBA_S.map(([x, z], i) => [r3(x + (i > 1 ? 1 : 0)), r3(yuk(x, z) + 5.3), r3(z + (i > 1 ? 0 : 1))]) }));
const mob = K.filter(b => b.kt.endsWith('mob')), kabuk = K.filter(b => !b.kt.endsWith('mob')), cevreYakin = dy(opak(E.filter(yerel)), 0), ustu = dy(opak(C), 0);
if (!is || is === 'ic') {
  const d1 = await pisir(K, [...dy(opak(K), 0), ...ustu, ...cevreYakin], lamba, 4, NV), d2 = await pisir(kabuk, [...dy(opak(kabuk), 0), ...ustu, ...cevreYakin], lamba, 4, NV);
  await yaz('mobilya', mob, d1, KL, true); await yaz('kat', kabuk, b => [...d1(b), ...d2(b)], KL, true);
}
if (!is || is === 'cevre') {
  const tl = [...LAMBA_S.map(([x, z], i) => [x + (i > 1), yuk(x, z) + 5.2, z + (i < 2), 14, 30]), [-6, .3, -3, 2.4, 10], [1, 3, -5, 2.2, 9], [18.6, 6.5, 3, 2.4, 9], [6.2, 15, -.4, 7, 8]], govde = dy(opak(K.filter(b => b.kt === 'shell' || b.kt === 'tavan')), 0);
  const dz = await pisir([...E, ...C], [...dy(opak(E), 0), ...govde, ...ustu], tl, 3, hizli ? 24 : 64); await yaz('cevre', E, dz, KL); await yaz('cati', C, dz, KL);
}
void Geo; console.log('lamba', lamba.length);
