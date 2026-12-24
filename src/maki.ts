import * as THREE from 'three';
import { FAR, ISIK, KES, doku } from './malzeme';
// Yamaçtaki küçük orman (kızılçam, meşe, zeytin benzeri kısa ağaçlar): gerçek ağaç taramalarından alınmış görüntü kartları (orman.webp: 4 tür x 2 yön, 12° ve 50° bakış) + normal haritası.
// Her ağaç 2 üçgen; ışık normal haritasından hesaplanır, gölgesi araziye güneş yönünde düşer.
const BOY = [[5.994, 2.254], [5.437, 2.618], [7.945, 2.934], [5.539, 2.625]]; // kart kenarı, merkez yüksekliği (m)
export type Maki = { x: number; y: number; z: number; k: number; t: number; nx: number; nz: number };
export function oku(b: ArrayBuffer): Maki[] { const v = new DataView(b), l: Maki[] = []; for (let i = 0; i + 10 <= b.byteLength; i += 10) l.push({ x: v.getInt16(i, true) / 10, y: v.getInt16(i + 2, true) / 100, z: v.getInt16(i + 4, true) / 10, k: v.getUint8(i + 6) / 50, t: v.getUint8(i + 7), nx: v.getInt8(i + 8) / 127, nz: v.getInt8(i + 9) / 127 }); return l; }
// Kartın dolu bölgesi [yarım en, alt, üst]: boş pikseller çizilmez
const KUTU = [[0.494, 0.09, 0.908], [0.34, 0.113, 0.892], [0.483, 0.006, 1.0], [0.439, 0.0, 1.0], [0.463, 0.113, 0.877], [0.481, 0.095, 0.936], [0.371, 0.011, 1.0], [0.377, 0.001, 0.986], [0.496, 0.074, 0.853], [0.34, 0.196, 0.921], [0.483, 0.123, 0.994], [0.439, 0.004, 1.0], [0.463, 0.168, 0.897], [0.481, 0.108, 1.0], [0.377, 0.048, 0.913], [0.374, 0.113, 0.871]];
const ORTAK = `attribute vec4 aP; attribute vec4 aV; uniform vec2 uBoy[4];\n`;
/** Uçuşta kameranın çevresine dağıtılan ağaçlar (Dag.tsx) aynı malzemeyi kullanır */
export const orman: { mal: THREE.Material | null; kose: number[] } = { mal: null, kose: [-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0] };
export function makiler(l: Maki[]) {
  const g = new THREE.Group(), h = doku('orman'), n = doku('orman_n', false); for (const t of [h, n]) { t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 2; }
  const boy = BOY.map(b => new THREE.Vector2(b[0], b[1])), kose = [-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0];
  const mal = new THREE.MeshLambertMaterial({ map: h, alphaTest: .36, alphaToCoverage: true });
  mal.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uBoy: { value: boy }, uKu: { value: KUTU.map(k => new THREE.Vector3(...(k as [number, number, number]))) }, uN: { value: n }, uGok: ISIK.gok, uT: ISIK.t, uIs: ISIK.islak, uBl: ISIK.bulut, uR: ISIK.ruzgar, uKs: ISIK.kes, uFr: ISIK.far, uFy: ISIK.farY });
    s.vertexShader = ORTAK + 'uniform vec3 uKu[16]; uniform float uT, uR; varying vec3 bR, bU, bF, vRk; varying vec4 vK; varying float vUz, vCe; varying vec3 vMk;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0., 1., 0.);').replace('#include <begin_vertex>', `
      int tr = int(mod(aV.x, 8.)) / 2; vec2 b = uBoy[tr] * aP.w; vec3 mk = aP.xyz + vec3(0., b.y - b.x * .03, 0.), f = cameraPosition - mk; vMk = mk; vUz = length(f); f /= vUz; vec3 r = normalize(vec3(f.z, 0., -f.x)), u = cross(f, r);
      int st = int(mod(aV.x, 8.)); vCe = floor(aV.x / 8.); vec3 a0 = uKu[st], a1 = uKu[st + 8], kt = f.y < .48 ? a0 : f.y > .62 ? a1 : vec3(max(a0.x, a1.x), min(a0.y, a1.y), max(a0.z, a1.z)); vec2 ko = vec2(position.x * 2. * kt.x, mix(kt.y, kt.z, position.y + .5) - .5);
      vec3 transformed = mk + f * b.x * .2 + r * ko.x * b.x + u * ko.y * b.x; transformed.xz += vec2(sin(uT * 1.4 + aP.x * .4 + aP.z * .3), cos(uT * 1.1 + aP.z * .4)) * .022 * uR * b.x * smoothstep(-.2, .5, position.y) * .6;
      bR = (viewMatrix * vec4(r, 0.)).xyz; bU = (viewMatrix * vec4(u, 0.)).xyz; bF = (viewMatrix * vec4(f, 0.)).xyz; vRk = vec3(aV.z, aV.w, aV.y); vK = vec4((mod(aV.x, 8.) + .5 + ko.x * aV.y) / 8., ko.y + .5, smoothstep(.48, .62, f.y), aV.y);`);
    s.fragmentShader = FAR + 'varying vec3 vMk; uniform float uKs; uniform sampler2D uN; uniform vec3 uGok; uniform float uIs, uBl, uT; varying vec3 bR, bU, bF, vRk; varying vec4 vK; varying float vUz, vCe;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `${KES('vUz')}vec2 k0 = vec2(vK.x, .5 + vK.y * .5), k1 = vec2(vK.x, vK.y * .5); vec4 tx = vK.z < .01 ? texture2D(map, k0) : vK.z > .99 ? texture2D(map, k1) : mix(texture2D(map, k0), texture2D(map, k1), vK.z);
        diffuseColor.rgb = pow(tx.rgb, vec3(1.08)) * 1.42 * vec3(.88 + vRk.x * .24, 1.0, .86 + vRk.x * .1) * vRk.y * (1. - .35 * uIs);
        if (vCe > .5) { float le = smoothstep(.0, .035, tx.g - max(tx.r * .96, tx.b * 1.25)), lu = dot(diffuseColor.rgb, vec3(.3, .55, .15)) * (.8 + .5 * smoothstep(.1, .9, vK.y)); vec3 re = vCe < 1.5 ? mix(vec3(2.3, 1.12, .16), vec3(1.75, 1.35, .22), vRk.x) : vCe < 2.5 ? mix(vec3(2.5, .72, .14), vec3(2.4, .98, .17), vRk.x) : mix(vec3(1.15, 1.25, .3), vec3(1.6, 1.3, .24), vRk.x); diffuseColor.rgb = mix(diffuseColor.rgb, re * lu * 1.12, le); } // meşe: sarı, turuncu, sararan yeşil
        diffuseColor.a = min(1., tx.a * (1. + .22 * max(0., log2(vUz / 55.))));`)
      .replace('#include <normal_fragment_maps>', `vec3 tn = texture2D(uN, vK.z < .5 ? k0 : k1).xyz * 2. - 1.; normal = normalize(bR * tn.x * vK.w + bU * tn.y + bF * tn.z);`)
      .replace('#include <aomap_fragment>', `vec3 wn = inverseTransformDirection(normal, viewMatrix); reflectedLight.indirectDiffuse = diffuseColor.rgb * (uGok * (.42 + .34 * wn.y) + farIsik(vMk) * .7);
        #if NUM_DIR_LIGHTS > 0
          float ark = max(0., dot(-normal, directionalLights[0].direction)); reflectedLight.directDiffuse += directionalLights[0].color * diffuseColor.rgb * vec3(1.25, 1.1, .55) * ark * .11;
        #endif`);
  };
  mal.customProgramCacheKey = () => 'orman3'; orman.mal = mal;
  const golge = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, uniforms: { map: { value: h }, uBoy: { value: boy }, uL: ISIK.gyon, uGR: ISIK.gren, uGok: ISIK.gok },
    vertexShader: ORTAK + `uniform vec3 uL; varying vec2 vK; varying float vA; varying vec2 vQ, vS; void main() { int tr = int(mod(aV.x, 8.)) / 2; vec2 b = uBoy[tr] * aP.w; vec2 y = normalize(-uL.xz), q = vec2(-y.y, y.x); float uz = min(length(uL.xz) / max(uL.y, .06), 4.2), v0 = .5 - uBoy[tr].y / uBoy[tr].x, L = b.x * (.97 - v0) * uz, of = b.x * .3, T = L + of + b.x * .12, a = position.y + .5; vec2 o = y * (a * T - of) + q * position.x * b.x;
      vec3 p = aP.xyz + vec3(o.x, 0., o.y); vec2 eg = aV.zw; p.y += -(eg.x * o.x + eg.y * o.y) + .07 + length(p - cameraPosition) * .0016; vK = vec2((mod(aV.x, 8.) + .5 + position.x) / 8., .5 + clamp(v0 + (a * T - of) / max(L, .1) * (.97 - v0), .0, .995) * .5); vQ = vec2(position.x, a); vS = vec2(of / T, T / b.x); vA = exp(-length(p - cameraPosition) / 420.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 uGR, uGok; varying vec2 vK, vQ, vS; varying float vA; void main() { float g = dot(uGR, vec3(.33)), k = g / (g + dot(uGok, vec3(1.))); float s = texture2D(map, vK, 2.4).a * step(vS.x * .6, vQ.y) * smoothstep(1., .9, vQ.y) * (1. - .4 * vQ.y) * k, t = .5 * smoothstep(.36, .04, length(vec2(vQ.x, (vQ.y - vS.x) * vS.y))); float a = (1. - (1. - s * .85) * (1. - t)) * vA; if (a < .01) discard; gl_FragColor = vec4(vec3(.1, .1, .13), 1. - sqrt(1. - a)); /* hedef karekök yazılı (SIK) */ }` });
  const dil = new Map<number, Maki[]>(); for (const m of l) { const d = Math.hypot(m.x, m.z), k = d < 60 ? 0 : (d < 260 ? 1 : d < 900 ? 2 : 3) * 10 + Math.floor((Math.atan2(m.z, m.x) + Math.PI) / 6.2832 * 7.999); if (!dil.has(k)) dil.set(k, []); dil.get(k)!.push(m); }
  let s = 77; const r = () => (s = (s * 48271) % 2147483647) / 2147483647;
  for (const [k, d] of dil) {
    const yap = (kur: (m: Maki, i: number) => number[]) => { const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(kose, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); q.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(d.length * 4), v = new Float32Array(d.length * 4); d.forEach((m, i) => { a.set([m.x, m.y, m.z, m.k], i * 4); v.set(kur(m, i), i * 4); }); q.setAttribute('aP', new THREE.InstancedBufferAttribute(a, 4)); q.setAttribute('aV', new THREE.InstancedBufferAttribute(v, 4)); q.instanceCount = d.length;
      const bb = new THREE.Box3(); d.forEach(m => bb.expandByPoint(new THREE.Vector3(m.x, m.y, m.z))); q.boundingSphere = bb.expandByScalar(9).getBoundingSphere(new THREE.Sphere()); q.boundingBox = bb; return q; };
    const c = new THREE.Mesh(yap(m => [m.t, r() < .5 ? -1 : 1, r(), .82 + r() * .4]), mal); c.renderOrder = 1; c.userData = { tam: d.length, uzak: k >= 20 }; g.add(c);
    if (k < 20) { const q = new THREE.Mesh(yap(m => [m.t, 1, m.nx, m.nz]), golge); q.renderOrder = 1; q.userData = { tam: d.length, golge: true }; g.add(q); }
  }
  return g;
}
