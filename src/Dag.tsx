'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GUR, ISIK, PUS, PUSF, SIK, doku, gurT, GOKAC } from './malzeme';
import { orman } from './maki';
import { useS } from './store';
import { IKI, MODEL, ortak as plan } from './veri';
// Toroslar: arazinin bittiği yerden (3,3 km) 52 km'ye kadar gerçek yükseklik; renk Sentinel-2 uydu görüntüsünden (model/kaynak/uydu.py). Tek çizim; ışık ve pus burada hesaplanır.
const R0 = 3200, R1 = 52000, H = 96, A = 720; // uydu.py ile aynı
// Sarıcalar: gerçek yükseklik geniş açıda gözün gördüğünden alçak durur; dağlar %25 yükseltilir (yakın arazi gerçek kotunda kalır)
const BUYUT = .25;
let yk: Int16Array | null = null;
/** Dağın (3,2 km ötesi) sahnedeki yüksekliği; uçuşta yere çarpmamak için */
export function yerY(x: number, z: number) { if (!yk) return plan.deniz; const u = Math.min(H - 1.001, Math.max(0, Math.log(Math.hypot(x, z) / R0) / Math.log(R1 / R0) * (H - 1))), v = ((Math.atan2(z, x) / Math.PI / 2 + 1) % 1) * A, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, k = (a: number, b: number) => yk![a * A + b % A]; return Math.max(plan.deniz, (k(i, j) * (1 - g) + k(i, j + 1) * g) * (1 - f) + (k(i + 1, j) * (1 - g) + k(i + 1, j + 1) * g) * f + plan.deniz); }
function ag(b: ArrayBuffer) {
  const h = yk = new Int16Array(b); if (IKI) for (let i = 0; i < H; i++) { const k = 1 + BUYUT * THREE.MathUtils.smoothstep(i / (H - 1), .04, .3); for (let j = 0; j < A; j++) if (h[i * A + j] > 0) h[i * A + j] = h[i * A + j] * k; }
  const n = A + 1, p = new Float32Array(n * H * 3), uv = new Float32Array(n * H * 2), ix: number[] = [], y = (i: number, j: number) => h[i * A + (j % A)];
  for (let i = 0; i < H; i++) for (let j = 0; j < n; j++) { const r = R0 * (R1 / R0) ** (i / (H - 1)), a = j / A * Math.PI * 2, k = i * n + j; p.set([Math.cos(a) * r, y(i, j) + plan.deniz, Math.sin(a) * r], k * 3); uv.set([j / A, 1 - i / (H - 1)], k * 2); }
  for (let i = 0; i < H - 1; i++) for (let j = 0; j < A; j++) { if (Math.max(y(i, j), y(i + 1, j), y(i, j + 1), y(i + 1, j + 1)) < 0) continue; const k = i * n + j; ix.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); } // yalnız deniz olan kareler atlanır
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix); return g;
}
export default function Dag({ hazir }: { hazir: () => void }) {
  const [g, setG] = useState<THREE.BufferGeometry | null>(null);
  useEffect(() => { fetch(MODEL + 'dag.bin').then(r => { if (!r.ok) throw new Error('dag'); return r.arrayBuffer(); }).then(b => setG(ag(b))).catch(() => undefined).finally(hazir); }, []); // eslint-disable-line
  const m = useMemo(() => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uD: { value: doku('dag_u') }, uN: { value: doku('dag_un', false) }, uGr: { value: gurT() }, uK: { value: doku('kayalik') }, uKn: { value: doku('kayalik_n', false) }, uC: { value: doku('ucurum', false) }, uS: ISIK.gokT, uA: ISIK.gokA, uArk: ISIK.ark, uGk: ISIK.gokK, uGok: ISIK.gok, uL: ISIK.gyon, uLR: ISIK.gren, uB: ISIK.bulut, uIs: ISIK.islak, uT: ISIK.t, uSi: ISIK.sis, uPa: { value: PUS.a } },
    // Uzak derinlik sıkıştırılır: ova ile deniz aynı derinliğe yuvarlanıp titreşmez
    vertexShader: 'varying vec3 vW; varying vec2 vU; void main() { vW = position; vU = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); float w = gl_Position.w; if (w > 1.) { float u = w < 4700. ? w * .97 : 4559. + (w - 4700.) * .15; vec4 q = projectionMatrix * vec4(0., 0., -u, 1.); gl_Position.z = q.z / q.w * w; } }',
    fragmentShader: `#include <common>
      varying vec3 vW; varying vec2 vU; uniform sampler2D uD, uN, uS, uK, uKn, uC; uniform float uA, uArk, uB, uIs, uT; uniform vec3 uGok, uL, uLR; uniform vec4 uSi, uPa; ${GUR} ${GOKAC} ${PUSF}
      vec3 gok(vec3 d) { vec3 d0 = d; float c = cos(uA), s = sin(uA); d = normalize(vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z)); return gokIsi(gokAc(textureLod(uS, vec2(atan(d.z, d.x) * RECIPROCAL_PI2 + .5, (asin(d.y) * RECIPROCAL_PI + .03125) / .53125), 4.).rgb), d0, uL) * uArk; }
      void main() {
        if (vW.y < ${(plan.deniz + .5).toFixed(1)} || max(abs(vW.x), abs(vW.z)) < 3285.) discard;
        vec3 a = texture2D(uD, vU).rgb, n = texture2D(uN, vU).xyz, V = vW - cameraPosition; float d = length(V), k = n.z * 2. - 1.;
        vec3 N; N.xz = (n.xy * 2. - 1.) * 1.2; N.y = sqrt(max(.05, 1. - dot(N.xz, N.xz))); N = normalize(N); // sırt ve vadi biraz belirginleşir
        float yb = exp(-d / 9000.), yy = exp(-d / 2600.), g1 = gur(vW.xz / 210.), g2 = gur(vW.zx / 70. + vW.y / 40.), al = dot(a, vec3(.3, .55, .15)), yes = smoothstep(-.012, .014, a.g - a.r * .96);
        a = mix(vec3(al), a, .74) * vec3(.97, 1., .86) * min(.62 + 1.1 * al, .17 / max(.001, al)) * (.66 + .46 * g1 + .3 * g2) * (1. + .34 * k);
        // yamaç dokusu: iki ölçekte kayalık zemin (yinelenmesin diye döndürülür)
        vec2 p1 = vW.xz / 47., p2 = mat2(.8, .6, -.6, .8) * vW.xz / 173.; vec3 z1 = texture2D(uK, p1).rgb, z2 = texture2D(uK, p2).rgb; a *= mix(1., (dot(z1, vec3(1.3)) * yy + (1. - yy) * .8) * .55 + dot(z2, vec3(.65)) + .12, yb);
        vec2 kn = (texture2D(uKn, p1).xy - .5) * 1.5 * yy + (texture2D(uKn, p2).xy - .5) * 1.2 * yb;
        // Toros karstı: topraktan çıkan açık gri kireçtaşı sırtları ve aralarındaki koyu oluklar
        float o1 = gur(vW.xz / 38.), o2 = gur(mat2(.8, .6, -.6, .8) * vW.xz / 7.), o3 = gur(vW.zx / 2.3), sr = 1. - abs(o1 * 2. - 1.), kars = smoothstep(.50, .82, o2 * mix(.5, .34, yy) + o3 * .16 * yy + g2 * .3 + sr * .2 + (1. - N.y) * .5 - .12 * yes) * mix(.4, .85, yb);
        a = mix(a, vec3(.150, .134, .106) * (.45 + .75 * o2 + .5 * dot(z1, vec3(.9))), kars * .6); a *= 1. - .3 * smoothstep(.36, .18, o2) * yb * (1. - kars); kn += (vec2(o1, o2) - .5) * .7 * yb;
        // uçurum: dik yüzde yatay katmanlı kireçtaşı
        float dik = smoothstep(.86, .66, N.y + (g2 - .5) * .16); if (dik > .01) { vec2 t = normalize(vec2(-N.z, N.x) + 1e-4), cp = vec2(dot(t, vW.xz) / 120., vW.y / 105. + g1 * .12); vec3 c1 = texture2D(uC, cp).xyz, c2 = texture2D(uC, cp * 3.7 + .3).xyz; float kt = sin(vW.y / 7. + g1 * 9. + g2 * 4.) * .5 + .5, lu = c1.z + (c2.z - .5) * yy; a = mix(a, vec3(.185, .170, .148) * (.35 + 1.25 * lu) * (.84 + .28 * kt), dik * .82); kn += (c1.xy - .5) * 1.1 * dik * yb; }
        // çam ve makî: yakında tek tek taç (ışık alan tepe, koyu dip), uzakta öbek
        float ob = smoothstep(.42, .56, gur(vW.zx / 130.) * .6 + g2 * .4) * (.35 + .65 * yes) * smoothstep(1750., 900., vW.y + g1 * 400.) * (1. - dik * .8), ya = smoothstep(500., 1300., d) * exp(-d / 3400.); vec2 hq = vW.xz / 8.5, hc = floor(hq); float tac = 0.; vec2 tn = vec2(0.);
        if (ya > .02) for (int i = 0; i < 4; i++) { vec2 c = hc + vec2(float(i - (i / 2) * 2), float(i / 2)) - step(fract(hq), vec2(.5)), u = hq - c - .5 - (vec2(h21(c), h21(c + 7.3)) - .5) * .7; float r = .34 + .24 * h21(c + 3.1), q = 1. - dot(u, u) / (r * r); if (q > tac && h21(c + 11.7) < ob * 1.15) { tac = q; tn = u / r; } }
        float to = smoothstep(0., .25, tac) * ya; vec3 cam = vec3(.046, .058, .022) * (.75 + .6 * g1); a = mix(a, cam * (.55 + .9 * tac), to); a *= mix(vec3(1.), vec3(.52, .62, .40), ob * mix(.45, .8, smoothstep(500., 2500., d)) * (1. - ya)); kn = mix(kn, tn * 1.1, to);
        a = mix(a, vec3(.62, .64, .68), smoothstep(1850., 2100., vW.y + g2 * 160.) * smoothstep(.72, .9, N.y) * .55); // en yüksek doruklarda kış karı (temsilî)
        N = normalize(N + vec3(kn.x, 0., kn.y));
        float bg = 1. - uB * .6 * smoothstep(.45, .72, gur(vW.xz / 5200. - uT * vec2(.0013, .0005))); vec3 c = a * ((uGok + vec3(.006, .008, .012)) * (.95 + .22 * N.y + .2 * k) + uLR * max(dot(N, normalize(uL)), 0.) * .36 * bg);
        vec3 yon = normalize(vec3(V.x, max(V.y, d * .015), V.z)); float gs = max(dot(normalize(V), normalize(uL)), 0.); vec3 pus = gok(yon); c = mix(c, pus, 1. - exp(-max(0., d - mix(1800., 250., uIs)) / mix(27000., 850., uIs) * (1. + gs * gs * .8))); c = mix(c, uSi.rgb, 1. - exp(-d * d * uSi.w * uSi.w) * (1. - pusla(cameraPosition, V, d, uPa)));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        ${SIK}
      }` }), []);
  return g && <><mesh geometry={g} material={m} renderOrder={5} frustumCulled={false} /><Orman /></>;
}
// Uçarken dağda kameranın çevresindeki ağaçlar: 90 m karelere tohumlu dağılır, uydu görüntüsündeki yeşile göre sıklaşır. Yalnız uçuşta ve modellenen kasaba dışında çizilir.
const COK = 31000, MEN = 1250, KARE = 90;
let yesil: { d: Uint8ClampedArray; w: number; h: number } | null = null;
const yes = (x: number, z: number) => { if (!yesil) return .3; const u = ((Math.atan2(z, x) / Math.PI / 2 + 1) % 1) * yesil.w, v = Math.log(Math.hypot(x, z) / R0) / Math.log(R1 / R0) * yesil.h, i = (Math.min(yesil.h - 1, Math.max(0, v | 0)) * yesil.w + (u | 0)) * 4, r = yesil.d[i], g = yesil.d[i + 1], b = yesil.d[i + 2], p = (r + g + b) / 3; return p > 170 ? 0 : THREE.MathUtils.clamp((g - r * .93 + 8) / 20, .1, 1); };
function Orman() {
  const r = useRef<THREE.Mesh>(null!), mod = useS(s => s.mod), kalite = useS(s => s.kalite), son = useRef([1e9, 0]);
  const g = useMemo(() => { const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(orman.kose, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); q.setIndex([0, 1, 2, 0, 2, 3]); for (const ad of ['aP', 'aV']) q.setAttribute(ad, new THREE.InstancedBufferAttribute(new Float32Array(COK * 4), 4).setUsage(THREE.DynamicDrawUsage)); q.instanceCount = 0; return q; }, []);
  useEffect(() => { son.current[0] = 1e9; if (mod !== 'uc' || yesil) return; const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 1536; c.height = 384; const k = c.getContext('2d', { willReadFrequently: true }); if (!k) return; k.drawImage(im, 0, 0, 1536, 384); yesil = { d: k.getImageData(0, 0, 1536, 384).data, w: 1536, h: 384 }; son.current[0] = 1e9; }; im.src = './doku/dag_u.webp'; }, [mod, kalite]);
  useFrame(({ camera: { position: c } }) => {
    const m = r.current, uzak = Math.max(Math.abs(c.x), Math.abs(c.z)), ac = mod === 'uc' && !!orman.mal && uzak > 3300 - MEN && c.y - yerY(c.x, c.z) < 1100; m.visible = ac; if (!ac) return; m.material = orman.mal!;
    const [x0, z0] = son.current; if (Math.hypot(c.x - x0, c.z - z0) < 150) return; son.current = [c.x, c.z];
    const P = g.attributes.aP as THREE.InstancedBufferAttribute, V = g.attributes.aV as THREE.InstancedBufferAttribute, sik = kalite === 'yuksek' ? 40 : kalite === 'orta' ? 30 : 14, K = Math.ceil(MEN / KARE), ci = Math.floor(c.x / KARE), cj = Math.floor(c.z / KARE); let n = 0;
    for (let j = -K; j <= K; j++) for (let i = -K; i <= K; i++) { const kx = ci + i, kz = cj + j, uz = Math.hypot(i, j) * KARE; if (uz > MEN) continue; let s = ((kx * 73856093) ^ (kz * 19349663)) >>> 0 || 1; const rr = () => (s = (s * 48271) % 2147483647) / 2147483647, y0 = yes((kx + .5) * KARE, (kz + .5) * KARE), say = Math.round(sik * y0 * 1.25), oz = [rr(), rr(), rr(), rr()];
      for (let q = 0; q < say && n < COK; q++) { const kum = q % 3 ? 1 : 0, bx = kum ? oz[(q % 2) * 2] : rr(), bz = kum ? oz[(q % 2) * 2 + 1] : rr(), x = (kx + bx + (kum ? (rr() - .5) * .5 : 0)) * KARE, z = (kz + bz + (kum ? (rr() - .5) * .5 : 0)) * KARE, b = .85 + rr() * .8, t = rr(), y = yerY(x, z), d = Math.hypot(x - c.x, z - c.z); if (Math.max(Math.abs(x), Math.abs(z)) < 3290 || y < plan.deniz + 2) continue; P.setXYZW(n, x, y - .5, z, b * THREE.MathUtils.clamp((MEN - d) / 250, .05, 1)); V.setXYZW(n, (t < .5 ? 3 : t < .75 ? 0 : t < .9 ? 2 : 1) * 2 + (rr() < .5 ? 1 : 0), rr() < .5 ? -1 : 1, rr(), .6 + rr() * .3); n++; } }
    for (const b of [P, V]) { b.clearUpdateRanges(); b.addUpdateRange(0, n * 4); b.needsUpdate = true; } g.instanceCount = n;
  });
  return <mesh ref={r} geometry={g} visible={false} renderOrder={1} frustumCulled={false} />;
}
