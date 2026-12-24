'use client';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { useS, type Zaman } from './store';
import { GOKAC, ISIK, PUS, doku, gurT, isiyan, SIK } from './malzeme';
import { IKI, ORTU, disarida, icinde, plan } from './veri';
import { efekt } from './Efekt';
import gokler from './gok.json';

// Günün saatleri ve hava. gok: görünen gökyüzü fotoğrafı (LDR), <ad>.hdr: aynı gökyüzünün ölçülmüş ışığı (yansıma ve gölge rengi buradan gelir).
// aci: dokudaki güneşi gerçek yönüne getirir (plan +x ≈ doğu, deniz doğu-güneydoğuda). disk: güneş/ay diski [açısal yarıçap°, parlaklık, hale].
// gk: gökyüzü fotoğrafının kendi kontrastına dönme payı (malzeme.ts GOKAC)
// pus: alçakta biriken buğu [yoğunluk 1/m, tabaka kalınlığı m, güneşe bakarken ışıma]; akis: bulutların yürüme hızı; simsek: şimşek çakar
type An = { gk?: number; huzme: number; pus?: [number, number, number]; akis?: number; simsek?: boolean; siddet?: number;  gok: string; aci: number; ark: number; g: number; sis: string; sisk: number; lam: string; lamG: number; gunes: [number, number, number]; gR: string; gG: number; ak: number; isi: number; ic: number; dis: number; islak?: number; bulut?: number; ruzgar: number; disk?: [number, number, number, string] };
const yon = (az: number, el: number): [number, number, number] => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)]; };
export const AN: Record<Zaman, An> = {
  dogum: { gk: 1, huzme: 1.1, gok: 'gok_dogum', aci: 22, ark: .74, g: .5, sis: '#c9b3a8', sisk: .00013, lam: '#ffd9ac', lamG: .4, gunes: yon(14, 5.5), gR: '#ffa35c', gG: 3.9, ak: .22, isi: .6, ic: 1.75, dis: 1.12, bulut: .12, ruzgar: .55, pus: [.00034, 42, .5], akis: .35, disk: [.5, 6, .85, '#ff9a48'] },
  acik: { gk: 1, huzme: .3, gok: 'gok_acik', aci: -14, ark: .84, g: 1.05, sis: '#b7cde0', sisk: .00006, lam: '#fff0de', lamG: .3, gunes: yon(50, 43), gR: '#fff0d8', gG: 4.3, ak: 0, isi: .4, ic: 1.85, dis: .92, ruzgar: .75, akis: .4, disk: [.44, 8, 1.05, '#fff1d8'] },
  gunduz: { gk: 0.55, huzme: .22, gok: 'gok_gunduz', aci: 2, ark: 1, g: 1.15, sis: '#b9cbdc', sisk: .00008, lam: '#fff0de', lamG: .34, gunes: yon(34, 44), gR: '#fff1dc', gG: 3.7, ak: 0, isi: .45, ic: 1.9, dis: .92, bulut: .5, ruzgar: 1, akis: .8 },
  sis: { huzme: 0, gok: 'gok_sis', aci: 3, ark: .95, g: 1, sis: '#b4bcc1', sisk: .0036, lam: '#ffdcb4', lamG: .6, gunes: yon(40, 38), gR: '#f3efe8', gG: .7, ak: .35, isi: .75, ic: 1.5, dis: .98, bulut: 0, ruzgar: .3, pus: [.0022, 26, .05], akis: .25 },
  yagmur: { huzme: 0, gok: 'gok_yagmur', aci: 40, ark: .78, g: .95, sis: '#8d9499', sisk: .0011, lam: '#ffdcb4', lamG: .75, gunes: yon(60, 62), gR: '#dfe6ee', gG: .55, ak: .45, isi: .8, ic: 1.5, dis: 1.05, islak: 1, bulut: .25, ruzgar: 1.7, akis: 1.3, siddet: .72 },
  firtina: { huzme: 0, gok: 'gok_firtina', aci: 0, ark: .3, g: .52, sis: '#4d555c', sisk: .0016, lam: '#ffd8a8', lamG: 1, gunes: yon(60, 62), gR: '#c9d4e2', gG: .28, ak: .85, isi: .95, ic: 1.4, dis: 1.12, islak: 1, bulut: .3, ruzgar: 2.6, akis: 2.6, simsek: true, siddet: 1 },
  batim: { gk: 1, huzme: 1, gok: 'gok_batim', aci: -114, ark: .74, g: .55, sis: '#a88f9d', sisk: .00014, lam: '#ffd2a0', lamG: .85, gunes: yon(159, 7), gR: '#ff8a48', gG: 2.6, ak: .6, isi: .85, ic: 1.25, dis: 1.12, bulut: .15, ruzgar: .7, pus: [.00016, 50, .4], akis: .35, disk: [.5, 5, .8, '#ff8a40'] },
  gece: { huzme: .5, gok: 'gok_gece', aci: 18, ark: .2, g: .13, sis: '#26354d', sisk: .00012, lam: '#ffd2a0', lamG: 1.25, gunes: yon(18, 14), gR: '#a9c2ff', gG: .42, ak: 1, isi: 1, ic: .95, dis: 1.15, ruzgar: .7, akis: .3, disk: [.7, .75, .22, '#dfe8ff'] },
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
const AZ = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const golgeYenile = (gl: THREE.WebGLRenderer) => { gl.shadowMap.needsUpdate = true; };
const GY = IKI ? 4 : 7, GE = IKI ? 31 : 26; // gölge kutusu: bina ve bahçesi
export function Hava() {
  const { scene, gl, camera } = useThree(), { zaman, kalite } = useS(), l = useRef<THREE.DirectionalLight>(null!), an = AN[zaman], ilk = useRef(true), taban = useRef(1), simsek = useRef({ sonra: 3, t: 9 }), boy = kalite === 'yuksek' ? 4096 : kalite === 'orta' ? 3072 : 1024; GL = gl;
  useEffect(() => {
    let iptal = false; const h = zaman;
    Promise.all([resim(doku(an.gok)), hdr(h)]).then(([t, e]) => {
      if (iptal) return; const d = an.aci * Math.PI / 180, o = gokler[h].ort, ort = (o[0] + o[1] + o[2]) / 3;
      if (!ilk.current && ISIK.gokT.value && !matchMedia('(prefers-reduced-motion: reduce)').matches) { efekt.ciz?.(); sonGoruntu(gl); } ilk.current = false;
      scene.environment = e; scene.environmentRotation.set(0, d, 0); const eski = ISIK.gokT.value; if (eski && eski !== t) setTimeout(() => { if (ISIK.gokT.value !== eski) eski.dispose(); }, 400); // görünmeyen gökyüzü ekran kartında yer tutmaz
      scene.environmentIntensity = an.g * .9; scene.fog = new THREE.FogExp2(an.sis, an.sisk);
      ISIK.ak.value = an.ak; ISIK.gok.value.setRGB(...o.map(v => an.g * (v * .8 + ort * .2)) as [number, number, number]); ISIK.lam.value.set(an.lam).multiplyScalar(an.lamG); isiyan.forEach(m => { m.emissiveIntensity = m.userData.e * an.isi; });
      ISIK.islak.value = an.islak ?? 0; ISIK.bulut.value = an.bulut ?? 0; ISIK.ruzgar.value = an.ruzgar; ISIK.gokT.value = t; ISIK.gokA.value = d; ISIK.ark.value = an.ark; ISIK.gokK.value = an.gk ?? 0; ISIK.huzme.value = an.huzme; ISIK.gyon.value.set(...an.gunes); ISIK.gren.value.set(an.gR).multiplyScalar(an.gG);
      const sr = new THREE.Color(an.sis); ISIK.sis.value.set(sr.r, sr.g, sr.b, an.sisk > .0009 ? an.sisk : 0); const [py, pk, pi] = an.pus ?? [0, 20, 0]; Object.assign(PUS.a, { x: py, y: pk, z: IKI ? -24 : plan.deniz, w: pi }); Object.assign(PUS.g, { x: an.gunes[0], y: an.gunes[1], z: an.gunes[2] }); const gr = new THREE.Color(an.gR); Object.assign(PUS.r, { x: gr.r, y: gr.g, z: gr.b });
      ISIK.akis.value = an.akis ?? 0; ISIK.siddet.value = an.siddet ?? 0; ISIK.cak.value.w = 0; taban.current = scene.environmentIntensity;
      isikKur(); gl.toneMappingExposure = hedef(an, camera); golgeYenile(gl);
    }).catch(() => undefined); // bağlantı koptuysa eski ışık kalır
    return () => { iptal = true; };
  }, [an, zaman, scene, gl, camera]); // eslint-disable-line
  const isikKur = () => { const g = l.current; g.intensity = an.gG; g.color.set(an.gR); g.position.set(...an.gunes).multiplyScalar(70); g.position.y += GY; g.target.position.set(0, GY, 0); g.target.updateMatrixWorld(); };
  useEffect(() => { if (!ilk.current) isikKur(); }, [boy]); // eslint-disable-line -- ışık yeni gölge boyuyla baştan kurulunca
  useEffect(() => { gl.shadowMap.autoUpdate = false; const a = [200, 1200, 3000, 6000].map(t => setTimeout(() => golgeYenile(gl), t)); return () => a.forEach(clearTimeout); }, [gl, boy]);
  useFrame((s, d) => { ISIK.t.value += d;
    if (an.simsek) { // şimşek: seyrek (7–17 sn), iki kısa çakma ve sönüş; hareket azaltma açıksa hiç çakmaz
      const m = simsek.current; m.sonra -= d; m.t += d; if (m.sonra < 0 && !AZ()) { m.t = 0; m.sonra = 7 + Math.random() * 10; const a = Math.random() * 6.283; ISIK.cak.value.set(Math.cos(a), Math.random() * 50, Math.sin(a), 0); }
      const w = m.t < .9 ? Math.max(Math.exp(-m.t * 13), m.t > .17 ? .75 * Math.exp(-(m.t - .17) * 7) : 0) : 0, eski = ISIK.cak.value.w; if (w || eski) { ISIK.cak.value.w = w; s.scene.environmentIntensity = taban.current * (1 + w * 2.2); }
    }
    gl.toneMappingExposure += (hedef(an, s.camera) - gl.toneMappingExposure) * Math.min(1, d * 2.5); });
  return <><Kubbe /><directionalLight key={boy} ref={l} castShadow shadow-mapSize={[boy, boy]} shadow-bias={-.0002} shadow-normalBias={.035} shadow-radius={2.2} shadow-camera-left={-GE} shadow-camera-right={GE} shadow-camera-top={IKI ? 24 : 22} shadow-camera-bottom={IKI ? -24 : -22} shadow-camera-near={5} shadow-camera-far={150} /><Disk d={an.disk} yon={an.gunes} ay={zaman === 'gece'} /><Yagmur ac={!!an.islak} n={Math.round((kalite === 'yuksek' ? 3600 : kalite === 'orta' ? 2300 : 1200) * (an.siddet ?? 1))} /></>;
}
// Göz uyumu: içeride açılır, dışarıda kısılır
function hedef(an: An, cam: THREE.Camera) { const o = useS.getState(), c = cam.position, ic = o.mod === 'yuru' && !!o.oda && !disarida(o.oda), alt = !IKI && o.mod === 'yuru' && c.y < 2.6 && icinde(c.x, c.z, plan.plaka[0][0]); return ic ? an.ic : alt ? an.dis * 1.7 : o.kat && o.mod === 'dis' ? an.dis * 1.2 : an.dis; }

/** Gökyüzü: fotoğrafı doğrudan örnekler (three'nin 6 yüzlü kopyasından daha keskin, ~100 MB daha az bellek) ve en son, yalnız boş kalan piksellere çizilir. */
function Kubbe() {
  const m = useMemo(() => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uS: ISIK.gokT, uA: ISIK.gokA, uArk: ISIK.ark, uGk: ISIK.gokK, uGr: { value: gurT() }, uT: ISIK.t, uAk: ISIK.akis, uSi: ISIK.sis, uCak: ISIK.cak, uL: ISIK.gyon },
    vertexShader: 'varying vec3 vY; void main() { vY = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `#include <common>
      ${GOKAC}
      varying vec3 vY; uniform sampler2D uS, uGr; uniform float uA, uArk, uT, uAk; uniform vec4 uSi, uCak; uniform vec3 uL;
      // yıldırım kolu: ufuktan buluta kırık çizgi
      float kol(vec2 p, float s) { float x = 0., g = .11; for (int i = 0; i < 4; i++) { x += (texture2D(uGr, vec2(p.y * (.35 + float(i * i) * .9) + s, s * .37 + float(i) * .19)).r - .5) * g; g *= .52; } return abs(p.x - x); }
      void main() { vec3 d = normalize(vY), dd = d; float c = cos(uA), s = sin(uA); d = vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z); // bulutlar rüzgârla yürür: iki evre, sırayla kayıp söner (ufuk çizgisi yerinde kalır)
        float yu = smoothstep(.03, .3, d.y) * uAk; vec3 d0 = d; float e1 = fract(uT / 46.), e2 = fract(uT / 46. + .5); if (yu > 0.) d = normalize(d0 + vec3(e1 - .5, 0., (e1 - .5) * .35) * .11 * yu * d0.y * 1.6);
        vec2 u = vec2(atan(d.z, d.x) * RECIPROCAL_PI2 + .5, (asin(clamp(d.y, -1., 1.)) * RECIPROCAL_PI + .03125) / .53125); /* görüntü ufkun 5,6° altından başlar (model/kaynak/gok_bant.py) */
        // Catmull-Rom benzeri 4 okuma: büyütülen bulut kenarları basamaksız ve keskin
        vec2 b = vec2(textureSize(uS, 0)), q = u * b - .5, f = fract(q), i = floor(q) + .5; vec2 w = f * f * (3. - 2. * f); vec3 r = textureLod(uS, (i + w) / b, 0.).rgb, k = textureLod(uS, u, 2.).rgb; r = max(r + (r - k) * .35, 0.);
        if (yu > 0.) { vec3 b2 = normalize(d0 + vec3(e2 - .5, 0., (e2 - .5) * .35) * .11 * yu * d0.y * 1.6); vec3 q2 = textureLod(uS, vec2(atan(b2.z, b2.x) * RECIPROCAL_PI2 + .5, (asin(clamp(b2.y, -1., 1.)) * RECIPROCAL_PI + .03125) / .53125), 0.).rgb; r = mix(r, q2, smoothstep(.2, .8, abs(e1 - .5) * 2.)); }
        r *= 1. + (texture2D(uGr, u * vec2(260., 130.)).r - .5) * .035; r = gokAc(r) * uArk; r = gokIsi(r, dd, uL);
        if (uCak.w > .001) { vec2 h = normalize(dd.xz + 1e-5), g = normalize(uCak.xz); float ya = dot(h, g), ta = atan(h.x * g.y - h.y * g.x, ya), bu = texture2D(uGr, vec2(ta * .7, dd.y * 1.4) + uCak.y).r, par = exp(-(ta * ta * 5. + (dd.y - .34) * (dd.y - .34) * 9.)); r += vec3(.62, .72, 1.) * uCak.w * (par * (.35 + 1.5 * bu) + .1);
          if (dd.y < .42 && ya > .5) { float k1 = kol(vec2(ta, dd.y), uCak.y), k2 = dd.y < .27 ? kol(vec2(ta - (.27 - dd.y) * .5, dd.y + .4), uCak.y + 3.) : 1., c1 = exp(-k1 * 620.) + exp(-k1 * 60.) * .16, c2 = exp(-k2 * 900.) * .6; r += vec3(.8, .86, 1.) * (c1 + c2) * uCak.w * 7. * smoothstep(.42, .3, dd.y); } }
        if (uSi.w > 0.) { float sk = min(uSi.w, max(uSi.w * 2.2 - .0034, .00055)) * 240. / (max(dd.y, 0.) + .02); r = mix(r, uSi.rgb, 1. - exp(-sk * sk)); }
        gl_FragColor = vec4(r, 1.);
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
  const m = useMemo(() => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uR: { value: new THREE.Color() }, uP: { value: new THREE.Vector4() }, uAl: { value: 0 } }, vertexShader: 'varying vec2 u; varying float vy; void main() { u = uv * 2. - 1.; vec4 w = modelMatrix * vec4(position, 1.); vy = (w.y - cameraPosition.y) / 26000.; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 u; varying float vy; uniform vec3 uR; uniform vec4 uP; uniform float uAl; float h2(vec2 p) { return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); } float g(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.), f.x), f.y); }
      void main() { float al = uAl, R = uP.x; vec2 p = vec2(u.x, u.y / (1. - .13 * al)); float d = length(p), k = max(0., 1. - length(u)), dk = smoothstep(R * 1.04, R * .955, d), mu = sqrt(max(0., 1. - d * d / (R * R))); vec3 c;
        if (uP.w > .5) c = mix(uR, vec3(1.), .55) * (.68 + .4 * smoothstep(.25, .75, g(u / R * 2.1 + 3.) * .65 + g(u / R * 5. + 9.) * .35)) * (.8 + .2 * mu);
        else { c = mix(vec3(1., .975, .92), vec3(1., .74, .34), al) * (1. - vec3(.22, .42, .62) * (1. - mu)); c *= mix(vec3(1.), vec3(1., .74, .5), al * smoothstep(.7, -1., p.y / R)); } // kenarı koyu, alçaktayken altı kızıl ve basık
        // çevredeki saçılma: içte parlak ve dar, dışta güneş renginde geniş; ufka yakınken yatay yayılır
        float q = length(vec2(u.x * (1. - .4 * al), u.y * (1. + .3 * al))), ic = exp(-q * 46.) * .75 + .10 / (1. + q * q * 600.), dis = exp(-q * 9.) * .30 + exp(-q * 3.6) * .22 * al, h = min(.96, (ic + dis) * k * uP.z), uf = smoothstep(-.02, .004, vy), w = mix(h, 1., dk) * uf;
        vec3 hc = mix(uR * mix(1.15, .95, al), mix(vec3(1., .95, .85) * 1.6, vec3(1.5, .82, .27), al), smoothstep(.08, .75, h)); gl_FragColor = vec4(mix(hc, c * uP.y, dk), 1.); ${SIK} gl_FragColor = vec4(gl_FragColor.rgb * w, w); }` }), []);
  useEffect(() => { if (!d) return; m.uniforms.uR.value.set(d[3]); m.uniforms.uP.value.set(d[0] / B, d[1], d[2], ay ? 1 : 0); m.uniforms.uAl.value = ay ? 0 : 1 - THREE.MathUtils.smoothstep(y[1], .06, .32); }, [m, d, ay, y]);
  useFrame(s => { const c = s.camera.position; q.current.position.set(c.x + y[0] * U, c.y + y[1] * U, c.z + y[2] * U); q.current.lookAt(c); });
  const g = 2 * U * Math.tan(B * Math.PI / 180); return <mesh ref={q} visible={!!d} material={m} frustumCulled={false} renderOrder={-2}><planeGeometry args={[g, g]} /></mesh>;
}
/** Yağmur: kameranın çevresindeki kutuda sarılan damla çizgileri (tek çizim). Bina plağının altına düşmez. */
function Yagmur({ n, ac }: { n: number; ac: boolean }) {
  const N = 3600;
  const { g, m } = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = N;
    const a = new Float32Array(N * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.setAttribute('aO', new THREE.InstancedBufferAttribute(a, 4));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: ISIK.t, uG: ISIK.gok, uRz: ISIK.ruzgar, uSd: ISIK.siddet, uCak: ISIK.cak, ...Object.fromEntries(ORTU.map((o, i) => ['uP' + i, { value: o.p.map(q => new THREE.Vector2(q[0], q[1])) }])) },
      vertexShader: `attribute vec4 aO; uniform float uT, uRz, uSd; ${ORTU.map((o, i) => `uniform vec2 uP${i}[${o.p.length}];`).join(' ')} varying float vA; varying vec2 vU;
        void main() { vec3 B = vec3(26., 17., 26.), hiz = vec3(.9 * uRz, -9.5 - aO.w * 3., .42 * uRz), o = aO.xyz * B + hiz * uT, p = cameraPosition + mod(o - cameraPosition, B) - B * .5; float uz = length(p - cameraPosition);
          bool ic = false; ${ORTU.map((o, n) => `if (p.y < ${o.y.toFixed(2)}) for (int i = 0, j = ${o.p.length - 1}; i < ${o.p.length}; j = i++) if (((uP${n}[i].y > p.z) != (uP${n}[j].y > p.z)) && (p.x < (uP${n}[j].x - uP${n}[i].x) * (p.z - uP${n}[i].y) / (uP${n}[j].y - uP${n}[i].y) + uP${n}[i].x)) ic = !ic;`).join(' ')}
          vec3 e = normalize(hiz), y = normalize(cross(e, p - cameraPosition)); p += e * (position.y - .5) * (.5 + aO.w * .55) * (.75 + .6 * uSd) + y * position.x * (.0009 + uz * .0005); vU = vec2(position.x, position.y); vA = ic ? 0. : smoothstep(13., 6., uz) * smoothstep(.5, 1.6, uz);
          gl_Position = ic ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(p, 1.); }`,
      fragmentShader: `varying float vA; varying vec2 vU; uniform vec3 uG; uniform vec4 uCak; void main() { gl_FragColor = vec4(uG * .75 + .12 + uCak.w * .8, vA * (1. - abs(vU.x)) * sin(vU.y * 3.1416) * .6); ${SIK} }` });
    return { g, m };
  }, []);
  useEffect(() => { g.instanceCount = n; }, [g, n]);
  return <mesh visible={ac} geometry={g} material={m} frustumCulled={false} renderOrder={9} />;
}
