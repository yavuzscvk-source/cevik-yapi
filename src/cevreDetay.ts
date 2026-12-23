import * as THREE from 'three';
import { ISIK, doku, isikYama, sabitBake } from './malzeme';
import { plan } from './veri';
import type { Maki } from './maki';
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), O = new THREE.Vector3();
const sira = (t: number) => () => (t = (t * 48271) % 2147483647) / 2147483647;

/** Komşu binaların bütün pencereleri: tek doku atlası, iki InstancedMesh (yakın: denizlikli, uzak: düz). */
export function pencereler(v: Float32Array) {
  const g = new THREE.Group(), harita = doku('pencere'), r = sira(9); harita.wrapS = harita.wrapT = THREE.ClampToEdgeWrapping;
  const mal = isikYama(new THREE.MeshStandardMaterial({ map: harita, roughness: .5, envMapIntensity: 1.15 }), 0, false, s => {
    s.uniforms.uAk = ISIK.ak;
    s.vertexShader = 'attribute vec4 aT; varying vec4 vT;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvT = aT; if (uv.x >= 0.) { float ux = aT.z > .5 ? 1. - uv.x : uv.x; vMapUv = vec2((aT.x + .012 + ux * .976) * .25, (1. - aT.y + .012 + uv.y * .976) * .5); } else vMapUv = vec2(.004, .75);');
    s.fragmentShader = 'varying vec4 vT; uniform float uAk;\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec4 pk = texture2D(map, vMapUv); float camM = smoothstep(.6, .95, pk.a); diffuseColor.rgb *= pk.rgb;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.55, .07, camM);')
      .replace('#include <emissivemap_fragment>', 'float yan = step(.52, vT.w); float isl = dot(pk.rgb, vec3(.33)); totalEmissiveRadiance += uAk * camM * yan * (.10 + 1.5 * isl) * mix(vec3(1., .60, .27), vec3(1., .82, .58), fract(vT.w * 13.)) * (.45 + fract(vT.w * 29.) * .8);');
  });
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

function arabaGeo() {
  const parca: [THREE.BufferGeometry, number, number][] = [], ek = (g: THREE.BufferGeometry, renk: number, bake = .7) => parca.push([g.index ? g.toNonIndexed() : g, renk, bake]);
  const profil = (p: number[][], w: number, b: number) => { const s = new THREE.Shape(); p.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, steps: 1 }); g.translate(0, 0, -(w - 2 * b) / 2); return g; };
  // renk: 0 kaporta (örnek rengi), 1 cam, 2 lastik/koyu, 3 far, 4 stop, 5 jant
  ek(profil([[-2.05, .34], [-2.08, .62], [-2.0, .84], [-1.55, .93], [1.02, .96], [1.72, .84], [2.06, .66], [2.1, .36], [1.72, .27], [-1.72, .27]], 1.76, .07), 0);
  ek(profil([[-1.62, .92], [-1.18, 1.36], [-.95, 1.4], [.2, 1.4], [.98, .94]], 1.5, .05), 1); ek(profil([[-1.12, 1.385], [-.95, 1.435], [.12, 1.435], [.26, 1.385]], 1.44, .04), 0);
  for (const z of [-.755, .755]) { for (const [x0, x1] of [[-.5, -.42]]) { const b = new THREE.BoxGeometry(x1 - x0, .46, .04); b.translate((x0 + x1) / 2, 1.16, z); ek(b, 0); } const e = new THREE.BoxGeometry(3.1, .08, .06); e.translate(0, .3, z * 1.12); ek(e, 2); }
  for (const x of [-1.28, 1.3]) for (const z of [-.8, .8]) { const t = new THREE.CylinderGeometry(.325, .325, .22, 18); t.rotateX(Math.PI / 2); t.translate(x, .325, z); ek(t, 2); const j = new THREE.CylinderGeometry(.205, .205, .23, 10); j.rotateX(Math.PI / 2); j.translate(x, .325, z); ek(j, 5); }
  for (const z of [-.62, .62]) { const f = new THREE.BoxGeometry(.1, .13, .36); f.translate(2.07, .66, z); ek(f, 3); const s = new THREE.BoxGeometry(.08, .15, .32); s.translate(-2.1, .72, z); ek(s, 4); }
  const p: number[] = [], n: number[] = [], tn: number[] = [], b: number[] = []; for (const [g, renk, bk] of parca) { p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) { tn.push(renk); const y = g.attributes.position.getY(i), v = Math.sqrt(Math.min(.85, bk * (.35 + y * .5))); b.push(v, .2, v, .2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(tn, 1)); g.setAttribute('_bake', new THREE.Float32BufferAttribute(b, 4)); return g;
}
const RENK = ['#f2f2f0', '#f2f2f0', '#e9e9e6', '#a9adb0', '#5b6065', '#1d1f22', '#7d1a1c', '#274b73', '#c9c4b8'];
/** Park etmiş araçlar ve D-400'de akan trafik (tek çizim). */
export function arabalar() {
  const mal = isikYama(new THREE.MeshStandardMaterial({ roughness: .35, metalness: .15, envMapIntensity: .9 }), 0, false, s => {
    s.uniforms.uAk = ISIK.ak; s.vertexShader = 'attribute float aR; varying float vR;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = aR;');
    s.fragmentShader = 'varying float vR; uniform float uAk;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif (vR > .5) diffuseColor.rgb = vR < 1.5 ? vec3(.018, .024, .03) : vR < 2.5 ? vec3(.02) : vR < 3.5 ? vec3(.85) : vR < 4.5 ? vec3(.45, .02, .02) : vec3(.42);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vR > .5 && vR < 1.5 ? .05 : vR > 1.5 && vR < 2.5 ? .9 : roughness;').replace('#include <emissivemap_fragment>', 'if (vR > 2.5 && vR < 4.5) totalEmissiveRadiance += uAk * (vR < 3.5 ? vec3(2.4, 2.1, 1.6) : vec3(1.1, .04, .02));');
  });
  const r = sira(31), g = arabaGeo(), park: [number, number, number, number][] = [], s = plan.yollar.sokak, yer = (i: number, yan: number, d = 0) => { const a = s[i], b = s[i + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2]), ux = (b[0] - a[0]) / L, uz = (b[2] - a[2]) / L; park.push([a[0] - uz * yan, a[1] - .02, a[2] + ux * yan, Math.atan2(-uz, ux) + d]); };
  s.forEach((a, i) => { const u = Math.hypot(a[0], a[2]); if (i < s.length - 1 && u > 26 && u < 170 && i % 2 === 0 && r() < .5) yer(i, r() < .6 ? 3.9 : -4.1, r() < .5 ? Math.PI : 0); });
  park.push([-15.6, 2.05, 1.5, Math.PI / 2 + .03], [-13.2, 2.45, 7.6, -Math.PI / 2]);
  const akan = 16, im = new THREE.InstancedMesh(g, mal, park.length + akan), c = new THREE.Color(); park.forEach(([x, y, z, a], i) => { M4.compose(P.set(x, y, z), Q.setFromAxisAngle(Y, a), O.setScalar(.96 + r() * .08)); im.setMatrixAt(i, M4); }); for (let i = 0; i < park.length + akan; i++) im.setColorAt(i, c.set(RENK[Math.floor(r() * RENK.length)]));
  im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true;
  const y = plan.yollar.d400, bas = Array.from({ length: akan }, () => [r() * (y.length - 1), .9 + r() * .4]);
  const yurut = (t: number) => { for (let i = 0; i < akan; i++) { const yon = i % 2 ? 1 : -1, n = y.length - 1; let k = (bas[i][0] + yon * t * bas[i][1] * 1.6) % n; if (k < 0) k += n; const j = Math.min(n - 1, Math.floor(k)), f = k - j, a = y[j], b = y[j + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2]), ux = (b[0] - a[0]) / L, uz = (b[2] - a[2]) / L, yan = yon * (4.3 + (i % 4 > 1 ? 3.4 : 0)) ; M4.compose(P.set(a[0] + (b[0] - a[0]) * f - uz * yan, a[1] + (b[1] - a[1]) * f + .02, a[2] + (b[2] - a[2]) * f + ux * yan), Q.setFromAxisAngle(Y, Math.atan2(-uz * yon, ux * yon)), O.setScalar(1)); im.setMatrixAt(park.length + i, M4); } im.instanceMatrix.needsUpdate = true; };
  yurut(0); return { im, yurut };
}

/** Yamaçtaki kireçtaşı kayalar */
export function kayalar(mk: Maki[]) {
  const r = sira(5), g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); const k = .72 + .38 * Math.abs(Math.sin(P.x * 3.1 + P.y * 2.3) * Math.cos(P.z * 2.7 + P.x)); p.setXYZ(i, P.x * k, P.y * k * .62, P.z * k); } g.computeVertexNormals();
  const b = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) { const v = Math.sqrt(.42 + .4 * Math.max(0, p.getY(i))); b.set([v, .1, v, .1], i * 4); } g.setAttribute('_bake', new THREE.BufferAttribute(b, 4)); g.deleteAttribute('uv'); const u = new Float32Array(p.count * 2); g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
  const mal = isikYama(new THREE.MeshStandardMaterial({ color: '#d3cbbd', map: doku('beton'), roughness: 1, envMapIntensity: .2 }), 2.2), l = mk.filter((a, i) => i % 6 === 0 && Math.hypot(a.x, a.z) < 240), im = new THREE.InstancedMesh(g, mal, l.length), c = new THREE.Color(), e = new THREE.Euler();
  l.forEach((a, i) => { const s = (r() > .9 ? .95 : .28) * (.6 + r()); M4.compose(P.set(a.x + 1.6 + r(), a.y - s * .18, a.z + (r() - .5) * 2), Q.setFromEuler(e.set((r() - .5) * .5, r() * 6.28, (r() - .5) * .5)), O.set(s * (1 + r() * .7), s, s)); im.setMatrixAt(i, M4); im.setColorAt(i, c.setScalar(.8 + r() * .45)); }); im.computeBoundingSphere(); im.receiveShadow = false; return im;
}
