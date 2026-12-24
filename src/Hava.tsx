'use client';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { useS, type Zaman } from './store';
import { ISIK, doku, gurT, isiyan, SIK } from './malzeme';
import { icinde, plan } from './veri';
import { efekt } from './Efekt';
import gokler from './gok.json';

// Günün saatleri ve hava. gok: görünen gökyüzü fotoğrafı (LDR), <ad>.hdr: aynı gökyüzünün ölçülmüş ışığı (yansıma ve gölge rengi buradan gelir).
// aci: dokudaki güneşi gerçek yönüne getirir (plan +x ≈ doğu, deniz doğu-güneydoğuda). disk: güneş/ay diski [açısal yarıçap°, parlaklık, hale].
type An = { huzme: number;  gok: string; aci: number; ark: number; g: number; sis: string; sisk: number; lam: string; lamG: number; gunes: [number, number, number]; gR: string; gG: number; ak: number; isi: number; ic: number; dis: number; islak?: number; bulut?: number; ruzgar: number; disk?: [number, number, number, string] };
const yon = (az: number, el: number): [number, number, number] => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)]; };
export const AN: Record<Zaman, An> = {
  dogum: { huzme: 1.1, gok: 'gok_dogum', aci: 22, ark: 1, g: .5, sis: '#c9b3a8', sisk: .00013, lam: '#ffd9ac', lamG: .4, gunes: yon(14, 5.5), gR: '#ffa35c', gG: 3.9, ak: .22, isi: .6, ic: 1.75, dis: 1.12, bulut: .12, ruzgar: .55, disk: [.62, 5, 1, '#ffa04c'] },
  acik: { huzme: .3, gok: 'gok_acik', aci: -14, ark: 1.05, g: 1.05, sis: '#b7cde0', sisk: .00006, lam: '#fff0de', lamG: .3, gunes: yon(50, 43), gR: '#fff0d8', gG: 4.3, ak: 0, isi: .4, ic: 1.85, dis: .92, ruzgar: .75, disk: [.6, 3, .5, '#fff6e2'] },
  gunduz: { huzme: .22, gok: 'gok_gunduz', aci: 2, ark: 1, g: 1.15, sis: '#b9cbdc', sisk: .00008, lam: '#fff0de', lamG: .34, gunes: yon(34, 44), gR: '#fff1dc', gG: 3.7, ak: 0, isi: .45, ic: 1.9, dis: .92, bulut: .5, ruzgar: 1 },
  yagmur: { huzme: 0, gok: 'gok_yagmur', aci: 40, ark: .78, g: .95, sis: '#8d9499', sisk: .0011, lam: '#ffdcb4', lamG: .75, gunes: yon(60, 62), gR: '#dfe6ee', gG: .55, ak: .45, isi: .8, ic: 1.5, dis: 1.05, islak: 1, bulut: .25, ruzgar: 1.7 },
  batim: { huzme: 1, gok: 'gok_batim', aci: -114, ark: .95, g: .55, sis: '#a88f9d', sisk: .00014, lam: '#ffd2a0', lamG: .85, gunes: yon(159, 7), gR: '#ff8a48', gG: 2.6, ak: .6, isi: .85, ic: 1.25, dis: 1.12, bulut: .15, ruzgar: .7, disk: [.6, 4, .8, '#ff9a4a'] },
  gece: { huzme: .5, gok: 'gok_gece', aci: 18, ark: .2, g: .13, sis: '#26354d', sisk: .00012, lam: '#ffd2a0', lamG: 1.25, gunes: yon(18, 14), gR: '#a9c2ff', gG: .42, ak: 1, isi: 1, ic: .95, dis: 1.15, ruzgar: .7, disk: [.75, .62, .2, '#dfe8ff'] },
};
// Ölçülmüş ışık, saat seçilmeden (menü açılınca, sırayla) yansıma haritasına çevrilip saklanır: ışık değişirken kare düşmez, ham görüntü bellekte kalmaz.
let GL: THREE.WebGLRenderer | null = null, pm: THREE.PMREMGenerator | null = null; const hdrs = new Map<string, Promise<THREE.Texture>>();
const hdr = (ad: string) => { if (!hdrs.has(ad)) { const s = new HDRLoader().loadAsync(`./doku/${ad}.hdr`).then(t => { t.mapping = THREE.EquirectangularReflectionMapping; pm ??= new THREE.PMREMGenerator(GL!); const h = pm.fromEquirectangular(t).texture; t.dispose(); return h; }); hdrs.set(ad, s); s.catch(() => hdrs.delete(ad)); } return hdrs.get(ad)!; };
const resim = async (t: THREE.Texture) => { while (!(t.image as HTMLImageElement | undefined)?.width) await new Promise(r => setTimeout(r, 40)); return t; };
export const havaYukle = (z: Zaman) => { const t = doku(AN[z].gok); if (!GL) return; const gl = GL; hdr(z).then(() => resim(t)).then(() => gl.initTexture(t)).catch(() => undefined); }; // gökyüzü de önceden ekran kartına gider

// Işık değişirken eski görüntünün kopyası üstte söner: yumuşak geçiş, ekran kartına yükü yok.
function sonGoruntu(gl: THREE.WebGLRenderer) {
  const c = gl.domElement, k = document.createElement('canvas'), o = Math.min(1, 1400 / Math.max(c.width, c.height)); k.width = c.width * o; k.height = c.height * o; k.className = 'gecis'; k.getContext('2d')!.drawImage(c, 0, 0, k.width, k.height); c.parentElement!.append(k); requestAnimationFrame(() => requestAnimationFrame(() => { k.style.opacity = '0'; })); setTimeout(() => k.remove(), 1500);
}
const golgeYenile = (gl: THREE.WebGLRenderer) => { gl.shadowMap.needsUpdate = true; };
export function Hava() {
  const { scene, gl, camera } = useThree(), { zaman, kalite } = useS(), l = useRef<THREE.DirectionalLight>(null!), an = AN[zaman], ilk = useRef(true), boy = kalite === 'yuksek' ? 4096 : kalite === 'orta' ? 2048 : 1024; GL = gl;
  useEffect(() => {
    let iptal = false; const h = zaman;
    Promise.all([resim(doku(an.gok)), hdr(h)]).then(([t, e]) => {
      if (iptal) return; const d = an.aci * Math.PI / 180, o = gokler[h].ort, ort = (o[0] + o[1] + o[2]) / 3;
      if (!ilk.current && ISIK.gokT.value && !matchMedia('(prefers-reduced-motion: reduce)').matches) { efekt.ciz?.(); sonGoruntu(gl); } ilk.current = false;
      scene.environment = e; scene.environmentRotation.set(0, d, 0); const eski = ISIK.gokT.value; if (eski && eski !== t) setTimeout(() => { if (ISIK.gokT.value !== eski) eski.dispose(); }, 400); // görünmeyen gökyüzü ekran kartında yer tutmaz
      scene.environmentIntensity = an.g * .9; scene.fog = new THREE.FogExp2(an.sis, an.sisk);
      ISIK.ak.value = an.ak; ISIK.gok.value.setRGB(...o.map(v => an.g * (v * .8 + ort * .2)) as [number, number, number]); ISIK.lam.value.set(an.lam).multiplyScalar(an.lamG); isiyan.forEach(m => { m.emissiveIntensity = m.userData.e * an.isi; });
      ISIK.islak.value = an.islak ?? 0; ISIK.bulut.value = an.bulut ?? 0; ISIK.ruzgar.value = an.ruzgar; ISIK.gokT.value = t; ISIK.gokA.value = d; ISIK.ark.value = an.ark; ISIK.huzme.value = an.huzme; ISIK.gyon.value.set(...an.gunes); ISIK.gren.value.set(an.gR).multiplyScalar(an.gG);
      isikKur(); gl.toneMappingExposure = hedef(an, camera); golgeYenile(gl);
    }).catch(() => undefined); // bağlantı koptuysa eski ışık kalır
    return () => { iptal = true; };
  }, [an, zaman, scene, gl, camera]); // eslint-disable-line
  const isikKur = () => { const g = l.current; g.intensity = an.gG; g.color.set(an.gR); g.position.set(...an.gunes).multiplyScalar(70); g.position.y += 7; g.target.position.set(0, 7, 0); g.target.updateMatrixWorld(); };
  useEffect(() => { if (!ilk.current) isikKur(); }, [boy]); // eslint-disable-line -- ışık yeni gölge boyuyla baştan kurulunca
  useEffect(() => { gl.shadowMap.autoUpdate = false; const a = [200, 1200, 3000, 6000].map(t => setTimeout(() => golgeYenile(gl), t)); return () => a.forEach(clearTimeout); }, [gl, boy]);
  useFrame((s, d) => { ISIK.t.value += d; gl.toneMappingExposure += (hedef(an, s.camera) - gl.toneMappingExposure) * Math.min(1, d * 2.5); });
  return <><Kubbe /><directionalLight key={boy} ref={l} castShadow shadow-mapSize={[boy, boy]} shadow-bias={-.0002} shadow-normalBias={.035} shadow-radius={2.2} shadow-camera-left={-26} shadow-camera-right={26} shadow-camera-top={22} shadow-camera-bottom={-22} shadow-camera-near={5} shadow-camera-far={150} /><Disk d={an.disk} yon={an.gunes} ay={zaman === 'gece'} /><Yagmur ac={!!an.islak} n={kalite === 'yuksek' ? 2600 : kalite === 'orta' ? 1900 : 1000} /></>;
}
// Göz uyumu: içeride açılır, dışarıda kısılır
function hedef(an: An, cam: THREE.Camera) { const o = useS.getState(), c = cam.position, ic = o.mod === 'yuru' && !!o.oda && !o.oda.includes('balkon'), alt = o.mod === 'yuru' && c.y < 2.6 && icinde(c.x, c.z, plan.plaka[0][0]); return ic ? an.ic : alt ? an.dis * 1.7 : o.kat && o.mod === 'dis' ? an.dis * 1.2 : an.dis; }

/** Gökyüzü: fotoğrafı doğrudan örnekler (three'nin 6 yüzlü kopyasından daha keskin, ~100 MB daha az bellek) ve en son, yalnız boş kalan piksellere çizilir. */
function Kubbe() {
  const m = useMemo(() => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uS: ISIK.gokT, uA: ISIK.gokA, uArk: ISIK.ark, uGr: { value: gurT() } },
    vertexShader: 'varying vec3 vY; void main() { vY = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `#include <common>
      varying vec3 vY; uniform sampler2D uS, uGr; uniform float uA, uArk;
      void main() { vec3 d = normalize(vY); float c = cos(uA), s = sin(uA); d = vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z); vec2 u = vec2(atan(d.z, d.x) * RECIPROCAL_PI2 + .5, (asin(clamp(d.y, -1., 1.)) * RECIPROCAL_PI + .03125) / .53125); /* görüntü ufkun 5,6° altından başlar (model/kaynak/gok_bant.py) */
        // Catmull-Rom benzeri 4 okuma: büyütülen bulut kenarları basamaksız ve keskin
        vec2 b = vec2(textureSize(uS, 0)), q = u * b - .5, f = fract(q), i = floor(q) + .5; vec2 w = f * f * (3. - 2. * f); vec3 r = textureLod(uS, (i + w) / b, 0.).rgb, k = textureLod(uS, u, 2.).rgb; r = max(r + (r - k) * .35, 0.);
        r *= 1. + (texture2D(uGr, u * vec2(260., 130.)).r - .5) * .035; gl_FragColor = vec4(r * uArk, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        ${SIK}
      }` }), []);
  return <mesh material={m} frustumCulled={false} renderOrder={5}><icosahedronGeometry args={[1, 3]} /></mesh>;
}
/** Güneş ya da ay: disk + çevresinde saçılan ışık. Binaların ve tepelerin arkasında kalır. */
// Disk ve yağmur hep sahnededir, gerekmeyince gizlenir: programları açılışta bir kez derlenir.
function Disk({ d, yon: y, ay }: { d?: [number, number, number, string]; yon: [number, number, number]; ay: boolean }) {
  const q = useRef<THREE.Mesh>(null!), U = 26000, B = 34;
  const m = useMemo(() => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneMinusDstColorFactor, blendDst: THREE.OneFactor, uniforms: { uR: { value: new THREE.Color() }, uP: { value: new THREE.Vector4() } }, vertexShader: 'varying vec2 u; varying float vy; void main() { u = uv * 2. - 1.; vec4 w = modelMatrix * vec4(position, 1.); vy = (w.y - cameraPosition.y) / 26000.; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 u; varying float vy; uniform vec3 uR; uniform vec4 uP; float h2(vec2 p) { return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); } float g(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.), f.x), f.y); }
      void main() { float d = length(u), k = max(0., 1. - d), dk = smoothstep(uP.x * 1.06, uP.x * .92, d); float leke = uP.w > .5 ? .68 + .4 * smoothstep(.25, .75, g(u / uP.x * 2.1 + 3.) * .65 + g(u / uP.x * 5. + 9.) * .35) : 1. - .25 * pow(d / uP.x, 3.) * dk;
      float hale = (exp(-d * 34.) * 1.1 + exp(-d * 9.) * .34 + exp(-d * 3.6) * .13) * k * uP.z; vec3 c = uR * hale + mix(uR, vec3(1.), .55) * dk * uP.y * leke; gl_FragColor = vec4(c * smoothstep(-.02, .004, vy), 1.); ${SIK} }` }), []);
  useEffect(() => { if (!d) return; m.uniforms.uR.value.set(d[3]); m.uniforms.uP.value.set(d[0] / B, d[1], d[2], ay ? 1 : 0); }, [m, d, ay]);
  useFrame(s => { const c = s.camera.position; q.current.position.set(c.x + y[0] * U, c.y + y[1] * U, c.z + y[2] * U); q.current.lookAt(c); });
  const g = 2 * U * Math.tan(B * Math.PI / 180); return <mesh ref={q} visible={!!d} material={m} frustumCulled={false} renderOrder={-2}><planeGeometry args={[g, g]} /></mesh>;
}
/** Yağmur: kameranın çevresindeki kutuda sarılan damla çizgileri (tek çizim). Bina plağının altına düşmez. */
function Yagmur({ n, ac }: { n: number; ac: boolean }) {
  const N = 2600;
  const { g, m } = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = N;
    const a = new Float32Array(N * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.setAttribute('aO', new THREE.InstancedBufferAttribute(a, 4));
    const p = plan.plaka[0][0] as [number, number][];
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: ISIK.t, uG: ISIK.gok, uP: { value: p.map(q => new THREE.Vector2(q[0], q[1])) } }, defines: { NP: p.length },
      vertexShader: `attribute vec4 aO; uniform float uT; uniform vec2 uP[NP]; varying float vA; varying vec2 vU;
        void main() { vec3 B = vec3(26., 17., 26.), hiz = vec3(1.5, -9.5 - aO.w * 3., .7), o = aO.xyz * B + hiz * uT, p = cameraPosition + mod(o - cameraPosition, B) - B * .5; float uz = length(p - cameraPosition);
          bool ic = false; if (p.y < 18.2) for (int i = 0, j = NP - 1; i < NP; j = i++) if (((uP[i].y > p.z) != (uP[j].y > p.z)) && (p.x < (uP[j].x - uP[i].x) * (p.z - uP[i].y) / (uP[j].y - uP[i].y) + uP[i].x)) ic = !ic;
          vec3 e = normalize(hiz), y = normalize(cross(e, p - cameraPosition)); p += e * (position.y - .5) * (.6 + aO.w * .45) + y * position.x * (.0012 + uz * .00055); vU = vec2(position.x, position.y); vA = ic ? 0. : smoothstep(13., 6., uz) * smoothstep(.5, 1.6, uz);
          gl_Position = ic ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(p, 1.); }`,
      fragmentShader: `varying float vA; varying vec2 vU; uniform vec3 uG; void main() { gl_FragColor = vec4(uG * .75 + .14, vA * (1. - abs(vU.x)) * sin(vU.y * 3.1416) * .6); ${SIK} }` });
    return { g, m };
  }, []);
  useEffect(() => { g.instanceCount = n; }, [g, n]);
  return <mesh visible={ac} geometry={g} material={m} frustumCulled={false} renderOrder={9} />;
}
