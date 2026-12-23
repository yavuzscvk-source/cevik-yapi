// Kullanım: npm run model → public/model/*.glb + data/plan.json
// Işık pişirme: her köşe için gökyüzü ve lamba ışığı + sekmeler (radyosite) hesaplanır.
import fs from 'node:fs'; import os from 'node:os'; import { Worker } from 'node:worker_threads'; import * as THREE from 'three';
import { Document, NodeIO } from '@gltf-transform/core'; import { quantize } from '@gltf-transform/functions'; import { KHRMeshQuantization } from '@gltf-transform/extensions';
import * as P from './plan.mjs'; import { Geo } from './geo.mjs'; import { kat, merdiven, lambalar, plan2D, rk } from './kat.mjs'; import { zemin, teras, cevre, agaclar, MAKI, CAMLAR, YOLLAR, LAMBA_Z, LAMBA_S, yuk, DENIZ, zeminEngel } from './cevre.mjs'; import { AYAK_SABIT, AYAK_MOB, AYAK_KOSE } from './mobilya.mjs';
// Seçenekler: --hizli (taslak kalite), ic (yalnız daire), cevre (yalnız dış)
const hizli = process.argv.includes('--hizli'), is = process.argv.find(a => ['ic', 'cevre', 'maki'].includes(a)), NV = hizli ? 24 : 160, ISCI = Math.max(1, Math.min(8, os.availableParallelism()));
const ALB = { parke: .45, boya: .85, boya_hol: .78, tavan: .88, seramik: .6, seramik_duvar: .75, seramik_koyu: .4, dolap: .75, beyaz: .85, hali: .6, cephe_koyu: .15, cephe_ahsap: .35, siyah: .03, asfalt: .12, arazi: .25, cim: .2, metal_kabin: .6, kumas: .5, keten: .8, nevresim: .7, kilit: .45, komsu: .75 };
const SAYDAM = ['cam', 'cam_korkuluk', 'perde', 'yaprak', 'isik'];

async function pisir(parca, engel, lamba, sek = 4, N = NV) { // parca: [Geo bucket], engel: [{b,dy}]
  let nv = 0; const bas = new Map(); const kayit = b => { if (!bas.has(b)) { bas.set(b, nv); nv += b.p.length / 3; } return bas.get(b); }; parca.forEach(kayit); engel.forEach(e => kayit(e.b));
  const pos = [], idx = [], src = []; for (const { b, dy } of engel) { const o = src.length, s = bas.get(b); for (let i = 0; i < b.p.length; i += 3) { pos.push(b.p[i], b.p[i + 1] + dy, b.p[i + 2]); src.push(s + i / 3); } for (const i of b.i) idx.push(i + o); }
  const F = (T, n) => new T(new SharedArrayBuffer(n * 4)), pay = (T, a) => { const r = F(T, a.length); r.set(a); return r; };
  const gok = F(Float32Array, nv), lam = F(Float32Array, nv), org = F(Float32Array, nv * 3), nor = F(Float32Array, nv * 3), hit = F(Int32Array, nv * N), alb = new Float32Array(nv).fill(.5), n = new THREE.Vector3(), o = new THREE.Vector3(), ins = new THREE.Vector3();
  for (const [b, s] of bas) for (let i = 0, c = b.p.length / 3; i < c; i++) { const v = s + i; alb[v] = ALB[b.ad] ?? .4; n.fromArray(b.n, i * 3).normalize(); ins.fromArray(b.ins, i * 3); ins.addScaledVector(n, -ins.dot(n)); if (ins.lengthSq() > 1e-10) ins.clampLength(0, .025); o.fromArray(b.p, i * 3).addScaledVector(n, .02).add(ins); o.toArray(org, v * 3); n.toArray(nor, v * 3); }
  const ortak = { pos: pay(Float32Array, pos), idx: pay(Uint32Array, idx), src: pay(Uint32Array, src), org, nor, gok, lam, hit, lamba, N, adet: ISCI };
  await Promise.all(Array.from({ length: ISCI }, (_, no) => new Promise((ok, hata) => { const w = new Worker(new URL('./isin.mjs', import.meta.url), { workerData: { ...ortak, no } }); w.on('message', ok); w.on('error', hata); })));
  const G0 = gok.slice(), L0 = lam.slice(); let g1 = gok.slice(), l1 = lam.slice();
  for (let s = 0; s < sek; s++) { const g2 = G0.slice(), l2 = L0.slice(); for (let v = 0; v < nv; v++) { let a = 0, b = 0; for (let k = 0; k < N; k++) { const h = hit[v * N + k]; if (h >= 0) { a += g1[h] * alb[h]; b += l1[h] * alb[h]; } } g2[v] += a / N; l2[v] += b / N; } g1 = g2; l1 = l2; }
  return b => { const s = bas.get(b), c = b.p.length / 3; return [g1.subarray(s, s + c), l1.subarray(s, s + c)]; };
}
const hazir = G => { for (const [k, b] of G.b) { [b.kt, b.ad] = k.split('|'); b.key = k; } return [...G.b.values()].filter(b => b.i.length); };
const opak = l => l.filter(b => !SAYDAM.includes(b.ad) && !b.ad.endsWith('_x') && b.kt !== 'kesit'), dy = (l, y) => l.map(b => ({ b, dy: y }));
async function yaz(ad, liste, bake) {
  const doc = new Document(), buf = doc.createBuffer(), sc = doc.createScene(); let tri = 0, ver = 0;
  for (const b of liste) { const c = b.p.length / 3, a = new Uint8Array(c * 4), [g, l, g2, l2] = bake(b), e = (v, s) => Math.max(0, Math.min(255, Math.round(255 * Math.sqrt(v / s)))); for (let i = 0; i < c; i++) a.set([e(g[i], 1), e(l[i], 2), e((g2 || g)[i], 1), e((l2 || l)[i], 2)], i * 4);
    const ac = (t, arr, norm = false) => doc.createAccessor().setType(t).setArray(arr).setNormalized(norm).setBuffer(buf), pr = doc.createPrimitive().setAttribute('POSITION', ac('VEC3', new Float32Array(b.p))).setAttribute('NORMAL', ac('VEC3', new Float32Array(b.n))).setAttribute('_BAKE', ac('VEC4', a, true)).setIndices(ac('SCALAR', c > 65535 ? new Uint32Array(b.i) : new Uint16Array(b.i)));
    const isim = b.key.replace(/_x$/, ''); /* _x: gölge atmayan ince süs */ sc.addChild(doc.createNode(isim).setMesh(doc.createMesh(isim).addPrimitive(pr))); tri += b.i.length / 3; ver += c; }
  await doc.transform(quantize({ quantizePosition: ad === 'cevre' ? 16 : 14, quantizeNormal: 8 })); await new NodeIO().registerExtensions([KHRMeshQuantization]).write(`public/model/${ad}.glb`, doc);
  console.log(ad.padEnd(8), (tri | 0) + ' üçgen', ver + ' köşe', (fs.statSync(`public/model/${ad}.glb`).size / 1024 | 0) + ' KB', ((Date.now() - T) / 1000 | 0) + ' sn');
}
const T = Date.now(); fs.mkdirSync('public/model', { recursive: true }); fs.mkdirSync('data', { recursive: true });
const K = hazir(kat()), mg = new Geo(); merdiven(mg, 'merdiven', 0, P.KOT.kat); const M = hazir(mg), Z = hazir(zemin()), C = hazir(teras()), E = hazir(cevre());
fs.writeFileSync('public/model/cam.bin', new Uint8Array(new Float32Array(CAMLAR).buffer));
{ const b = Buffer.alloc(MAKI.length * 10), i8 = v => Math.max(-127, Math.min(127, Math.round(v * 127))); MAKI.forEach(([x, y, z, k, t, nx, nz], i) => { const o = i * 10; b.writeInt16LE(Math.round(x * 30), o); b.writeInt16LE(Math.round(y * 100), o + 2); b.writeInt16LE(Math.round(z * 30), o + 4); b.writeUInt8(Math.min(255, Math.round(k * 50)), o + 6); b.writeUInt8(t, o + 7); b.writeInt8(i8(nx), o + 8); b.writeInt8(i8(nz), o + 9); }); fs.writeFileSync('public/model/maki.bin', b); console.log('makî', MAKI.length); if (is === 'maki') process.exit(0); }
const kabuk = K.filter(b => b.kt !== 'mob'), mob = K.filter(b => b.kt === 'mob'), kap = [{ p: [-9, 0, -9], i: [] }];
const yerG = new Geo(); yerG.flat('yer|kilit', [[[[-40, -40], [40, -40], [40, 40], [-40, 40], [-40, -40]]]], -8.72, 1, 8); const yer = hazir(yerG);
const lk = lambalar.map(([x, z, g]) => [x, x > 4.7 || z > 6.5 ? 2.5 : 2.5, z, g * 1.9, 9]);
const kom = [...dy(opak(kabuk), 3), ...dy(opak(kabuk), -3), ...dy(opak(M), 0), ...dy(opak(M), -3), ...dy(yer, 0)];
if (is !== 'cevre') {
  const d1 = await pisir([...K, ...M], [...dy(opak(K), 0), ...kom], lk), d2 = await pisir([...kabuk, ...M], [...dy(opak(kabuk), 0), ...kom], lk);
  await yaz('mobilya', mob, d1); await yaz('kat', [...kabuk, ...M], b => [...d1(b), ...d2(b)]);
}
if (is !== 'ic') {
  const bina = [0, 1, 2, 3, 4].flatMap(k => dy(opak(K.filter(b => b.kt === 'shell' || b.kt === 'tavan')), P.KOT.ilk + 3 * k)), tl = [...LAMBA_Z.map(([x, z]) => [x, 2.2, z, 2.2, 14]), [-2, 2.2, -1.4, 1.4, 6], ...LAMBA_S.map(([x, z]) => [x, yuk(x, z) + 5.2, z - 1, 14, 30])];
  const dz = await pisir([...Z, ...E, ...C], [...dy(opak(Z), 0), ...dy(opak(E), 0), ...bina, ...dy(opak(C), P.KOT.ilk + 12)], tl, 3, hizli ? 24 : 64);
  await yaz('zemin', Z, dz); await yaz('cevre', E, dz);
  const ct = await pisir(C, [...dy(opak(C), 0), ...dy(yer, 0)], [], 1, 64); await yaz('cati', C, ct);
}
const r3 = v => Math.round(v * 1000) / 1000, pl = plan2D();
fs.writeFileSync('data/plan.json', JSON.stringify({ ...pl, zeminEngel: zeminEngel.map(p => p.map(r => r.map(q => q.map(r3)))), ayakSabit: rk(AYAK_SABIT), ayakMob: [...rk(AYAK_MOB), ...AYAK_KOSE.map(p => p.map(q => P.m(q).map(r3)))], agaclar, yollar: YOLLAR(), deniz: DENIZ, lambaS: LAMBA_S.map(([x, z]) => [r3(x), r3(yuk(x, z) + 5.3), r3(z - 1)]) }));
