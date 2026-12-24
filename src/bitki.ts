import * as THREE from 'three';
import { ISIK, doku, isikYama } from './malzeme';
import { IKI, plan } from './veri';
// Yaprak kartlarından ağaç/çalı: normaller dışa bakar, gövde ortası koyudur.
function kume(n: number, ry: number, rx: number, y0: number, kart: number, tohum: number, sivri = 0, igne = 0) {
  const p: number[] = [], nn: number[] = [], uv: number[] = [], b: number[] = [], id: number[] = []; let s = tohum; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const h = (i + .5) / n, f = i * 2.39996, t = 1 - 2 * h, w = Math.sqrt(1 - t * t), dar = sivri ? Math.pow(1 - Math.abs((t + 1) / 2 - .32) / .7, sivri) : 1, d = .72 + r() * .28, c = new THREE.Vector3(Math.cos(f) * w * rx * d * dar, y0 + ry + t * ry * (sivri ? 1 : d), Math.sin(f) * w * rx * d * dar), dis = new THREE.Vector3(Math.cos(f) * w, t * .9 + .25, Math.sin(f) * w).normalize();
    q.setFromEuler(e.set((r() - .5) * 1.6, r() * 6.28, (r() - .5) * 1.6)); const k = kart * (.75 + r() * .5), o = p.length / 3, yn = i % 2 ? 1 : -1;
    for (const [a, g] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(a * k, g * k, 0).applyQuaternion(q).add(c); p.push(v.x, v.y, v.z); nn.push(dis.x, dis.y, dis.z); uv.push((a * yn / 2 + .5) * .49 + .005 + igne * .5, g / 2 + .5); const o2 = Math.sqrt(.42 + .5 * (t + 1) / 2 * (.6 + .4 * d)); b.push(o2, .1, o2, .1); }
    id.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('_bake', new THREE.Float32BufferAttribute(b, 4)); g.setIndex(id); return g;
}
export function bitkiler() {
  const grup = new THREE.Group(), yap = isikYama(new THREE.MeshStandardMaterial({ map: doku('dal'), alphaTest: .4, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 1, envMapIntensity: 0 }), 0, false, s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); s.uniforms.uRz = ISIK.ruzgar; s.vertexShader = 'uniform float uT, uRz;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
float rz = uT * 1.5 + instanceMatrix[3].x * .35 + instanceMatrix[3].z * .27; transformed.xz += (vec2(sin(rz), cos(rz * .83)) * .018 + vec2(.02, .012) * max(uRz - 1., 0.) * (1. + .6 * sin(rz * .6))) * uRz * position.y + sqrt(uRz) * vec2(sin(uT * 4.1 + position.x * 7. + rz), cos(uT * 3.6 + position.z * 6.)) * .012;
#endif`); });
  const govde = isikYama(new THREE.MeshStandardMaterial({ color: '#5e5348', roughness: 1 }));
  const tur: Record<string, [THREE.BufferGeometry, string[]]> = { agac: [kume(260, 2.3, 2.6, 2.1, .44, 3), ['#b9c69a', '#abbb90', '#c3c49b']], selvi: [kume(120, 4.4, .95, .3, .5, 9, .8, 1), ['#7fae7c', '#8cb684']], cali: [kume(34, .62, .72, 0, .3, 5), ['#a5c07a', '#b3c784']] };
  const uzakG: Record<string, THREE.BufferGeometry> = { agac: kume(30, 2.3, 2.6, 2.1, 1.16, 3), selvi: kume(32, 4.4, .95, .3, .92, 9, .8, 1), cali: kume(14, .62, .72, 0, .46, 5) }; // uzakta daha az yaprak kartı
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  for (const [ad, [geo, renk]] of Object.entries(tur)) {
    const hepsi = plan.agaclar.filter(a => a[0] === ad), dil = new Map<string, typeof hepsi>();
    for (const a of hepsi) { const yakin = Math.hypot(a[1], a[3]) < 30, k = yakin ? 'y' : String(Math.floor((Math.atan2(a[3], a[1]) + Math.PI) / 6.2832 * 7.99)); if (!dil.has(k)) dil.set(k, []); dil.get(k)!.push(a); }
    for (const [k, l] of dil) {
      const im = new THREE.InstancedMesh(k === 'y' ? geo : uzakG[ad] ?? geo, yap, l.length); l.forEach((a, i) => { m.compose(new THREE.Vector3(a[1], a[2], a[3]), q.setFromAxisAngle(Y, a[5]), new THREE.Vector3(a[4], a[4] * (.9 + (i % 5) * .05), a[4])); im.setMatrixAt(i, m); im.setColorAt(i, c.set(renk[i % renk.length]).multiplyScalar(1.15)); });
      im.computeBoundingSphere(); im.castShadow = k === 'y'; im.receiveShadow = k === 'y'; grup.add(im);
      if (ad === 'agac') { const g = new THREE.CylinderGeometry(.09, .16, 2.6, k === 'y' ? 7 : 4, 1, true); g.translate(0, 1.3, 0); g.setAttribute('_bake', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count * 4 }, (_, i) => i % 2 ? .14 : .6), 4)); const t = new THREE.InstancedMesh(g, govde, l.length); for (let i = 0; i < l.length; i++) { im.getMatrixAt(i, m); t.setMatrixAt(i, m); } t.computeBoundingSphere(); t.castShadow = k === 'y'; grup.add(t); }
    }
  }
  // bahçe çimi: ince yaprak demetleri
  if (!IKI) { let s = 21; const r = () => (s = (s * 48271) % 2147483647) / 2147483647, pp: number[] = [], nn: number[] = [], bk: number[] = []; for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = r() * .09, x = Math.cos(a) * d, z = Math.sin(a) * d, h = .05 + r() * .06, w = .005, e = r() * 6.28, ex = (r() - .5) * .06, ez = (r() - .5) * .06; for (const [dx, y, k] of [[-w, 0, .3], [w, 0, .3], [0, h, .95]]) { pp.push(x + Math.cos(e) * dx + (y ? ex : 0), y, z + Math.sin(e) * dx + (y ? ez : 0)); nn.push(0, 1, 0); const v = Math.sqrt(k); bk.push(v, .15, v, .15); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('_bake', new THREE.Float32BufferAttribute(bk, 4)); const mt = isikYama(new THREE.MeshStandardMaterial({ color: '#8fae4e', side: THREE.DoubleSide, roughness: 1, envMapIntensity: 0 }), 0, false, s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); }), n = 5200, im = new THREE.InstancedMesh(g, mt, n);
    for (let i = 0; i < n; i++) { const dogu = r() < .6, on = i % 7 === 0, sol = r() < .5, x = on ? (sol ? -9.5 + r() * 5.9 : 5.6 + r() * 8) : dogu ? 9.35 + r() * 4.2 : -9.4 + r() * 18.6, z = on ? -13.9 - r() * 4 : dogu ? -13.4 + r() * 27 : 10.8 + r() * 2.8; m.compose(new THREE.Vector3(x, .04, z), q.setFromAxisAngle(Y, r() * 6.28), new THREE.Vector3(1, .7 + r() * .8, 1).multiplyScalar(1 + r() * .5)); im.setMatrixAt(i, m); im.setColorAt(i, c.set(['#dfe8b8', '#c3d79a', '#eadfae'][i % 3])); } im.computeBoundingSphere(); im.receiveShadow = true; im.userData.cim = true; im.userData.tam = n; grup.add(im); }
  return grup;
}
