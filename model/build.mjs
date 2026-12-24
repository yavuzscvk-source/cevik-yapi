// Kullanım: npm run model → public/model/*.glb + data/plan.json
// Işık pişirme: her köşe için gökyüzü ve lamba ışığı + sekmeler (radyosite) hesaplanır.
import fs from 'node:fs'; 
import { pisir as pisirN, yaz, hazir, opak, dy, yukYaz, makiYaz } from './pisir.mjs';
import * as P from './plan.mjs'; import { Geo } from './geo.mjs'; import { kat, merdiven, lambalar, plan2D, rk } from './kat.mjs'; import { zemin, teras, cevre, agaclar, MAKI, OT, CAMLAR, YOLLAR, LAMBA_Z, LAMBA_S, LAMBA_U, PARK_EDEN, yuk, DENIZ, zeminEngel, BAHCE, komsular } from './cevre.mjs'; import { AYAK_SABIT, AYAK_MOB, AYAK_KOSE, TABLOLAR } from './mobilya.mjs';
// Seçenekler: --hizli (taslak kalite), ic (yalnız daire), cevre (yalnız dış)
const hizli = process.argv.includes('--hizli'), is = process.argv.find(a => ['ic', 'cevre', 'maki'].includes(a)), NV = hizli ? 24 : 160;
const pisir = (a, b, c, sek = 4, n = NV) => pisirN(a, b, c, sek, n); fs.mkdirSync('public/model', { recursive: true }); fs.mkdirSync('data', { recursive: true });
const K = hazir(kat()), mg = new Geo(); merdiven(mg, 'merdiven', 0, P.KOT.kat); const M = hazir(mg), Z = hazir(zemin()), C = hazir(teras()), E = hazir(cevre());
fs.writeFileSync('public/model/cam.bin', new Uint8Array(new Float32Array(CAMLAR).buffer)); fs.writeFileSync('public/model/ot.bin', new Uint8Array(new Float32Array(OT.flat()).buffer));
// uçuş için yükseklik tablosu (src/Ucus.tsx): 5 m ızgara ±1100 m (arazi + bina, uint8 m+45), ardından 55 m ızgara ±3630 m (int16 m)
yukYaz(E, 'model/arazi.json', 'public/model/yuk.bin'); makiYaz(MAKI, 'public/model/maki.bin'); console.log('makî', MAKI.length); if (is === 'maki') process.exit(0);
const kabuk = K.filter(b => !b.kt.endsWith('mob')), mob = K.filter(b => b.kt.endsWith('mob')), kap = [{ p: [-9, 0, -9], i: [] }];
const yerG = new Geo(); yerG.flat('yer|kilit', [[[[-40, -40], [40, -40], [40, 40], [-40, 40], [-40, -40]]]], -8.72, 1, 8); const yer = hazir(yerG);
const lk = lambalar.map(([x, z, g]) => [x, x > 4.7 || z > 6.5 ? 2.5 : 2.5, z, g * 1.9, 9]);
const kom = [...dy(opak(kabuk), 3), ...dy(opak(kabuk), -3), ...dy(opak(M), 0), ...dy(opak(M), -3), ...dy(yer, 0)];
if (is !== 'cevre') {
  const d1 = await pisir([...K, ...M], [...dy(opak(K), 0), ...kom], lk), d2 = await pisir([...kabuk, ...M], [...dy(opak(kabuk), 0), ...kom], lk);
  await yaz('mobilya', mob, d1); await yaz('kat', [...kabuk, ...M], b => [...d1(b), ...d2(b)]);
}
if (is !== 'ic') {
  const bina = [0, 1, 2, 3, 4].flatMap(k => dy(opak(K.filter(b => b.kt === 'shell' || b.kt === 'tavan')), P.KOT.ilk + 3 * k)), tl = [...LAMBA_Z.map(([x, z]) => [x, 2.2, z, 2.2, 14]), [-2.4, 2.2, -.8, 1.4, 6], [-2.95, 2.1, -14.3, .8, 6], [2.95, 2.1, -14.3, .8, 6], [-5.5, 1.6, -14.4, .9, 6], ...LAMBA_S.map(([x, z]) => [x, yuk(x, z) + 5.2, z - 1, 14, 30])];
  const dz = await pisir([...Z, ...E, ...C], [...dy(opak(Z), 0), ...dy(opak(E), 0), ...bina, ...dy(opak(C), P.KOT.ilk + 12)], tl, 3, hizli ? 24 : 64);
  await yaz('zemin', Z, dz); await yaz('cevre', E, dz);
  const ct = await pisir(C, [...dy(opak(C), 0), ...dy(yer, 0)], [], 1, 64); await yaz('cati', C, ct);
}
const r3 = v => Math.round(v * 1000) / 1000, pl = plan2D();
fs.writeFileSync('data/plan.json', JSON.stringify({ ...pl, zeminEngel: zeminEngel.map(p => p.map(r => r.map(q => q.map(r3)))), ayakSabit: rk(AYAK_SABIT), ayakMob: [...rk(AYAK_MOB), ...AYAK_KOSE.map(p => p.map(q => P.m(q).map(r3)))], agaclar, yollar: YOLLAR(), parkEden: PARK_EDEN, tablolar: TABLOLAR, lambaU: LAMBA_U, deniz: DENIZ, bahceYolu: { araclar: [[-15.7, 1.2, Math.PI / 2 + .02, 2, '#16304f'], [-13.1, 7.4, -Math.PI / 2, 0, '#8b9094']], y: Array.from({ length: 41 }, (_, i) => [i - 20, r3(yuk(-14, i - 20) + .05)]) }, bahce: BAHCE, komsu: komsular(), lambaS: LAMBA_S.map(([x, z]) => [r3(x), r3(yuk(x, z) + 5.3), r3(z - 1)]) }));
