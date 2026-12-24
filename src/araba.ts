import * as THREE from 'three';
import { ISIK, isikYama } from './malzeme';
import { arabaGeo } from './cevreDetay';
import { gelenYurut } from './gelen';
import { PARKLI } from './fizik';
import { giris, useS } from './store';
import { IKI, disarida, plan } from './veri';
// Araçlar: 4 gövde (sedan, SUV, lüks sedan, Mercedes) x 3 ayrıntı. Kameraya yakın olan tam model, sonra sade model, çok uzakta kaba kütle.
const TUR = ['sedan', 'suv', 'luks', 'mercedes'] as const, M4 = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), BIR = new THREE.Vector3(1, 1, 1), O = new THREE.Vector3();
const RENK = ['#f4f4f2', '#f4f4f2', '#f0f0ee', '#b4b8bb', '#8b9094', '#4b5054', '#101113', '#101113', '#6e1216', '#16304f', '#b9b3a6'];
type Arac = { x: number; y: number; z: number; a: number; e: number; t: number; r: THREE.Color };
const Z = new THREE.Vector3(0, 0, 1), Q2 = new THREE.Quaternion(), don = (a: number, e: number) => Q.setFromAxisAngle(Y, a).multiply(Q2.setFromAxisAngle(Z, e)); // yön, sonra yokuş eğimi
const sira = (s: number) => () => (s = (s * 48271) % 2147483647) / 2147483647;
// Plaka: bütün araçlarda proje adı (gerçek plaka değildir)
function plaka() { if (typeof document === 'undefined') return new THREE.Texture(); const c = document.createElement('canvas'), k = c.getContext('2d')!; c.width = 512; c.height = 112; k.fillStyle = '#f4f4f0'; k.fillRect(0, 0, 512, 112); k.fillStyle = '#1c4fa3'; k.fillRect(0, 0, 50, 112); k.fillStyle = '#fff'; k.font = 'bold 30px Arial, sans-serif'; k.textAlign = 'center'; k.fillText('TR', 25, 100); k.fillStyle = '#141414'; k.font = 'bold 74px "Arial Narrow", Arial, sans-serif'; k.fillText('ÇEVİK YAPI', 283, 83, 440); k.strokeStyle = '#1b1b1b'; k.lineWidth = 6; k.strokeRect(3, 3, 506, 106); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
// yakin: iki katlı boya (sedef pullu taban + vernik), far ve stop camında iç yapı, plaka yazısı, toz, dönen teker
function boya(yakin: boolean) {
  const m = yakin ? new THREE.MeshPhysicalMaterial({ roughness: .34, metalness: 0, clearcoat: 1, clearcoatRoughness: .035, envMapIntensity: 1.1 }) : new THREE.MeshStandardMaterial({ roughness: .17, metalness: 0, envMapIntensity: 1.15 });
  return isikYama(m, 0, false, s => {
    s.uniforms.uAk = ISIK.ak; if (yakin) s.uniforms.uPl = { value: plaka() };
    s.vertexShader = `attribute float _ar; varying float vR;\n${yakin ? 'attribute vec4 aPar; attribute float aDon; varying vec3 vY; varying vec2 vPu;\n' : ''}` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvR = _ar;${yakin ? ' vY = position; vPu = aPar.zw; if (aPar.y > 0.) { float dc = cos(aDon), ds = sin(aDon); vec2 dq = transformed.xy - aPar.xy; transformed.xy = aPar.xy + vec2(dq.x * dc + dq.y * ds, dq.y * dc - dq.x * ds); }' : ''}`);
    if (yakin) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nif (aPar.y > 0.) { float dc = cos(aDon), ds = sin(aDon); objectNormal.xy = vec2(objectNormal.x * dc + objectNormal.y * ds, objectNormal.y * dc - objectNormal.x * ds); }');
    s.fragmentShader = `varying float vR; uniform float uAk; ${yakin ? 'varying vec3 vY; varying vec2 vPu; uniform sampler2D uPl; float ph(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }' : ''} const vec4 AK[8] = vec4[8](vec4(1., 1., 1., .17), vec4(.012, .017, .021, .03), vec4(.021, .021, .022, .72), vec4(.72, .75, .79, .06), vec4(.38, .012, .014, .12), vec4(.56, .57, .59, .2), vec4(.009, .009, .01, .12), vec4(.8, .8, .77, .5));\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nint sn = int(vR + .5); vec4 ak = AK[sn]; float isk = 1.; if (sn > 0) diffuseColor.rgb = ak.rgb;
      ${yakin ? `if (sn == 0) { ak.a = .36; float pz = length(vViewPosition); diffuseColor.rgb *= 1. + (ph(floor(vY.xz * 900.) + floor(vY.y * 900.)) - .5) * .2 * (1. - smoothstep(.02, .5, diffuseColor.r)) * smoothstep(9., 2., pz); }
      if (sn == 3) { vec2 f = vec2(vY.z * 46., vY.y * 46.); float cz = smoothstep(.1, .42, abs(fract(f.x) - .5)) * smoothstep(.08, .4, abs(fract(f.y) - .5)), md = smoothstep(.33, .05, length(fract(vec2(vY.z * 9.5, vY.y * 9.5 + .2)) - .5)); isk = .28 + .5 * cz + 1.5 * md; diffuseColor.rgb = mix(vec3(.16, .17, .19), vec3(.86, .88, .92), clamp(cz * .55 + md, 0., 1.)); }
      if (sn == 4) { float cz = smoothstep(.12, .4, abs(fract(vY.z * 38.) - .5)) * smoothstep(.1, .4, abs(fract(vY.y * 52.) - .5)), bt = smoothstep(.2, .32, abs(fract(vY.y * 13.) - .5)); isk = .35 + .9 * bt + .5 * cz; diffuseColor.rgb = mix(vec3(.16, .004, .006), vec3(.62, .02, .022), .25 + .5 * bt + .25 * cz); }
      if (sn == 7 && vPu.x > -.5) diffuseColor.rgb = texture2D(uPl, vPu).rgb * .9;
      if (sn != 1) { float tz = smoothstep(.62, .12, vY.y) * (sn == 2 || sn == 5 ? .3 : .09) * (.7 + .3 * ph(floor(vY.xz * 40.))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.36, .31, .25), tz); ak.a = mix(ak.a, .85, tz); }` : ''}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = ak.a;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = sn == 5 ? .85 : 0.;')
      .replace('#include <emissivemap_fragment>', 'if (sn == 3 || sn == 4) totalEmissiveRadiance += uAk * isk * (sn == 3 ? vec3(2.6, 2.4, 2.) : vec3(1.3, .04, .02));')
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\n${yakin ? 'material.clearcoat *= sn == 2 || sn == 5 || sn == 7 ? 0. : 1.; if (sn == 0) material.clearcoat *= 1. - smoothstep(.5, .1, vY.y) * .5;' : ''}`);
  }, 'arac' + yakin);
}
// pişmiş ışık: alt kısımlar yerden gölgede; ölçü çözülmüş (float) konumlardan
const AKS: Record<string, [number, number, number]> = { sedan: [1.387, -1.287, .315], suv: [1.32, -1.365, .345], luks: [1.607, -1.253, .36], mercedes: [1.653, -1.395, .345] };
function hazirla(m: THREE.Mesh, tur?: string) {
  const g = m.geometry.clone(), p = g.attributes.position, n = p.count, v = new Float32Array(n * 3), b = new Float32Array(n * 4), w = new THREE.Vector3(), nr = g.attributes.normal; m.updateWorldMatrix(true, false);
  for (let i = 0; i < n; i++) { w.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); w.toArray(v, i * 3); const q = Math.sqrt(Math.min(.9, (.3 + w.y * .42) * (.72 + .28 * nr.getY(i)))); b.set([q, .2, q, .2], i * 4); }
  if (tur) { // xy: teker merkezi (0 → dönmez), zw: plaka dokusu
    const q = new Float32Array(n * 4), sn = g.attributes._ar, [on, ar, R] = AKS[tur], k = [1, -1].map(() => [1e9, -1e9, 1e9, -1e9]); for (let i = 0; i < n; i++) { q[i * 4 + 2] = -1; const s = Math.round(sn.getX(i)), x = v[i * 3], y = v[i * 3 + 1], z = v[i * 3 + 2]; if ((s === 2 || s === 5) && Math.abs(z) > .5) for (const a of [on, ar]) if (Math.hypot(x - a, y - R) < R * 1.03) { q[i * 4] = a; q[i * 4 + 1] = R; } if (s === 7) { const b2 = k[x > 0 ? 0 : 1]; b2[0] = Math.min(b2[0], z); b2[1] = Math.max(b2[1], z); b2[2] = Math.min(b2[2], y); b2[3] = Math.max(b2[3], y); } }
    // bir üçgenin bütün köşeleri tekerdeyse döner (komşu parçalar gerilmesin)
    const ix = g.index!; for (let i = 0; i < ix.count; i += 3) { const a = [0, 1, 2].map(j => ix.getX(i + j) * 4); if (a.some(j => !q[j + 1])) for (const j of a) q[j + 1] = 0; }
    for (let i = 0; i < n; i++) if (Math.round(sn.getX(i)) === 7) { const o = v[i * 3] > 0, [z0, z1, y0, y1] = k[o ? 0 : 1], u = (v[i * 3 + 2] - z0) / (z1 - z0), en = z1 - z0; if (en < .7) { q[i * 4 + 2] = o ? 1 - u : u; q[i * 4 + 3] = (v[i * 3 + 1] - y0) / (y1 - y0); } } g.setAttribute('aPar', new THREE.BufferAttribute(q, 4)); }
  g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.setAttribute('_bake', new THREE.BufferAttribute(b, 4)); return g;
}
// gölge vekili: 60 üçgenlik yan profil
function kutle() { const h = new THREE.Shape([[-2.1, .3], [-2.08, .85], [-1.6, .95], [-.95, 1.42], [.25, 1.42], [1, .95], [2, .72], [2.1, .3], [1.62, .3], [1.62, .05], [1, .05], [1, .3], [-1, .3], [-1, .05], [-1.62, .05], [-1.62, .3]].map(p => new THREE.Vector2(p[0], p[1]))), g = new THREE.ExtrudeGeometry(h, { depth: 1.6, bevelEnabled: false }); g.translate(0, 0, -.8); return g; }
export function araclar(sahne: THREE.Object3D) {
  const grup = new THREE.Group(), mal = boya(false), malY = boya(true), r = sira(31), l: Arac[] = [], renk = () => new THREE.Color(RENK[Math.floor(r() * RENK.length)]), tur = () => { const q = r(); return q < .45 ? 0 : q < .82 ? 1 : q < .92 ? 2 : 3; };
  const ek = (x: number, y: number, z: number, a: number, t = tur(), c: string | null = null, e = 0) => l.push({ x, y, z, a, e, t, r: c ? new THREE.Color(c) : renk() });
  // parselde: siyah Mercedes ve beyaz SUV; komşu bahçe yolunda iki araç; sokak boyunda park edenler
  for (const [x, z, a, t, c, y] of PARKLI) ek(x, y + .012, z, a, t, c);
  if (!IKI) for (const [x, z, a, t, c] of plan.bahceYolu.araclar as [number, number, number, number, string][]) { const Yy = plan.bahceYolu.y, h = (q: number) => { const i = Math.max(0, Yy.findIndex(v => v[0] >= q) - 1), k = (q - Yy[i][0]) / (Yy[i + 1][0] - Yy[i][0]); return Yy[i][1] + (Yy[i + 1][1] - Yy[i][1]) * k; }, on = h(z - Math.sin(a) * 1.4), ar = h(z + Math.sin(a) * 1.4); ek(x, (on + ar) / 2, z, a, t, c, Math.atan2(on - ar, 2.8)); }
  for (const [x, y, z, a, e] of plan.parkEden) ek(x, y, z, a, undefined, null, e);
  const park = l.length, akan = plan.yollar.akan ?? 16, gelen = park + akan; for (let i = 0; i < akan; i++) ek(0, 0, 0, 0); if (!IKI) ek(0, 0, 0, 0, 0, '#f4f4f2');
  const yeni = (g: THREE.BufferGeometry, m: THREE.Material, n: number) => { const im = new THREE.InstancedMesh(g, m, n); im.frustumCulled = false; im.receiveShadow = true; im.visible = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.setColorAt(0, new THREE.Color()); grup.add(im); return im; };
  const bul = (ad: string, tur?: string) => { let m: THREE.Mesh | null = null; sahne.traverse(o => { if ((o as THREE.Mesh).isMesh && (o.name === ad || o.parent?.name === ad)) m = o as THREE.Mesh; }); return hazirla(m!, tur); };
  const kaba = arabaGeo(); kaba.setAttribute('_ar', kaba.attributes.aR); kaba.deleteAttribute('aR');
  const im = [...TUR.map(t => { const g = bul(t + '-yakin', t); g.setAttribute('aDon', new THREE.InstancedBufferAttribute(new Float32Array(10), 1).setUsage(THREE.DynamicDrawUsage)); return yeni(g, malY, 10); }), ...TUR.map(t => yeni(bul(t + '-uzak'), mal, 30)), yeni(kaba, mal, l.length)], say = new Array(im.length).fill(0);
  // yer gölgesi: aracın altında yumuşak leke; güneş gölgesi için duran araçların görünmeyen vekilleri
  const lg = new THREE.PlaneGeometry(5.5, 2.7); lg.rotateX(-Math.PI / 2); const leke = new THREE.InstancedMesh(lg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, vertexShader: 'varying vec2 u; void main() { u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; void main() { vec2 q = abs(u); float a = smoothstep(1., .62, q.x) * smoothstep(1., .5, q.y); gl_FragColor = vec4(0., 0., 0., 1. - sqrt(1. - a * .78)); }' }), 24); leke.frustumCulled = false; leke.renderOrder = 1; leke.count = 0; grup.add(leke);
  const vg = kutle(), yk = l.slice(0, park).filter(c => Math.hypot(c.x, c.z) < 70); const vekil = new THREE.InstancedMesh(vg, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), yk.length); yk.forEach((c, i) => vekil.setMatrixAt(i, M4.compose(P.set(c.x, c.y, c.z), don(c.a, c.e), O.set(1.03, c.t === 1 ? 1.1 : .9, .95)))); vekil.castShadow = true; vekil.frustumCulled = false; grup.add(vekil);
  const y = plan.yollar.d400, serit = (i: number) => (plan.yollar.yan ? i % 2 : i % 4), kac = plan.yollar.yan ? 2 : 4, bas = Array.from({ length: akan }, (_, i) => { const s = serit(i), n = Math.ceil((akan - s) / kac); return [(Math.floor(i / kac) + .2 + r() * .45) / n * (y.length - 1), [1.05, .95, 1.22, 1.14][s]]; }); // aynı şeritte hız ortak, aralık eşit: araçlar birbirinin içinden geçmez
  let sonX = NaN, sonZ = 0, teker = 0;
  const zaman = [0, 0, 0, 0], tempo = [1, 1, 1, 1]; let tOnce = NaN; // şerit başına saat: önünde yürüyen biri varsa o şerit yavaşlayıp durur
  const yurut = (t: number, kam: THREE.Vector3) => {
    const yr = useS.getState(), yaya = yr.mod === 'yuru' && disarida(yr.oda), gec = isFinite(tOnce) ? Math.max(0, Math.min(.5, t - tOnce)) : 0; tOnce = t;
    for (let s = 0; s < kac; s++) { let dur = false; if (yaya) for (let i = s; i < akan; i += kac) { const q = l[park + i], dx = giris.x - q.x, dz = giris.z - q.z, u = dx * Math.cos(q.a) - dz * Math.sin(q.a), v = dx * Math.sin(q.a) + dz * Math.cos(q.a); if (u > 0 && u < 9 && Math.abs(v) < 1.6) dur = true; } tempo[s] += ((dur ? 0 : 1) - tempo[s]) * Math.min(1, gec * (dur ? 6 : 1.5)); zaman[s] += gec * tempo[s]; }
    for (let i = 0; i < akan; i++) { const yon = i % 2 ? 1 : -1, n = y.length - 1; let k = (bas[i][0] + yon * zaman[serit(i)] * bas[i][1] * 1.6) % n; if (k < 0) k += n; const j = Math.min(n - 1, Math.floor(k)), f = k - j, a = y[j], b = y[j + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2]), ux = (b[0] - a[0]) / L, uz = (b[2] - a[2]) / L, yan = yon * (plan.yollar.yan ?? 4.3 + (i % 4 > 1 ? 3.4 : 0)), q = l[park + i]; q.x = a[0] + (b[0] - a[0]) * f - uz * yan; q.y = a[1] + (b[1] - a[1]) * f + .02; q.z = a[2] + (b[2] - a[2]) * f + ux * yan; q.a = Math.atan2(-uz * yon, ux * yon); q.e = Math.atan2(b[1] - a[1], L) * yon; }
    const o = useS.getState(), q0 = l[gelen]; if (q0) { const g = gelenYurut(t, o.mod === 'yuru' && o.yuruKat === 0 ? giris : null); q0.x = g.p.x; q0.y = g.p.y; q0.z = g.p.z; q0.a = g.a; q0.e = g.e; if (isFinite(sonX)) { const dx = g.p.x - sonX, dz = g.p.z - sonZ, u = Math.hypot(dx, dz); if (u < 2) teker += u * Math.sign(dx * Math.cos(g.a) - dz * Math.sin(g.a)); } sonX = g.p.x; sonZ = g.p.z; }
    const kal = useS.getState().kalite, d1 = kal === 'yuksek' ? 52 : kal === 'orta' ? 40 : 9, d2 = kal === 'dusuk' ? 80 : 130; say.fill(0); let nl = 0;
    for (const c of l) { const u = Math.hypot(c.x - kam.x, c.y - kam.y, c.z - kam.z); let k = u < d1 && say[c.t] < 10 ? c.t : u < d2 && say[4 + c.t] < 30 ? 4 + c.t : 8; const m = im[k]; if (k < 4) { const d = m.geometry.attributes.aDon as THREE.InstancedBufferAttribute, v = c === q0 ? teker / AKS[TUR[c.t]][2] : 0; if (d.getX(say[k]) !== v) { d.setX(say[k], v); d.needsUpdate = true; } } M4.compose(P.set(c.x, c.y, c.z), don(c.a, c.e), BIR); m.setMatrixAt(say[k], M4); m.setColorAt(say[k]++, c.r); if (u < 70 && nl < 24) { M4.elements[13] += .02; leke.setMatrixAt(nl++, M4); } }
    im.forEach((m, k) => { m.visible = say[k] > 0; m.count = say[k]; if (say[k]) { m.instanceMatrix.needsUpdate = true; m.instanceColor!.needsUpdate = true; } }); leke.count = nl; leke.visible = nl > 0; leke.instanceMatrix.needsUpdate = true;
  };
  return { grup, yurut };
}
