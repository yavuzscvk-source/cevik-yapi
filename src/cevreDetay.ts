import * as THREE from 'three';
import { ISIK, doku, isikYama, sabitBake } from './malzeme';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { plan } from './veri';
import { GIZLE } from './gizle';
import type { Maki } from './maki';
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), O = new THREE.Vector3();
const sira = (t: number) => () => (t = (t * 48271) % 2147483647) / 2147483647;

/** Komşu binaların bütün pencereleri: tek doku atlası, iki InstancedMesh (yakın: denizlikli, uzak: düz). */
export function pencereler(v: Float32Array) {
  const g = new THREE.Group(), harita = doku('pencere'), r = sira(9); harita.wrapS = harita.wrapT = THREE.ClampToEdgeWrapping;
  const mal = isikYama(new THREE.MeshStandardMaterial({ map: harita, roughness: .5, envMapIntensity: 1.15 }), 0, false, [GIZLE, s => {
    s.uniforms.uAk = ISIK.ak;
    s.vertexShader = 'attribute vec4 aT; varying vec4 vT;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvT = aT; if (uv.x >= 0.) { float ux = aT.z > .5 ? 1. - uv.x : uv.x; vMapUv = vec2((aT.x + .012 + ux * .976) * .25, (1. - aT.y + .012 + uv.y * .976) * .5); } else vMapUv = vec2(.004, .75);');
    s.fragmentShader = 'varying vec4 vT; uniform float uAk;\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec4 pk = texture2D(map, vMapUv); float camM = smoothstep(.6, .95, pk.a); diffuseColor.rgb *= pk.rgb;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.55, .07, camM);')
      .replace('#include <emissivemap_fragment>', 'float yan = step(.52, vT.w); float isl = dot(pk.rgb, vec3(.33)); totalEmissiveRadiance += uAk * camM * yan * (.10 + 1.5 * isl) * mix(vec3(1., .60, .27), vec3(1., .82, .58), fract(vT.w * 13.)) * (.45 + fract(vT.w * 29.) * .8);');
  }]);
  const duz = new THREE.PlaneGeometry(1, 1), den = new THREE.BoxGeometry(1.1, .05, .14); den.translate(0, -.52, .06); { const u = den.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, -1, -1); }
  const bir = (a: THREE.BufferGeometry, b: THREE.BufferGeometry) => { const c = new THREE.BufferGeometry(), n = a.attributes.position.count; for (const k of ['position', 'normal', 'uv']) c.setAttribute(k, new THREE.Float32BufferAttribute([...a.attributes[k].array, ...b.attributes[k].array], a.attributes[k].itemSize)); c.setIndex([...a.index!.array, ...Array.from(b.index!.array, i => i + n)]); return c; };
  const boy = [[1.42, 1.4], [1.95, 2.3], [1.4, 1.35], [1.5, 1.7]];
  for (const yakin of [true, false]) {
    const l: number[] = []; for (let i = 0; i < v.length; i += 5) if (v[i + 4] < 2 === yakin) l.push(i);
    const geo = sabitBake(yakin ? bir(duz, den) : duz.clone(), .62, .12), im = new THREE.InstancedMesh(geo, mal, l.length), t = new Float32Array(l.length * 4), c = new THREE.Color();
    l.forEach((i, k) => { const [w, h] = boy[v[i + 4]], kapi = v[i + 4] % 2 === 1; M4.compose(P.set(v[i], v[i + 1], v[i + 2]), Q.setFromAxisAngle(Y, v[i + 3]), O.set(w, h, 1)); im.setMatrixAt(k, M4); im.setColorAt(k, c.setScalar(.82 + r() * .3)); t.set([Math.min(3, Math.floor(r() * 4)), kapi ? 1 : 0, r(), r()], k * 4); });
    geo.setAttribute('aT', new THREE.InstancedBufferAttribute(t, 4)); im.computeBoundingSphere(); im.receiveShadow = yakin; g.add(im);
  }
  return g;
}

/** Çok uzaktaki trafik ve araç gölgeleri için kaba gövde */
export function arabaGeo() {
  const parca: [THREE.BufferGeometry, number, number][] = [], ek = (g: THREE.BufferGeometry, renk: number, bake = .7) => parca.push([g.index ? g.toNonIndexed() : g, renk, bake]);
  const profil = (p: number[][], w: number, b: number) => { const s = new THREE.Shape(); p.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 1, steps: 1 }); g.translate(0, 0, -(w - 2 * b) / 2); return g; };
  // renk: 0 kaporta (örnek rengi), 1 cam, 2 lastik/koyu, 3 far, 4 stop, 5 jant
  ek(profil([[-2.05, .34], [-2.08, .62], [-2.0, .84], [-1.55, .93], [1.02, .96], [1.72, .84], [2.06, .66], [2.1, .36], [1.72, .27], [-1.72, .27]], 1.76, .07), 0);
  ek(profil([[-1.62, .92], [-1.18, 1.36], [-.95, 1.4], [.2, 1.4], [.98, .94]], 1.5, .05), 1); ek(profil([[-1.12, 1.385], [-.95, 1.435], [.12, 1.435], [.26, 1.385]], 1.44, .04), 0);
  for (const z of [-.755, .755]) { for (const [x0, x1] of [[-.5, -.42]]) { const b = new THREE.BoxGeometry(x1 - x0, .46, .04); b.translate((x0 + x1) / 2, 1.16, z); ek(b, 0); } const e = new THREE.BoxGeometry(3.1, .08, .06); e.translate(0, .3, z * 1.12); ek(e, 2); }
  for (const x of [-1.28, 1.3]) for (const z of [-.8, .8]) { const t = new THREE.CylinderGeometry(.325, .325, .22, 10); t.rotateX(Math.PI / 2); t.translate(x, .325, z); ek(t, 2); const j = new THREE.CylinderGeometry(.205, .205, .23, 6); j.rotateX(Math.PI / 2); j.translate(x, .325, z); ek(j, 5); }
  for (const z of [-.62, .62]) { const f = new THREE.BoxGeometry(.1, .13, .36); f.translate(2.07, .66, z); ek(f, 3); const s = new THREE.BoxGeometry(.08, .15, .32); s.translate(-2.1, .72, z); ek(s, 4); }
  const p: number[] = [], n: number[] = [], tn: number[] = [], b: number[] = []; for (const [g, renk, bk] of parca) { p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) { tn.push(renk); const y = g.attributes.position.getY(i), v = Math.sqrt(Math.min(.85, bk * (.35 + y * .5))); b.push(v, .2, v, .2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(tn, 1)); g.setAttribute('_bake', new THREE.Float32BufferAttribute(b, 4)); return g;
}

const tasMal = () => isikYama(new THREE.MeshStandardMaterial({ color: '#fff6e6', map: doku('kirec'), normalMap: doku('kirec_n', false), roughness: 1, envMapIntensity: .2 }), 2.9, false, s => { // doku yönü köşeye göre değil yüze göre seçilir: yan yüzlerde uzayıp çizgi olmasın
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aYuz;').replace('mat3(modelMatrix) * objectNormal', 'mat3(modelMatrix) * mat3(instanceMatrix) * aYuz');
}, 'tas');
// Kaya: rastgele düzlemlerle yontulmuş küre (kırık yüzler, yuvarlanmış kenarlar)
function tasGeo(ay = 1, tohum = 3) {
  const r = sira(tohum), yuz = Array.from({ length: 13 }, () => { const a = r() * 6.28, y = r() * 1.7 - .7, w = Math.sqrt(Math.max(0, 1 - y * y)); return [Math.cos(a) * w, y, Math.sin(a) * w, .62 + r() * .26]; });
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, ay); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i).normalize(); let k = 1.02; for (const [a, b, c, d] of yuz) { const t = P.x * a + P.y * b + P.z * c; if (t > .05) k = Math.min(k, d / t); } k *= 1 + .05 * Math.sin(P.x * 9 + P.z * 7) * Math.cos(P.y * 8); p.setXYZ(i, P.x * k * 1.08, P.y * k * .68, P.z * k); } g.computeVertexNormals();
  const b = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) { const v = Math.sqrt(.42 + .4 * Math.max(0, p.getY(i))); b.set([v, .1, v, .1], i * 4); } g.setAttribute('_bake', new THREE.BufferAttribute(b, 4)); const u = new Float32Array(p.count * 2); g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
  g = g.toNonIndexed(); const q = g.attributes.position, y = new Float32Array(q.count * 3), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
  for (let i = 0; i < q.count; i += 3) { A.fromBufferAttribute(q, i); B.fromBufferAttribute(q, i + 1).sub(A); C.fromBufferAttribute(q, i + 2).sub(A); B.cross(C).normalize(); for (let j = 0; j < 3; j++) B.toArray(y, (i + j) * 3); } g.setAttribute('aYuz', new THREE.BufferAttribute(y, 3));
  return g;
}
/** Yakın arazinin örtüsü (ot.bin: x, y, z, ölçek, tür): 0 yeşil ot, 1 kuru ot, 2 alçak çalı, 3 çiçekli ot (üç çapraz kart, ot.webp), 4 taş */
export function otlar(v: Float32Array) {
  const g = new THREE.Group(), r = sira(17), c = new THREE.Color(), e = new THREE.Euler(), l: number[][] = [[], [], [], [], []]; for (let i = 0; i < v.length; i += 5) l[v[i + 4]].push(i);
  const mal = isikYama(new THREE.MeshStandardMaterial({ map: doku('ot'), alphaTest: .42, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 1, envMapIntensity: 0 }), 0, false, s => { s.uniforms.uRz = ISIK.ruzgar; s.vertexShader = 'uniform float uT, uRz;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
float rz = uT * 1.9 + instanceMatrix[3].x * .8 + instanceMatrix[3].z * .6; transformed.xz += vec2(sin(rz), cos(rz * .8)) * .035 * uRz * position.y * position.y;
#endif`); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); }, 'ot');
  const EN = [1.05, 1.1, 1.15, 1], BOY = [.5, .56, .85, .36], RENK = [['#d8dcae', '#c3cf98'], ['#efe6cf', '#e2d7b8', '#f4ecd6'], ['#b5bd8c', '#a4b07e'], ['#d5d8b4', '#c9cda0']];
  for (let t = 0; t < 4; t++) { const pp: number[] = [], nn: number[] = [], uv: number[] = [], bk: number[] = [], ix: number[] = []; for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI + .3, x = Math.cos(a) / 2, z = Math.sin(a) / 2; [[-1, 0], [1, 0], [1, 1], [-1, 1]].forEach(([s, h]) => { pp.push(x * s, h - .015, z * s); nn.push(0, 1, 0); uv.push((t + .5 + s * .488) / 4, .008 + h * .985); const q = Math.sqrt(h ? 1 : .55); bk.push(q, .1, q, .1); }); ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('_bake', new THREE.Float32BufferAttribute(bk, 4)); geo.setIndex(ix);
    const im = new THREE.InstancedMesh(geo, mal, l[t].length); l[t].forEach((i, k) => { const s = v[i + 3], w = s * BOY[t]; im.setMatrixAt(k, M4.compose(P.set(v[i], v[i + 1], v[i + 2]), Q.setFromAxisAngle(Y, r() * 6.28), O.set(w * EN[t], w * (.8 + r() * .45), w * EN[t]))); im.setColorAt(k, c.set(RENK[t][Math.floor(r() * RENK[t].length)]).multiplyScalar(.95 + r() * .3)); }); im.computeBoundingSphere(); im.receiveShadow = true; im.userData.ot = true; im.userData.tam = l[t].length; g.add(im); }
  const tas = l[4], q = new THREE.InstancedMesh(tasGeo(), tasMal(), tas.length); tas.forEach((i, k) => { const s = v[i + 3]; q.setMatrixAt(k, M4.compose(P.set(v[i], v[i + 1] + s * .25, v[i + 2]), Q.setFromEuler(e.set((r() - .5) * .6, r() * 6.28, (r() - .5) * .6)), O.set(s * (1 + r() * .7), s, s))); q.setColorAt(k, c.setScalar(.85 + r() * .4)); }); q.computeBoundingSphere(); q.receiveShadow = true; g.add(q);
  return g;
}
/** Yamaçtaki kireçtaşı kayalar */
export function kayalar(mk: Maki[]) {
  const r = sira(5), mal = tasMal(), l = mk.filter((a, i) => i % 6 === 0 && Math.hypot(a.x, a.z) < 240), c = new THREE.Color(), e = new THREE.Euler(), grup = new THREE.Group(), T: [THREE.Matrix4, number][][] = [[], []];
  for (const a of l) { const s = (r() > .9 ? .95 : .28) * (.6 + r()); M4.compose(P.set(a.x + 1.6 + r(), a.y - s * .18, a.z + (r() - .5) * 2), Q.setFromEuler(e.set((r() - .5) * .5, r() * 6.28, (r() - .5) * .5)), O.set(s * (1 + r() * .7), s, s)); T[Math.hypot(a.x, a.z) < (s > .5 ? 110 : 45) ? 0 : 1].push([M4.clone(), .8 + r() * .45]); }
  T.forEach((q, k) => { if (!q.length) return; const im = new THREE.InstancedMesh(tasGeo(k ? 0 : 1), mal, q.length); q.forEach(([m, t], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c.setScalar(t)); }); im.computeBoundingSphere(); im.receiveShadow = false; grup.add(im); }); return grup;
}
