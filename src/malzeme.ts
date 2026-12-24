import * as THREE from 'three';
import { plan } from './veri';
import { GIZLE, GIZLE_YER } from './gizle';
export const ISIK = { gok: { value: new THREE.Color(1, 1, 1) }, lam: { value: new THREE.Color(0, 0, 0) }, dolu: { value: 1 }, t: { value: 0 }, ak: { value: 0 }, islak: { value: 0 }, bulut: { value: 0 }, ruzgar: { value: 1 }, gokT: { value: null as THREE.Texture | null }, gokA: { value: 0 }, ark: { value: 1 }, huzme: { value: 0 }, gyon: { value: new THREE.Vector3(.6, .6, .4) }, gren: { value: new THREE.Color(1, 1, 1) } };
const L = typeof window === 'undefined' ? null : new THREE.TextureLoader(), cache = new Map<string, THREE.Texture>();
// eski cihaz (az bellek ya da ≤4 çekirdek): 2K dokular 1K yüklenir
const zayif = typeof window !== 'undefined' && (/kalite=dusuk/.test(location.search) || ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 3 || (navigator.hardwareConcurrency ?? 8) <= 3);
export function doku(ad: string, srgb = true, ext = 'webp') {
  const k = ad + srgb; if (cache.has(k)) return cache.get(k)!; const t = L!.load(`./doku/${ad}.${ext}`, zayif && !ad.startsWith('gok_') ? q => { const i = q.image as HTMLImageElement; if (i.width <= 1024) return; const c = document.createElement('canvas'); c.width = i.width / 2; c.height = i.height / 2; c.getContext('2d')!.drawImage(i, 0, 0, c.width, c.height); (q as THREE.Texture<HTMLImageElement | HTMLCanvasElement>).image = c; q.needsUpdate = true; } : undefined);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = !srgb ? 4 : /parke|karo|kilit|kaldirim|yol/.test(ad) ? 8 : /toprak|kirec|kayalik|cim|orman/.test(ad) ? 8 : 4; if (ad.startsWith('gok_')) { t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 1; } if (srgb) t.colorSpace = THREE.SRGBColorSpace; cache.set(k, t); return t;
}
type T = { c?: string; k?: number; r?: number; m?: number; d?: string; nd?: string; kir?: number; o?: number; n?: number; e?: number; don?: boolean; cift?: boolean; kiremit?: boolean; env?: number; islak?: number; kumas?: number; vernik?: boolean };
// islak: yağmurda su tutma, c: renk, k: parlaklık çarpanı, d: doku, o: dokunun kapladığı metre, n: kabartma gücü, e: ışıma
const M: Record<string, T> = {
  cephe: { c: '#fbf8f2', d: 'duvar', o: 1.8, n: .5, r: .92, k: 1.44 }, bant: { c: '#fbf8f2', d: 'duvar', o: 1.8, n: .25, r: .88, k: 1.47 }, cephe_alt: { c: '#f3f0ea', r: .9 },
  boya: { c: '#f5f0e8', r: .93, nd: 'duvar', o: 1.1, n: .1 }, boya_hol: { c: '#ece7de', r: .93, nd: 'duvar', o: 1.1, n: .13 }, supurgelik: { c: '#ffffff', r: .5 }, tavan: { c: '#fdfcfa', r: 1 }, tavan_zemin: { c: '#e2dfda', d: 'dokme', o: 3, n: .6, r: .95, k: 1.45 },
  parke: { c: '#ffffff', d: 'parke', o: 2.4, n: .5, r: .42, k: 1.18 }, seramik: { c: '#d9d1c5', d: 'karo', o: 4.8, n: .4, r: .3 }, seramik_koyu: { c: '#85888a', d: 'karo', o: 4.8, n: .4, r: .35 }, seramik_duvar: { c: '#ebe7df', d: 'karo', o: 2.4, n: .4, r: .18 }, balkon: { c: '#bdb6aa', d: 'karo', o: 4.8, n: .4, r: .55 },
  granit: { c: '#c9c4bb', d: 'granit', o: 1.1, r: .3 }, mermer: { c: '#f6f1e8', d: 'mermer', o: 1.5, r: .12 }, teras: { c: '#cdc8be', d: 'kilit', o: 2.4, n: .7, r: .95, k: 1.3, islak: .9 },
  dolap: { c: '#f3f1ec', r: .32 }, ahsap: { c: '#ecd6b9', d: 'ahsap', o: 1.5, n: .5, r: .42, k: 1.6, vernik: true }, ahsap_panel: { c: '#c79468', d: 'ahsap', o: 1.5, n: .6, r: .5, k: 1.1, don: true, vernik: true }, siyah: { c: '#1b1c1d', r: .6 }, dograma: { c: '#2e3134', r: .42, m: .35 }, metal: { c: '#cfd2d4', r: .28, m: .85 }, celik_koyu: { c: '#2b2c2e', r: .4, m: .5 }, metal_kabin: { c: '#c3c6c8', r: .35, m: .7 },
  cam_siyah: { c: '#0b0c0d', r: .06 }, beyaz: { c: '#fbfbf9', r: .12 }, banyo_ic: { c: '#eef0ef', r: .1 }, ayna: { c: '#e4eaeb', r: .02, m: 1, env: 1.3 }, ekran: { c: '#090a0c', r: .12 },
  kumas: { c: '#c3b9aa', d: 'kumas', o: .5, n: 1.4, r: 1, k: 1.3, kumas: .5 }, kumas_koyu: { c: '#566167', d: 'kumas', o: .5, n: 1.4, r: 1, k: 1.25, kumas: .8 }, keten: { c: '#f1ebe1', d: 'kumas', o: .3, n: .35, r: 1, k: 1.3, kumas: .3 }, nevresim: { c: '#dcdad3', d: 'pike', o: .3, n: .7, r: 1, k: 1.25, kumas: .35 }, battaniye: { c: '#2c666f', d: 'hali', o: .4, n: .8, r: 1, k: 1.25, kumas: .8 }, yastik: { c: '#b5764d', d: 'kumas', o: .3, n: .9, r: 1, k: 1.3, kumas: .7 },
  abajur: { c: '#f6ead6', r: .9, e: .5 }, hali: { c: '#cfc5b5', d: 'hali', o: .5, n: 1.1, r: 1, k: 1.3, kumas: .5 }, perde: { c: '#e9e2d5', d: 'kumas', o: .3, n: .5, r: 1, k: 1.3, cift: true, kumas: .25 }, yaprak: { c: '#4d7a45', r: .6, cift: true }, seramik_vazo: { c: '#e4ded3', r: .4 }, kitap: { c: '#355a63', r: .7 }, tablo: { d: 'tablo', o: 1.05, r: .8 }, tablo2: { d: 'tablo2', o: .8, r: .8 }, isik: { c: '#fff4e0', e: 3 }, kasa: { c: '#fbfaf7', r: .4 }, kapi_koyu: { c: '#4a3a30', r: .45 },
  kolon: { c: '#d3cfc8', d: 'dokme', o: 2.2, n: .9, r: .85, k: 1.4 }, cizgi: { c: '#f6f4ee', r: .8 }, kilit: { c: '#a9a298', d: 'kilit', o: 1.8, n: .9, r: .86, k: 1.4, kir: .8, islak: 1 }, kaldirim: { c: '#a59f96', d: 'kaldirim', o: 1.8, n: .8, r: .9, k: 1.35, kir: 1, islak: 1 }, asfalt: { c: '#5d5d60', d: 'yol', o: 2.3, n: 1.2, r: .9, k: 1.25, kir: 1.8, islak: 1 }, arazi: { d: 'kayalik', o: 31, r: 1, islak: .25 }, toprak: { c: '#efe9e0', d: 'toprak', o: 3.3, n: .9, r: 1, k: .86, islak: .5 }, cim: { d: 'cim', o: 2.2, r: 1, k: 1.1, islak: .1 }, beton_yol: { c: '#aaa39a', d: 'dokme', o: 2.6, n: 1, r: .9, k: 1.35, kir: 1.5, islak: .9 }, avlu: { c: '#aaa39a', d: 'dokme', o: 2.6, n: 1, r: .9, k: 1.35, kir: 1.5, islak: .9 }, bahce: { c: '#fbf6ec', d: 'duvar', o: 1.8, n: .4, r: .92, k: 1.3 }, bordur: { c: '#bdb8b0', d: 'dokme', o: 1.6, n: .8, r: .9, k: 1.4, islak: .3 }, 
  komsu: { c: '#ffffff', d: 'duvar', o: 2.1, n: .5, r: .92 }, komsu_beyaz: { c: '#f1f0ec', r: .7 }, komsu_gri: { c: '#8f9396', r: .85 }, komsu_koyu: { c: '#585c5f', r: .85 }, cam_koyu: { c: '#1a2734', r: .08 }, kiremit: { c: '#b4573a', r: .95, kiremit: true }, kesit: { c: '#25282b', r: 1 }, kapi_ic: { c: '#fbfaf7', r: .35 },
};
// Kenar yumuşatma (MSAA) HDR değerleri ortalarsa parlak zemin önündeki koyu kenar basamaklı kalır. Sahne bu yüzden sıkıştırılmış yazılır (0–1, karekök: 10 bit hedefte koyu tonlar bantlaşmaz), son geçişte açılır (Efekt.tsx AC). Tek bozuk piksel de burada kırpılır.
export const SIK = 'gl_FragColor.rgb = min(max(gl_FragColor.rgb, vec3(0.)), vec3(60.)); gl_FragColor.rgb = sqrt(gl_FragColor.rgb / (1. + max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b))));';
export const AC = 'vec3 ac(vec3 c) { c *= c; return c / max(1. - max(c.r, max(c.g, c.b)), .0164); }';
THREE.ShaderChunk.dithering_fragment = SIK;
// golgeKenar: gölge haritasının sınırında gölge yumuşakça biter (alçak güneşte yolda keskin çizgi kalmasın)
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(/return mix\( 1\.0, shadow, shadowIntensity \);/g, 'vec2 gkn = abs(shadowCoord.xy * 2. - 1.); return mix(1.0, shadow, shadowIntensity * smoothstep(1., .72, max(gkn.x, gkn.y)));');
export function isikYama(m: THREE.MeshStandardMaterial, o = 0, don = false, ekstra?: ((s: THREE.WebGLProgramParametersWithUniforms) => void) | ((s: THREE.WebGLProgramParametersWithUniforms) => void)[], anahtar = '') {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uGok: ISIK.gok, uLam: ISIK.lam, uDolu: ISIK.dolu, uOlc: { value: o ? 1 / o : 0 }, uT: ISIK.t, uIs: ISIK.islak });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 _bake; varying vec2 vB; varying vec3 vW; uniform float uDolu, uOlc;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vB = uDolu > .5 ? _bake.xy : _bake.zw; vB *= vB; vB.y *= 2.;
        vec4 wq = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          wq = instanceMatrix * wq;
        #endif
        vW = (modelMatrix * wq).xyz;
        if (uOlc > 0.) { vec3 wn = abs(normalize(mat3(modelMatrix) * objectNormal)); vec2 w = (wn.y > .6 ? vW.xz : (wn.x > wn.z ? vW.zy : vW.xy)) * uOlc; ${don ? 'w = w.yx;' : ''}
        #ifdef USE_MAP
          vMapUv = w;
        #endif
        #ifdef USE_NORMALMAP
          vNormalMapUv = w;
        #endif
        }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vB; varying vec3 vW; uniform vec3 uGok, uLam; uniform float uT;`)
      .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse = material.diffuseColor * (uGok * vB.x + uLam * vB.y);\nreflectedLight.indirectSpecular *= clamp(vB.x * 1.5 + vB.y * .25, .03, 1.);`);
    for (const f of ekstra ? [ekstra].flat() : []) f(s);
  };
  m.customProgramCacheKey = () => 'b2' + (o ? 1 : 0) + don + anahtar + (ekstra ? [ekstra].flat().map(String).join() : '');
  return m;
}
type Sd = THREE.WebGLProgramParametersWithUniforms;
// Parlak zemin işareti: saydamlık kanalına yazılır (1 yok, 2/3 cilalı, 1/3 ıslak); Efekt.tsx yalnız bu pikseller için ekran yansıması hesaplar
const PARLAK = (s: Sd) => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif (inverseTransformDirection(normalize(vNormal), viewMatrix).y > .9) gl_FragColor.a = .6667;'); };
// Eskimiş yüzey: geniş lekeler, duvarda yağmur izi, zeminde toz ve aşınma (dokunun tekrarını da kırar)
const KIR = (g: number) => (s: Sd) => { s.uniforms.uGr = { value: gurT() }; s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uGr; float gkr(vec2 p) { return texture2D(uGr, p / 64.).r - .5; }`).replace('#include <map_fragment>', `#include <map_fragment>\nvec3 kn = abs(normalize(cross(dFdx(vW), dFdy(vW)))); float kr; if (kn.y > .7) kr = gkr(vW.xz * .23) * 1.1 + gkr(vW.zx * .9 + 7.) * .7 + gkr(vW.xz * 4.1) * .3; else { vec2 kd = vec2(kn.x > kn.z ? vW.z : vW.x, vW.y); kr = gkr(kd * vec2(.31, .22)) * .9 + gkr(kd * vec2(5.3, .16)) * .75 + gkr(kd * vec2(1.3, .9) + 11.) * .5; }
  diffuseColor.rgb *= 1. + ${g.toFixed(2)} * (clamp(kr, -1., 1.) * .16 - .015) * vec3(.9, 1., 1.12);`); };
// Cephe: kat silmesinin iki kenarında 12 mm gölge derzi
const FUGA = (s: Sd) => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nfloat fw = fwidth(vW.y), fy = mod(vW.y - 2.37 + 30., 3.), fd = min(min(fy, 3. - fy), abs(fy - .35)); if (vW.y > 2.5 && vW.y < 17.6 && fw < .2) diffuseColor.rgb *= 1. - .5 * (1. - smoothstep(.006, .008 + fw, fd)) * min(1., .014 / max(fw, .0001));`); };
// Kumaş: kenara bakışta hav ışıması, ilmek diplerinde koyulaşma. Vernik: ahşabın koyu damarı daha mat
// Tablo: resim, en yakın çerçevenin ortasına oturur (oran korunur, taşan kırpılır)
const TABLO = (ad: string) => (s: Sd) => { const l = plan.tablolar.filter(t => t[0] === ad), f = (v: number) => v.toFixed(3); if (!l.length) return; s.vertexShader = s.vertexShader.replace('#include <fog_vertex>', `#include <fog_vertex>\n{ vec3 tl = vec3(vW.x, mod(vW.y - ${f(plan.kot.ilk)}, ${f(plan.kot.kat)}), vW.z); float te = 1e9, tu; ${l.map(([, x, y, z, a, b, w, h]) => `tu = distance(tl, vec3(${f(x)}, ${f(y)}, ${f(z)})); if (tu < te) { te = tu; vMapUv = .5 + vec2(dot(tl.xz - vec2(${f(x)}, ${f(z)}), vec2(${f(a)}, ${f(b)})), tl.y - ${f(y)}) / ${f(Math.max(w, h))}; }`).join('\n')} }`); };
const KUMAS = (g: number) => (s: Sd) => { s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', `float hav = pow(clamp(1. - abs(dot(normal, normalize(vViewPosition))), 0., 1.), 2.4); diffuseColor.rgb = diffuseColor.rgb * (1. + ${(g * 1.1).toFixed(2)} * hav) + vec3(${(g * .05).toFixed(3)}) * hav;\n#include <lights_physical_fragment>\nmaterial.specularColor *= .12;`); };
const VERNIK = (s: Sd) => { s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor * mix(1.35, .8, smoothstep(.04, .3, dot(texture2D(map, vMapUv).rgb, vec3(.33)))), .2, .8);'); };
const KIREMIT = (s: Sd) => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nfloat ky = sin(vW.y * 34.) * .5 + .5, kx = sin((vW.x + vW.z) * 22.) * .5 + .5, kn = fract(sin(dot(floor(vec2((vW.x + vW.z) * 3.5, vW.y * 5.4)), vec2(12.9, 78.2))) * 43758.5); float yk = smoothstep(130., 30., length(vW - cameraPosition)); diffuseColor.rgb *= mix(.86, (.6 + .3 * ky + .2 * kx), yk) * (.85 + .3 * kn);`); };
// Çevre binaları tek malzeme: renk ve yüzey tipi köşeden gelir (model/bina.mjs). 0 sıva, 1 boya, 2 kiremit, 3 koyu cam, 4 taş, 5 ahşap, 6 dam, 7 tente, 8 metal
const KOMSU = (s: Sd) => { Object.assign(s.uniforms, { uGr: { value: gurT() }, uAk: ISIK.ak });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 _renk; varying vec4 vRk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRk = vec4(_renk.rgb * _renk.rgb, _renk.a * 8.);');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vRk; uniform sampler2D uGr; uniform float uAk; float kg(vec2 p) { return texture2D(uGr, p / 64.).r - .5; } float kh(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }`)
    .replace('#include <map_fragment>', `int tp = int(vRk.w + .5); vec3 kn = normalize(cross(dFdx(vW), dFdy(vW))); float dusey = step(abs(kn.y), .7), uzk = length(vViewPosition), yk = smoothstep(110., 25., uzk);
      vec2 ku = dusey > .5 ? vec2(dot(vW.xz, normalize(vec2(kn.z, -kn.x) + 1e-5)), vW.y) : vW.xz; float puruz = .92, metl = 0., kab = 0.; vec3 dk = texture2D(map, vMapUv).rgb; diffuseColor.rgb = vRk.rgb;
      if (tp == 0) { float kr = dusey > .5 ? kg(ku * vec2(.31, .22)) * .9 + kg(ku * vec2(5.3, .16)) * .8 + kg(ku * vec2(1.3, .9) + 11.) * .5 : kg(ku * .4) + kg(ku * 2.1) * .6; diffuseColor.rgb *= dk * 1.35 * (1. + clamp(kr, -1., 1.) * .2 * vec3(.9, 1., 1.12)); kab = 1.; }
      else if (tp == 1) { puruz = .55; diffuseColor.rgb *= 1. + kg(ku * 1.3) * .12; }
      else if (tp == 2) { vec2 q = vec2(abs(kn.x) > abs(kn.z) ? vW.z : vW.x, vW.y * 2.35); float sx = q.x * 4.4, sy = q.y * 2.6, h = kh(floor(vec2(sx, sy))), ov = abs(sin(sx * 3.1416)), kt = fract(sy); diffuseColor.rgb *= mix(vec3(.8), (.42 + .66 * ov) * (.62 + .45 * smoothstep(0., .3, 1. - kt)) * mix(vec3(1.), vec3(.86, .9, .98), h) * vec3(1.05), yk) * (.78 + .36 * h) * (1. + kg(vW.xz * .7) * .5); }
      else if (tp == 3) { puruz = .05; diffuseColor.rgb *= .7 + .6 * kh(floor(ku * vec2(.6, .33))); }
      else if (tp == 4) { float sy = ku.y / .24, r0 = floor(sy), sx = ku.x / .52 + kh(vec2(r0, 3.)) * 7., h = kh(vec2(floor(sx), r0)); vec2 f = vec2(fract(sx), fract(sy)); float dz = min(min(f.x, 1. - f.x) * 2.2, min(f.y, 1. - f.y)); diffuseColor.rgb *= mix(.95, mix(.5, 1., smoothstep(.02, .1, dz)) * (.72 + .56 * h), yk) * (.94 + kg(ku * 9.) * .5); }
      else if (tp == 5) { float r0 = floor(ku.y / .145), f = fract(ku.y / .145); diffuseColor.rgb *= mix(1., (.8 + .4 * kh(vec2(r0, 1.))) * smoothstep(0., .12, f) * (1. + kg(ku * vec2(2.2, 38.)) * .7), yk) * 1.1; puruz = .6; }
      else if (tp == 6) { diffuseColor.rgb *= (.92 + kg(ku * .35) * .5 + kg(ku * 2.6) * .28) * mix(1., .93 + .07 * step(.03, fract(ku.x)), yk); }
      else if (tp == 7) { diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .84, .78), step(.5, fract((abs(kn.x) > abs(kn.z) ? vW.z : vW.x) * 1.8))); puruz = .85; }
      else { puruz = .3; metl = .75; }`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = puruz;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metl;')
    .replace('#include <normal_fragment_maps>', 'vec3 dnk = normal;\n#include <normal_fragment_maps>\nnormal = normalize(mix(dnk, normal, kab * yk));')
    .replace('#include <emissivemap_fragment>', 'if (tp == 3) { float kt = kh(floor(ku * vec2(.6, .33)) + 5.); totalEmissiveRadiance += uAk * step(.6, kt) * vec3(.42, .27, .13) * (.5 + kt * .6); }'); };
export const GUR = 'uniform sampler2D uGr; float h21(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }\nfloat gur(vec2 p) { return texture2D(uGr, p / 64.).r; }';
// Yumuşak gürültü dokusu: gölgelendiricide hesaplamak yerine tek okuma (telefonda belirgin hız)
let _gr: THREE.DataTexture | null = null;
export const gurT = () => { if (_gr) return _gr; const n = 256, d = new Uint8Array(n * n), h = (i: number, j: number) => { const v = Math.sin((i & 63) * 127.1 + (j & 63) * 311.7) * 43758.5453; return v - Math.floor(v); }; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = x / 4, b = y / 4, i = Math.floor(a), j = Math.floor(b), q = (t: number) => t * t * (3 - 2 * t), u = q(a - i), v = q(b - j); d[y * n + x] = 255 * ((h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v); } _gr = new THREE.DataTexture(d, n, n, THREE.RedFormat); _gr.wrapS = _gr.wrapT = THREE.RepeatWrapping; _gr.magFilter = THREE.LinearFilter; _gr.minFilter = THREE.LinearMipmapLinearFilter; _gr.generateMipmaps = true; _gr.needsUpdate = true; return _gr; };
// Bulut gölgesi: rüzgârla kayan geniş lekeler, doğrudan ışığı kısar
const BULUT = `float bg = 1. - uBl * .75 * smoothstep(.42, .72, gur(vW.xz / 330. - uT * vec2(.02, .008)) * .7 + gur(vW.xz / 120. - uT * vec2(.03, .012)) * .3);`;
// Yamaç ve arsalar: uzakta kireçtaşı ve kuru ot (hava fotoğrafı), çok uzakta makî örtüsü; yakında 2K taranmış kırmızı toprak ile kireçtaşı parlaklığa (yüksekliğe) göre iç içe geçer
const kenar = (t: THREE.Texture) => { t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const ARAZI = (s: Sd) => { Object.assign(s.uniforms, { uGr: { value: gurT() }, uKn: { value: doku('kayalik_n', false) }, uTp: { value: doku('toprak') }, uTn: { value: doku('toprak_n', false) }, uKr: { value: doku('kirec') }, uKrn: { value: doku('kirec_n', false) }, uYu: { value: kenar(doku('yer_u')) }, uYn: { value: kenar(doku('yer_un', false)) }, uYh: { value: doku('yer_h', false) }, uSun: ISIK.gyon, uBl: ISIK.bulut });
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uKn, uTp, uTn, uKr, uKrn, uYu, uYn, uYh; uniform float uBl; uniform vec3 uSun; float ozG = 1.; ${GUR}\nconst mat2 DN = mat2(.83, .56, -.56, .83), DM = mat2(.42, -.907, .907, .42);`)
    .replace('#include <map_fragment>', `vec2 ap = vW.xz, aq = DN * ap, ar = DM * ap; float uz = length(vW - cameraPosition); vec3 kA = texture2D(map, ap / 31.).rgb, kB = texture2D(map, aq / 87. + .37).rgb; float ln = gur(ap / 46.) * .6 + gur(ap / 13.) * .4;
      vec3 az = mix(kA, kB, .45), dz = az; az = mix(az, vec3(.29, .188, .114), smoothstep(.38, .66, ln) * .7); 
      // uzak yamaç: gerçek uydu rengi ve gerçek sırt/vadi eğimi; yakındaki dokular üstüne ince ayrıntı verir
      vec2 uy = vec2(ap.x, -ap.y) / 7260. + .5; float uzk = smoothstep(130., 560., uz); vec3 ys = texture2D(uYu, uy).rgb, yn3 = texture2D(uYn, uy).xyz; float yl = dot(ys, vec3(.3, .55, .15)); ys = mix(vec3(yl), ys, .8) * vec3(.95, 1., .84) * min(.2 + 1.35 * yl, .17 / max(.001, yl)); ys *= (.35 + dot(kA + kB, vec3(.6))) * (.72 + .56 * gur(ap / 21.)) * mix(vec3(1.), vec3(.30, .42, .22), .8 * smoothstep(.46, .58, gur(aq / 9.) * .6 + gur(ar / 26.) * .4) * (.35 + .65 * smoothstep(-.012, .012, ys.g - ys.r * .98))) * (1. + 1.3 * (yn3.z - .5)); vec2 eg2 = vec2(0.); float yk = smoothstep(210., 45., uz), otm = smoothstep(.62, .34, ln);
      vec2 tx = dFdx(ap), ty = dFdy(ap), qx = DN * tx, qy = DN * ty, rx = DM * tx, ry = DM * ty;
      // yakında gerçek derinlik: bakış yönünde kayan yükseklik (paralaks), çukurda koyulaşma, taşın güneşe göre kendi gölgesi
      float yn = smoothstep(17., 6., uz), hy = .5; if (yn > 0.) { float d0 = smoothstep(.36, .64, gur(ap * .55)), k0 = smoothstep(.55, .76, gur(aq / 7.)); vec3 vv = normalize(cameraPosition - vW); vec2 pr = vv.xz / max(vv.y, .3) * .075 * yn, kay = vec2(0.);
        #define YH(p) mix(mix(textureGrad(uYh, (p) / 3.1, tx / 3.1, ty / 3.1).r, textureGrad(uYh, DM * (p) / 4.7 + .3, rx / 4.7, ry / 4.7).r, d0), textureGrad(uYh, DN * (p) / 3.7, qx / 3.7, qy / 3.7).g, k0)
        for (int i = 0; i < 2; i++) { hy = YH(ap + kay); kay = mix(kay, pr * (hy - .6), .85); }
        vec2 gs = normalize(uSun.xz + 1e-4) * min(length(uSun.xz) / max(uSun.y, .15), 2.2) * .03; float hs = max(YH(ap + kay + gs) - .12, YH(ap + kay + gs * 2.2) - .28); ozG = 1. - yn * .75 * smoothstep(.02, .22, hs - hy); ap += kay; aq = DN * ap; ar = DM * ap; }
      if (yk > 0.) { float g1 = gur(ap * .55), g2 = gur(ar * 1.9 + 3.), g3 = gur(aq / 7.); vec3 t1 = textureGrad(uTp, ap / 3.1, tx / 3.1, ty / 3.1).rgb, t2 = textureGrad(uTp, ar / 4.7 + .3, rx / 4.7, ry / 4.7).rgb, k1 = textureGrad(uKr, aq / 3.7, qx / 3.7, qy / 3.7).rgb; k1 = mix(k1, vec3(.40, .354, .289), smoothstep(14., 70., uz) * .72); float a1 = dot(t1, vec3(.4)), a2 = dot(t2, vec3(.4)), ak = dot(k1, vec3(.33)), d1 = smoothstep(-.16, .16, (g1 - .5) * .9 + a2 - a1), dk = smoothstep(-.1, .16, (g3 - .66) * 1.5 + (g2 - .5) * .35 + (ak - .36) * .6 - otm * .12) * mix(1., .62, smoothstep(20., 90., uz));
        vec3 zm = mix(mix(t1, t2, d1), k1 * vec3(1., .95, .87), dk); zm *= mix(vec3(1.), dz / vec3(0.235,0.196,0.117), .4) * (.86 + .28 * ln); zm *= mix(1., .5 + .82 * hy, yn * .85); if (uz < 9.) { float ya = smoothstep(9., 2.5, uz); vec3 inc = textureGrad(uTp, ar / .83, rx / .83, ry / .83).rgb; zm *= mix(1., clamp(dot(inc, vec3(.4)) / .26, .55, 1.5), ya * .5); }
        // kuru ot örtüsü: tutam tutam, toprağın çukurunda
        float ot = otm * smoothstep(.36, .62, gur(ap * 2.7) * .55 + gur(ar * 9.) * .45) * (1. - dk); zm = mix(zm, vec3(.27, .215, .105) * (.45 + .8 * gur(ap * 37.) + .55 * gur(ar * 83.)), ot * .6); az = mix(az, zm, yk);
        vec2 n1 = textureGrad(uTn, ap / 3.1, tx / 3.1, ty / 3.1).xy * 2. - 1., n2 = textureGrad(uTn, ar / 4.7 + .3, rx / 4.7, ry / 4.7).xy * 2. - 1., nk = textureGrad(uKrn, aq / 3.7, qx / 3.7, qy / 3.7).xy * 2. - 1.; eg2 = mix(mix(n1, transpose(DM) * n2, d1), transpose(DN) * nk, dk) * (1. - ot * .5) * (1.25 + .55 * yn) * exp(-uz / 95.); }
      az = mix(az, vec3(.17, .148, .072) * (.7 + kA.g * 1.6), .38 * otm * (1. - yk)); az = mix(vec3(dot(az, vec3(.3, .55, .15))), az, mix(.86, 1.06, yk)); diffuseColor.rgb = mix(diffuseColor.rgb * az * mix(vec3(.86, .82, .75), vec3(.98, .955, .77), yk), ys, uzk * .94);`)
    .replace('#include <normal_fragment_maps>', `vec2 e1 = texture2D(uKn, ap / 31.).xy * 2. - 1.; vec2 eg = e1 * .75 * exp(-uz / 420.) * (1. - yk * .6) + eg2 + (yn3.xy * 2. - 1.) * uzk * 1.7; normal = normalize(normal + (viewMatrix * vec4(eg.x, 0., eg.y, 0.)).xyz);`)
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${BULUT} reflectedLight.directDiffuse *= bg * ozG;`); };
// Yağmurda zemin: koyulaşır, parlar; çukurlarda su birikir ve damla halkaları oluşur
const ISLAK = (g: number) => (s: Sd) => { s.uniforms.uGr = { value: gurT() }; const gurlu = s.fragmentShader.includes('float gur('), sampler = s.fragmentShader.includes('sampler2D uGr;'); if (sampler && !gurlu) s.fragmentShader = s.fragmentShader.replace('uniform sampler2D uGr;', ''); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uIs; ${gurlu ? '' : GUR}`)
  .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nfloat ist = 0., gol = 0.; if (uIs > 0.) { ist = uIs * smoothstep(.75, .96, inverseTransformDirection(normalize(vNormal), viewMatrix).y); gol = ist * ${g.toFixed(2)} * smoothstep(.55, .74, gur(vW.xz * .55) * .6 + gur(vW.xz * 1.9) * .4); diffuseColor.rgb *= 1. - .42 * ist - .2 * gol; roughnessFactor = mix(mix(roughnessFactor, .42, ist * ${(.35 + g * .6).toFixed(2)}), .035, gol); }`)
  .replace('#include <lights_physical_fragment>', `if (gol > .01) { vec2 hp = vW.xz * 3.2, hc = floor(hp); vec2 eg2 = vec2(0.); for (int i = 0; i < 2; i++) { vec2 c = hc + float(i) * vec2(.0, 1.) , r = hp - c - .5 - (vec2(h21(c), h21(c + 7.)) - .5) * .6; float tt = fract(uT * 1.3 + h21(c + 3.)), d = length(r); eg2 += r / max(d, .01) * sin((d - tt * .55) * 38.) * smoothstep(.09, .0, abs(d - tt * .55)) * (1. - tt); } vec3 dz = (viewMatrix * vec4(eg2.x * .22, 1., eg2.y * .22, 0.)).xyz; normal = normalize(mix(normal, dz, gol)); }\n#include <lights_physical_fragment>`).replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif (ist > .5) gl_FragColor.a = gol > .45 ? .3333 : .6667;'); };
const ZINCIR = (...f: (((s: Sd) => void) | undefined)[]) => { const l = f.filter(Boolean) as ((s: Sd) => void)[]; return l.length ? l : undefined; };
const yapi = new Map<string, THREE.Material>();
export const isiyan: THREE.MeshStandardMaterial[] = [];
export function malzeme(ad: string): THREE.Material {
  ad = ad.replace(/@\d+$/, ''); // dilim eki: aynı malzeme
  if (yapi.has(ad)) return yapi.get(ad)!;
  let m: THREE.Material;
  if (ad.startsWith('cam') && ad !== 'cam_koyu' && ad !== 'cam_siyah') {
    const g = new THREE.MeshStandardMaterial({ color: ad === 'cam' ? '#a9c0c6' : '#b9d3d3', roughness: .03, metalness: 0, transparent: true, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6 });
    g.onBeforeCompile = s => { s.uniforms.uGr = { value: gurT() }; s.uniforms.uIs = ISIK.islak; s.uniforms.uT = ISIK.t; s.uniforms.uGok = ISIK.gok; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', `#include <project_vertex>\nvec4 wq = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nwq = instanceMatrix * wq;\n#endif\nvW = (modelMatrix * wq).xyz;`); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform float uIs, uT; uniform vec3 uGok; ${GUR}\nfloat damla(vec2 p, float k) { float ka = h21(vec2(floor(p.x), k)), y = p.y + uT * (ka > .72 ? .5 + ka : 0.); vec2 c = floor(vec2(p.x, y)), r = fract(vec2(p.x, y)) - .5 - (vec2(h21(c + k), h21(c + k + 5.)) - .5) * .5; float b = .10 + .16 * h21(c + k + 9.), d = length(r * vec2(1., .8)); return step(.45, h21(c + k + 2.)) * smoothstep(b, b * .55, d) * (.35 + .65 * smoothstep(-b, b, r.y)); }`); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float fr = pow(1. - abs(dot(normal, normalize(vViewPosition))), 3.);\noutgoingLight = totalSpecular / max(.06 + .8 * fr, .06) * .5 + diffuseColor.rgb * .05;\ndiffuseColor.a = ${ad === 'cam' ? '.07' : '.11'} + .75 * fr;\n${ad === 'cam' ? 'if (uIs > 0.) { vec2 cp = vec2(vW.x + vW.z, vW.y); float dm = max(damla(cp * 26., 1.), damla(cp * 47., 4.) * .7) * uIs * smoothstep(9., 2., length(vViewPosition)); outgoingLight += uGok * dm * .55; diffuseColor.a = min(1., diffuseColor.a + dm * .3); }' : ''}\n#include <opaque_fragment>`); };
    m = g;
  } else {
    const t = M[ad] ?? { c: '#ff00ff' }, g = new THREE.MeshStandardMaterial({ roughness: t.r ?? .8, metalness: t.m ?? 0, side: t.cift || ad === 'boya' || ad === 'cephe' ? THREE.DoubleSide : THREE.FrontSide, shadowSide: THREE.DoubleSide, envMapIntensity: t.env ?? 1 });
    g.color.set(t.c ?? '#ffffff').multiplyScalar(t.k ?? 1);
    if (t.d) { g.map = doku(t.d); if (t.n) { g.normalMap = doku(t.d + '_n', false); g.normalScale.setScalar(t.n); } }
    if (t.nd) { g.normalMap = doku(t.nd + '_n', false); g.normalScale.setScalar(t.n!); }
    if (t.e) { g.emissive.set(t.c!); g.userData.e = t.e; isiyan.push(g); }
    const kay = ({ toprak: -1, beton_yol: -2.5, avlu: -2.4, kilit: -3, cim: -3, asfalt: -3.5, kaldirim: -3.8, bordur: -3.8, cizgi: -5 } as Record<string, number>)[ad]; if (kay) { g.polygonOffset = true; g.polygonOffsetFactor = g.polygonOffsetUnits = kay; }
    m = isikYama(g, t.o, t.don, ZINCIR(ad === 'arazi' ? ARAZI : ad === 'komsu' ? KOMSU : ad === 'cephe' || ad === 'bant' ? FUGA : ad.startsWith('tablo') ? TABLO(ad) : t.kumas ? KUMAS(t.kumas) : t.vernik ? VERNIK : t.kir ? KIR(t.kir) : t.kiremit ? KIREMIT : undefined, t.islak ? ISLAK(t.islak) : undefined, /^(parke|seramik|seramik_koyu|granit)$/.test(ad) ? PARLAK : undefined, /^(komsu|cam_koyu|avlu|metal$)/.test(ad) ? GIZLE : /^(arazi|toprak|beton_yol|cim)$/.test(ad) ? GIZLE_YER : undefined), `${t.kir ?? 0}/${t.islak ?? 0}/${t.kumas ?? 0}/${t.vernik ?? 0}/${ad.startsWith('tablo') ? ad : ''}`);
  }
  m.name = ad; yapi.set(ad, m); return m;
}
// çalışma anında üretilen parçalar için sabit pişmiş ışık
export function sabitBake(g: THREE.BufferGeometry, gok: number, lam: number) { const n = g.attributes.position.count, a = new Float32Array(n * 4), x = Math.sqrt(gok), y = Math.sqrt(lam / 2); for (let i = 0; i < n; i++) a.set([x, y, x, y], i * 4); g.setAttribute('_bake', new THREE.BufferAttribute(a, 4)); return g; }
