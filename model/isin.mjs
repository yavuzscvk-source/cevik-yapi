// Işın izleme işçisi: kendine düşen köşeler için gökyüzü, lamba ve sekme isabetlerini hesaplar.
import { parentPort, workerData as W } from 'node:worker_threads'; import * as THREE from 'three'; import { MeshBVH } from 'three-mesh-bvh';
const { pos, idx, src, org, nor, gok, lam, hit, lamba, N, no, adet } = W;
const say = [...Array(N).keys()].map(i => { const r = Math.sqrt((i + .5) / N), a = i * 2.399963; return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)]; });
const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
const uyar = console.warn; console.warn = () => {}; const bvh = new MeshBVH(g); console.warn = uyar;
const ray = new THREE.Ray(), n = new THREE.Vector3(), t = new THREE.Vector3(), bt = new THREE.Vector3(), o = new THREE.Vector3(), d = new THREE.Vector3(), nv = gok.length, BL = 512;
for (let v0 = no * BL; v0 < nv; v0 += adet * BL) for (let v = v0; v < Math.min(nv, v0 + BL); v++) {
  o.fromArray(org, v * 3); n.fromArray(nor, v * 3); t.set(Math.abs(n.y) > .9 ? 1 : 0, Math.abs(n.y) > .9 ? 0 : 1, 0).cross(n).normalize(); bt.crossVectors(n, t); ray.origin.copy(o); let S = 0; const ad = Math.hypot(o.x, o.z) > 110 ? 4 : 1; // uzakta daha az ışın
  for (let k = 0; k < N; k += ad) { const q = say[k]; d.set(0, 0, 0).addScaledVector(t, q[0]).addScaledVector(bt, q[1]).addScaledVector(n, q[2]); ray.direction.copy(d); const h = bvh.raycastFirst(ray, THREE.DoubleSide), r = h ? src[h.face.a] : -1; if (!h) S += d.y > 0 ? 1 : .28; for (let j = 0; j < ad && k + j < N; j++) hit[v * N + k + j] = r; }
  gok[v] = S / Math.ceil(N / ad);
  for (const [x, y, z, p, r = 60] of lamba) { d.set(x - o.x, y - o.y, z - o.z); const L = d.length(); if (L > r || L < .02) continue; d.divideScalar(L); const c = d.dot(n); if (c <= 0) continue; ray.direction.copy(d); if (!bvh.raycastFirst(ray, THREE.DoubleSide, 0, L - .06)) lam[v] += p * c / Math.max(.25, L * L); }
}
parentPort.postMessage(1);
