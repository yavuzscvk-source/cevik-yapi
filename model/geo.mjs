import * as THREE from 'three';
import earcut from 'earcut';
import pc from 'polygon-clipping';
export const close = p => [p.map(q => [...q])];
// polygon-clipping, neredeyse çakışan kenarlarda takılabiliyor: o zaman köşeler ızgaraya oturtulup yeniden denenir (0,01–1 mm)
const yuvarla = (a, k) => typeof a === 'number' ? Math.round(a * k) / k : a.map(v => yuvarla(v, k));
const dene = f => (...a) => { for (const k of [0, 1e5, 1e4, 1e3]) try { return f(...(k ? yuvarla(a, k) : a)); } catch (h) { if (k === 1e3) throw h; } };
export const uni = dene(pc.union), sub = dene(pc.difference), kes = dene(pc.intersection);
export const inside = ([x, y], p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
export const alan = mp => Math.abs(mp.reduce((s, poly) => s + poly.reduce((t, r, k) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return t + (k ? -1 : 1) * Math.abs(a / 2); }, 0), 0));

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export class Geo {
  constructor() { this.b = new Map(); }
  bk(k) { if (!this.b.has(k)) this.b.set(k, { p: [], n: [], i: [], ins: [], map: new Map() }); return this.b.get(k); }
  v(b, p, n, ins) {
    const k = [p.x, p.y, p.z].map(a => Math.round(a * 1000)).join() + '|' + [n.x, n.y, n.z].map(a => Math.round(a * 20)).join();
    let i = b.map.get(k);
    if (i === undefined) { i = b.p.length / 3; b.map.set(k, i); b.p.push(p.x, p.y, p.z); b.n.push(n.x, n.y, n.z); b.ins.push(0, 0, 0); }
    b.ins[i * 3] += ins.x; b.ins[i * 3 + 1] += ins.y; b.ins[i * 3 + 2] += ins.z; return i;
  }
  tri(b, a, c, d, n, ins) {
    const x = V().crossVectors(c.clone().sub(a), d.clone().sub(a)); if (x.lengthSq() < 1e-12) return;
    if (x.dot(n) < 0) [c, d] = [d, c];
    const cen = a.clone().add(c).add(d).divideScalar(3);
    b.i.push(...[a, c, d].map(q => this.v(b, q, n, ins ? ins.clone().sub(q) : cen.clone().sub(q))));
  }
  quad(k, p0, p1, p2, p3, cell = .22) { // p0→p1 taban, p3→p2 üst
    const b = this.bk(k), n = V().crossVectors(p1.clone().sub(p0), p3.clone().sub(p0)).normalize();
    const nu = Math.max(1, Math.ceil(p0.distanceTo(p1) / cell - .01)), nv = Math.max(1, Math.ceil(p0.distanceTo(p3) / cell - .01));
    const P = (u, v) => p0.clone().lerp(p1, u).lerp(p3.clone().lerp(p2, u), v);
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = P(i / nu, j / nv), c = P((i + 1) / nu, j / nv), d = P((i + 1) / nu, (j + 1) / nv), e = P(i / nu, (j + 1) / nv), o = P((i + .5) / nu, (j + .5) / nv);
      this.tri(b, a, c, d, n, o); this.tri(b, a, d, e, n, o);
    }
  }
  flat(k, mp, y, up = 1, cell = .22) {
    const b = this.bk(k), n = V(0, up, 0);
    for (const poly of mp) {
      const xs = poly[0].map(q => q[0]), zs = poly[0].map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
      const nx = Math.ceil((x1 - x0) / cell), nz = Math.ceil((z1 - z0) / cell), dx = (x1 - x0) / nx, dz = (z1 - z0) / nz;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const a = x0 + i * dx, c = z0 + j * dz, r = kes([poly], [[[a, c], [a + dx, c], [a + dx, c + dz], [a, c + dz]]]);
        for (const q of r) {
          const f = q.flatMap(g => g.slice(0, -1)), h = []; let t = 0; q.forEach((g, gi) => { if (gi) h.push(t); t += g.length - 1; });
          const o = V(f.reduce((s, w) => s + w[0], 0) / f.length, y, f.reduce((s, w) => s + w[1], 0) / f.length);
          const T = earcut(f.flat(), h);
          for (let s = 0; s < T.length; s += 3) this.tri(b, ...[0, 1, 2].map(w => V(f[T[s + w]][0], y, f[T[s + w]][1])), n, o);
        }
      }
    }
  }
  // yan yüzler: sinif(x,z,nx,nz) → null | [{k,y0,y1}]
  yan(mp, sinif, cell = .22) {
    for (const poly of mp) for (const r of poly) for (let i = 0; i < r.length - 1; i++) {
      const a = r[i], c = r[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz); if (L < 1e-3) continue;
      const nx = dz / L, nz = -dx / L, s = sinif((a[0] + c[0]) / 2 + nx * .03, (a[1] + c[1]) / 2 + nz * .03, nx, nz, L);
      for (const { k, y0, y1 } of s || []) this.quad(k, V(c[0], y0, c[1]), V(a[0], y0, a[1]), V(a[0], y1, a[1]), V(c[0], y1, c[1]), cell);
    }
  }
  add(k, g, mat) {
    g = g.index ? g : g.clone(); if (mat) g.applyMatrix4(mat);
    const b = this.bk(k), p = g.attributes.position, nn = g.attributes.normal, id = g.index ? g.index.array : [...Array(p.count).keys()];
    for (let t = 0; t < id.length; t += 3) {
      const q = [0, 1, 2].map(w => V().fromBufferAttribute(p, id[t + w])), n = [0, 1, 2].map(w => V().fromBufferAttribute(nn, id[t + w]).normalize());
      if (V().crossVectors(q[1].clone().sub(q[0]), q[2].clone().sub(q[0])).lengthSq() < 1e-14) continue;
      const o = q[0].clone().add(q[1]).add(q[2]).divideScalar(3);
      const ids = q.map((w, z) => this.v(b, w, n[z], o.clone().sub(w))); if (new Set(ids).size === 3) b.i.push(...ids);
    }
  }
}
