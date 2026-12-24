// Dışarıda yürüme ızgarası: her hücrede zemin kotu (cm) ya da 32767 = geçilmez (duvar, çit, araç, ağaç, lamba, bina)
import fs from 'node:fs'; import * as THREE from 'three'; import { MeshBVH } from 'three-mesh-bvh';
export const IZ = { x0: -50, z0: -35, a: .25, n: 400, m: 240 };
const ZEMIN = /^(arazi|asfalt|kaldirim|bordur|kilit|cim)$/, ATLA = /^(cizgi|perde|isik)$/;
const agac = l => { const p = [], { x0, z0, a, n, m } = IZ, x1 = x0 + n * a, z1 = z0 + m * a; for (const { p: q, i } of l) for (let t = 0; t < i.length; t += 3) { const k = [i[t] * 3, i[t + 1] * 3, i[t + 2] * 3], xs = k.map(o => q[o]), zs = k.map(o => q[o + 2]); if (Math.max(...xs) < x0 || Math.min(...xs) > x1 || Math.max(...zs) < z0 || Math.min(...zs) > z1) continue; for (const o of k) p.push(q[o], q[o + 1], q[o + 2]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); return new MeshBVH(g); };
/** gecit: kapı önlerinde açık tutulan kutular [x0, z0, x1, z1] */
export function yerIzgara(E, K, { agaclar, lamba, park, gecit }) {
  const { x0, z0, a, n, m } = IZ, ad = b => b.ad ?? b.key.split('|')[1].split('#')[0], Z = agac(E.filter(b => ZEMIN.test(ad(b)))), D = agac([...E.filter(b => !ZEMIN.test(ad(b))), ...K].filter(b => !ATLA.test(ad(b)))), r = new THREE.Ray(), v = new THREE.Vector3(), u = new Int16Array(n * m).fill(32767);
  const YON = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const x = x0 + i * a, z = z0 + j * a; r.origin.set(x, 60, z); r.direction.set(0, -1, 0); const h = Z.raycastFirst(r, THREE.DoubleSide); if (!h) continue; const y = h.point.y;
    const acik = gecit.some(g => x > g[0] && x < g[2] && z > g[1] && z < g[3]);
    if (!acik) { r.origin.set(x, y + 1.9, z); const t = D.raycastFirst(r, THREE.DoubleSide); if (t && t.point.y > y + .3) continue; let dolu = false; for (const e of [.45, 1.1]) for (const [dx, dz] of YON) { r.origin.copy(v.set(x, y + e, z)); r.direction.set(dx, 0, dz); const q = D.raycastFirst(r, THREE.DoubleSide); if (q && q.distance < .2) dolu = true; } if (dolu) continue;
      if (agaclar.some(q => q[0] !== 'cali' && Math.hypot(q[1] - x, q[3] - z) < .4) || lamba.some(q => Math.hypot(q[0] - x, q.at(-1) - z) < .35) || park.some(([px, , pz, pa]) => { const c = Math.cos(pa), s = Math.sin(pa), dx = x - px, dz = z - pz; return Math.abs(dx * c - dz * s) < 2.5 && Math.abs(dx * s + dz * c) < 1.15; })) continue; }
    u[j * n + i] = Math.round(y * 100);
  }
  return u;
}
export const yerYaz = (u, yol) => fs.writeFileSync(yol, new Uint8Array(u.buffer));
