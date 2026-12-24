// Kullanım: npm run model → public/model/*.glb + data/plan.json
// Işık pişirme: her köşe için gökyüzü ve lamba ışığı + sekmeler (radyosite) hesaplanır.
import fs from 'node:fs'; import os from 'node:os'; import { Worker } from 'node:worker_threads'; import * as THREE from 'three';
import { Document, NodeIO } from '@gltf-transform/core'; import { quantize, reorder } from '@gltf-transform/functions'; import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions'; import { MeshoptEncoder } from 'meshoptimizer';
import * as P from './plan.mjs'; import { Geo } from './geo.mjs'; import { kat, merdiven, lambalar, plan2D, rk } from './kat.mjs'; import { zemin, teras, cevre, agaclar, MAKI, OT, CAMLAR, YOLLAR, LAMBA_Z, LAMBA_S, LAMBA_U, PARK_EDEN, yuk, DENIZ, zeminEngel, BAHCE, komsular } from './cevre.mjs'; import { AYAK_SABIT, AYAK_MOB, AYAK_KOSE, TABLOLAR } from './mobilya.mjs';
// Seçenekler: --hizli (taslak kalite), ic (yalnız daire), cevre (yalnız dış)
const hizli = process.argv.includes('--hizli'), is = process.argv.find(a => ['ic', 'cevre', 'maki'].includes(a)), NV = hizli ? 24 : 160, ISCI = Math.max(1, Math.min(8, os.availableParallelism()));
const ALB = { parke: .45, boya: .85, boya_hol: .78, tavan: .88, seramik: .6, seramik_duvar: .75, seramik_koyu: .4, dolap: .75, beyaz: .85, hali: .6, cephe_koyu: .15, cephe_ahsap: .35, siyah: .03, asfalt: .12, arazi: .25, cim: .2, metal_kabin: .6, kumas: .5, keten: .8, nevresim: .7, kilit: .45, kaldirim: .4, komsu: .75, bahce: .85 };
const SAYDAM = ['cam', 'cam_korkuluk', 'perde', 'yaprak', 'isik'];

// komsu~<renk>~<tip>@<dilim>: doğrusal renk, tip/8 ve yansıtma payı
const RL = ad => { const [, h, t] = ad.split('~'), c = [0, 2, 4].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2); return [...c, Math.min(.8, (c[0] + c[1] + c[2]) / 3), parseInt(t) / 8]; };
async function pisir(parca, engel, lamba, sek = 4, N = NV) { // parca: [Geo bucket], engel: [{b,dy}]
  let nv = 0; const bas = new Map(); const kayit = b => { if (!bas.has(b)) { bas.set(b, nv); nv += b.p.length / 3; } return bas.get(b); }; parca.forEach(kayit); engel.forEach(e => kayit(e.b));
  const pos = [], idx = [], src = []; for (const { b, dy } of engel) { const o = src.length, s = bas.get(b); for (let i = 0; i < b.p.length; i += 3) { pos.push(b.p[i], b.p[i + 1] + dy, b.p[i + 2]); src.push(s + i / 3); } for (const i of b.i) idx.push(i + o); }
  const F = (T, n) => new T(new SharedArrayBuffer(n * 4)), pay = (T, a) => { const r = F(T, a.length); r.set(a); return r; };
  const gok = F(Float32Array, nv), lam = F(Float32Array, nv), org = F(Float32Array, nv * 3), nor = F(Float32Array, nv * 3), hit = F(Int32Array, nv * N), alb = new Float32Array(nv).fill(.5), n = new THREE.Vector3(), o = new THREE.Vector3(), ins = new THREE.Vector3();
  for (const [b, s] of bas) for (let i = 0, c = b.p.length / 3; i < c; i++) { const v = s + i; alb[v] = ALB[b.ad] ?? (b.ad.startsWith('komsu~') ? RL(b.ad)[3] : .4); n.fromArray(b.n, i * 3).normalize(); ins.fromArray(b.ins, i * 3); ins.addScaledVector(n, -ins.dot(n)); if (ins.lengthSq() > 1e-10) ins.clampLength(0, .025); o.fromArray(b.p, i * 3).addScaledVector(n, .02).add(ins); o.toArray(org, v * 3); n.toArray(nor, v * 3); }
  const ortak = { pos: pay(Float32Array, pos), idx: pay(Uint32Array, idx), src: pay(Uint32Array, src), org, nor, gok, lam, hit, lamba, N, adet: ISCI };
  await Promise.all(Array.from({ length: ISCI }, (_, no) => new Promise((ok, hata) => { const w = new Worker(new URL('./isin.mjs', import.meta.url), { workerData: { ...ortak, no } }); w.on('message', ok); w.on('error', hata); })));
  const G0 = gok.slice(), L0 = lam.slice(); let g1 = gok.slice(), l1 = lam.slice();
  for (let s = 0; s < sek; s++) { const g2 = G0.slice(), l2 = L0.slice(); for (let v = 0; v < nv; v++) { let a = 0, b = 0; for (let k = 0; k < N; k++) { const h = hit[v * N + k]; if (h >= 0) { a += g1[h] * alb[h]; b += l1[h] * alb[h]; } } g2[v] += a / N; l2[v] += b / N; } g1 = g2; l1 = l2; }
  return b => { const s = bas.get(b), c = b.p.length / 3; return [g1.subarray(s, s + c), l1.subarray(s, s + c)]; };
}
const hazir = G => { for (const [k, b] of G.b) { [b.kt, b.ad] = k.split('|'); b.key = k; } return [...G.b.values()].filter(b => b.i.length); };
const opak = l => l.filter(b => !SAYDAM.includes(b.ad) && !b.ad.endsWith('_x') && b.kt !== 'kesit'), dy = (l, y) => l.map(b => ({ b, dy: y }));
export async function sikistir(doc, yol, konum, normal) { await MeshoptEncoder.ready; doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE }); await doc.transform(reorder({ encoder: MeshoptEncoder, target: 'performance' }), quantize({ quantizePosition: konum, quantizeNormal: normal })); await new NodeIO().registerExtensions([KHRMeshQuantization, EXTMeshoptCompression]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).write(yol, doc); }
async function yaz(ad, liste, bake) {
  const doc = new Document(), buf = doc.createBuffer(), sc = doc.createScene(); let tri = 0, ver = 0;
  // aynı dilimdeki bina parçaları tek ağda birleşir; renk ve yüzey tipi köşede (_RENK) taşınır
  const grup = new Map(); for (const b of liste) { const m = b.ad.match(/^komsu~.*@(\d+)/), k = m ? 'cevre|komsu@' + m[1] : b.key.replace(/_x$/, ''), g = grup.get(m ? k : b.key) ?? { ad: k, l: [] }; g.l.push(b); grup.set(m ? k : b.key, g); }
  for (const { ad: isim, l } of grup.values()) { const c = l.reduce((t, b) => t + b.p.length / 3, 0), a = new Uint8Array(c * 4), P = new Float32Array(c * 3), N = new Float32Array(c * 3), R = isim.includes('@') ? new Uint8Array(c * 4) : null, I = []; let o = 0; const e = (v, s) => Math.max(0, Math.min(255, Math.round(255 * Math.sqrt(v / s))));
    for (const b of l) { const n = b.p.length / 3, [g, l1, g2, l2] = bake(b); P.set(b.p, o * 3); N.set(b.n, o * 3); for (const i of b.i) I.push(i + o); for (let i = 0; i < n; i++) a.set([e(g[i], 1), e(l1[i], 2), e((g2 || g)[i], 1), e((l2 || l1)[i], 2)], (o + i) * 4); if (R) { const q = RL(b.ad), w = [e(q[0], 1), e(q[1], 1), e(q[2], 1), Math.round(q[4] * 255)]; for (let i = 0; i < n; i++) R.set(w, (o + i) * 4); } o += n; }
    const ac = (t, arr, norm = false) => doc.createAccessor().setType(t).setArray(arr).setNormalized(norm).setBuffer(buf), pr = doc.createPrimitive().setAttribute('POSITION', ac('VEC3', P)).setAttribute('NORMAL', ac('VEC3', N)).setAttribute('_BAKE', ac('VEC4', a, true)).setIndices(ac('SCALAR', c > 65535 ? new Uint32Array(I) : new Uint16Array(I))); if (R) pr.setAttribute('_RENK', ac('VEC4', R, true));
    sc.addChild(doc.createNode(isim).setMesh(doc.createMesh(isim).addPrimitive(pr))); tri += I.length / 3; ver += c; }
  await sikistir(doc, `public/model/${ad}.glb`, ad === 'cevre' ? 16 : 14, 8);
  console.log(ad.padEnd(8), (tri | 0) + ' üçgen', ver + ' köşe', (fs.statSync(`public/model/${ad}.glb`).size / 1024 | 0) + ' KB', ((Date.now() - T) / 1000 | 0) + ' sn');
}
const T = Date.now(); fs.mkdirSync('public/model', { recursive: true }); fs.mkdirSync('data', { recursive: true });
const K = hazir(kat()), mg = new Geo(); merdiven(mg, 'merdiven', 0, P.KOT.kat); const M = hazir(mg), Z = hazir(zemin()), C = hazir(teras()), E = hazir(cevre());
fs.writeFileSync('public/model/cam.bin', new Uint8Array(new Float32Array(CAMLAR).buffer)); fs.writeFileSync('public/model/ot.bin', new Uint8Array(new Float32Array(OT.flat()).buffer));
// uçuş için yükseklik tablosu (src/Ucus.tsx): 5 m ızgara ±1100 m (arazi + bina, uint8 m+45), ardından 55 m ızgara ±3630 m (int16 m)
{ const n = 441, u = new Float32Array(n * n).fill(-44); for (const { p, i } of E) for (let t = 0; t < i.length; t += 3) { const [a, b, c] = [i[t] * 3, i[t + 1] * 3, i[t + 2] * 3]; if (Math.abs(p[a]) > 1150 || Math.abs(p[a + 2]) > 1150) continue; const m = Math.min(60, Math.ceil(Math.max(Math.hypot(p[b] - p[a], p[b + 2] - p[a + 2]), Math.hypot(p[c] - p[a], p[c + 2] - p[a + 2]), Math.hypot(p[c] - p[b], p[c + 2] - p[b + 2])) / 2.5) + 1); for (let j = 0; j <= m; j++) for (let k = 0; k <= m - j; k++) { const f = j / m, g = k / m, x = Math.round((p[a] + (p[b] - p[a]) * f + (p[c] - p[a]) * g) / 5) + 220, z = Math.round((p[a + 2] + (p[b + 2] - p[a + 2]) * f + (p[c + 2] - p[a + 2]) * g) / 5) + 220; if (x < 0 || z < 0 || x >= n || z >= n) continue; const y = p[a + 1] + (p[b + 1] - p[a + 1]) * f + (p[c + 1] - p[a + 1]) * g; if (y > u[z * n + x]) u[z * n + x] = y; } }
  const kb = JSON.parse(fs.readFileSync('model/arazi.json')).kaba.h, b = Buffer.alloc(kb.length * 2 + n * n); kb.forEach((h, i) => b.writeInt16LE(Math.round(h), i * 2)); u.forEach((h, i) => b.writeUInt8(Math.max(0, Math.min(255, Math.ceil(h + 45))), kb.length * 2 + i)); fs.writeFileSync('public/model/yuk.bin', b); }
{ const b = Buffer.alloc(MAKI.length * 10), i8 = v => Math.max(-127, Math.min(127, Math.round(v * 127))); MAKI.forEach(([x, y, z, k, t, nx, nz], i) => { const o = i * 10; b.writeInt16LE(Math.round(x * 12), o); b.writeInt16LE(Math.round(y * 100), o + 2); b.writeInt16LE(Math.round(z * 12), o + 4); b.writeUInt8(Math.min(255, Math.round(k * 50)), o + 6); b.writeUInt8(t, o + 7); b.writeInt8(i8(nx), o + 8); b.writeInt8(i8(nz), o + 9); }); fs.writeFileSync('public/model/maki.bin', b); console.log('makî', MAKI.length); if (is === 'maki') process.exit(0); }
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
