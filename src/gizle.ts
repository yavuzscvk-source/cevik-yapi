import * as THREE from 'three';
import { useS } from './store';
import { IKI, ortak as plan } from './veri';
// Kamera binanın çevresinde dönerken görüşü kapatan komşu bina yere iner, kamera geçince geri yükselir.
const N = 4, A = Array.from({ length: N }, () => new THREE.Vector4()), B = Array.from({ length: N }, () => new THREE.Vector4(0, 0, 0, 1));
/** Gölgelendirici eki: seçili komşunun kutusuna düşen köşeler zemine doğru bastırılır. */
export const GIZLE = (s: THREE.WebGLProgramParametersWithUniforms) => { s.uniforms.uGA = { value: A }; s.uniforms.uGB = { value: B };
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uGA[4], uGB[4];').replace('vW = (modelMatrix * wq).xyz;', `vW = (modelMatrix * wq).xyz;
    for (int i = 0; i < 4; i++) if (uGB[i].w < .999) { vec2 gq = vW.xz - uGA[i].xy; gq = vec2(gq.x * uGA[i].z + gq.y * uGA[i].w, gq.y * uGA[i].z - gq.x * uGA[i].w); if (abs(gq.x) < uGB[i].x && abs(gq.y) < uGB[i].y) { vW.y = mix(uGB[i].z - 9., vW.y, uGB[i].w); mvPosition = viewMatrix * vec4(vW, 1.); gl_Position = projectionMatrix * mvPosition; } }`); };
/** Arazi eki: komşu yere inmişken altındaki pişmiş gölge açılır, yerde koyu leke kalmaz. */
export const GIZLE_YER = (s: THREE.WebGLProgramParametersWithUniforms) => { s.uniforms.uGA = { value: A }; s.uniforms.uGB = { value: B };
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uGA[4], uGB[4]; varying float vGz;').replace('vW = (modelMatrix * wq).xyz;', `vW = (modelMatrix * wq).xyz; vGz = 0.;
    for (int i = 0; i < 4; i++) if (uGB[i].w < .999) { vec2 gq = vW.xz - uGA[i].xy; gq = abs(vec2(gq.x * uGA[i].z + gq.y * uGA[i].w, gq.y * uGA[i].z - gq.x * uGA[i].w)) - uGB[i].xy; float gk = (1. - uGB[i].w) * smoothstep(9., 1., length(max(gq, 0.))); vB.x = mix(vB.x, max(vB.x, .86), gk); vGz = max(vGz, gk); }`);
  // inmiş binanın önbellekteki güneş gölgesi de silinir
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGz;').replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(/\? (getShadow\( directionalShadowMap[^;]*?\)) : 1\.0;/g, '? mix($1, 1., vGz) : 1.0;')); };
const K = plan.komsu.map(([x, z, w, d, r, y, h]) => ({ x, z, w, d, c: Math.cos(r), s: Math.sin(r), y, h, k: 1 }));
const HEDEF = IKI ? [[-17, 2, -4], [-9, 2, -5], [0, 4, -4.5], [9, 6, -4], [18, 7, -3], [-17, 9, 0], [-9, 9, -4], [0, 9, -4], [9, 11, -4], [18, 11, 0], [-14, 6, 4], [0, 9, 4], [16, 9, 4]] : [[0, 1.5, 0], [0, 8, 0], [0, 16, 0], [-5.5, 5, -6.5], [5.5, 5, -6], [-5.5, 5, 6.5], [3.5, 5, 5], [-5.5, 14, -6.5], [5.5, 14, -6], [-5.5, 14, 6.5], [3.5, 14, 5]];
/** Işın kutuya giriyor mu? (kutunun kendi ekseninde dilim testi) */
function kapar(q: (typeof K)[0], c: THREE.Vector3, h: number[], pay: number) {
  const f = (x: number, z: number) => [x * q.c + z * q.s, z * q.c - x * q.s], a = f(c.x - q.x, c.z - q.z), b = f(h[0] - c.x, h[2] - c.z), o = [a[0], c.y - q.y, a[1]], d = [b[0], h[1] - c.y, b[1]], mn = [-q.w - pay, -9, -q.d - pay], mx = [q.w + pay, q.h + pay * .6, q.d + pay]; let t0 = 0, t1 = 1;
  for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-6) { if (o[i] < mn[i] || o[i] > mx[i]) return false; continue; } let p = (mn[i] - o[i]) / d[i], r = (mx[i] - o[i]) / d[i]; if (p > r) [p, r] = [r, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, r); if (t0 > t1) return false; } return true;
}
export function gizleGuncelle(cam: THREE.Camera, dt: number) {
  const dis = useS.getState().mod === 'dis', c = cam.position; let j = 0;
  for (const q of K) { const g = !dis ? 0 : HEDEF.reduce((n, h) => n + (kapar(q, c, h, 1.8) ? 1 : 0), 0), hed = g >= (q.k < .5 ? 1 : 2) ? 0 : 1; q.k += (hed - q.k) * (1 - Math.exp(-Math.max(0, Math.min(dt, .1)) * 7)); if (Math.abs(hed - q.k) < .004) q.k = hed;
    if (q.k < 1 && j < N) { A[j].set(q.x, q.z, q.c, q.s); B[j].set(q.w + 2.85, q.d + 2.85, q.y, q.k); j++; } }
  while (j < N) B[j++].w = 1;
}
