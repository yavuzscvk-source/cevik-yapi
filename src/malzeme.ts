import * as THREE from 'three';
export const ISIK = { gok: { value: new THREE.Color(1, 1, 1) }, lam: { value: new THREE.Color(0, 0, 0) }, dolu: { value: 1 }, t: { value: 0 }, ak: { value: 0 }, islak: { value: 0 }, bulut: { value: 0 }, ruzgar: { value: 1 }, gokT: { value: null as THREE.Texture | null }, gokA: { value: 0 }, ark: { value: 1 }, gyon: { value: new THREE.Vector3(.6, .6, .4) }, gren: { value: new THREE.Color(1, 1, 1) } };
const L = typeof window === 'undefined' ? null : new THREE.TextureLoader(), cache = new Map<string, THREE.Texture>();
export function doku(ad: string, srgb = true, ext = 'webp') {
  const k = ad + srgb; if (cache.has(k)) return cache.get(k)!; const t = L!.load(`./doku/${ad}.${ext}`);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = !srgb ? 4 : /parke|karo|beton/.test(ad) ? 8 : /toprak|kayalik|cim|orman/.test(ad) ? 6 : 4; if (ad.startsWith('gok_')) { t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 1; } if (srgb) t.colorSpace = THREE.SRGBColorSpace; cache.set(k, t); return t;
}
type T = { c?: string; k?: number; r?: number; m?: number; d?: string; nd?: string; kir?: number; o?: number; n?: number; e?: number; don?: boolean; cift?: boolean; kiremit?: boolean; env?: number; islak?: number };
// islak: yağmurda su tutma, c: renk, k: parlaklık çarpanı, d: doku, o: dokunun kapladığı metre, n: kabartma gücü, e: ışıma
const M: Record<string, T> = {
  cephe: { c: '#fbf4e8', d: 'siva', o: 3, n: .3, r: .92, k: 1.2 }, cephe_koyu: { c: '#565452', d: 'siva', o: 3, n: .35, r: .85, k: 1.1 }, cephe_ahsap: { c: '#dcc3a4', d: 'ahsap', o: 1.6, n: .5, r: .62, k: 1.5 }, bant: { c: '#fbf9f5', r: .85 }, cephe_alt: { c: '#f3f0ea', r: .9 },
  boya: { c: '#f5f0e8', r: .95, nd: 'siva', o: 1.6, n: .1 }, boya_hol: { c: '#ece7de', r: .95, nd: 'siva', o: 1.6, n: .1 }, supurgelik: { c: '#ffffff', r: .5 }, tavan: { c: '#fdfcfa', r: 1 }, tavan_zemin: { c: '#e2dfda', d: 'beton', o: 3, r: .95, k: 2 },
  parke: { c: '#ffffff', d: 'parke', o: 2.4, n: .5, r: .42, k: 1.18 }, seramik: { c: '#d9d1c5', d: 'karo', o: 4.8, n: .4, r: .3 }, seramik_koyu: { c: '#85888a', d: 'karo', o: 4.8, n: .4, r: .35 }, seramik_duvar: { c: '#ebe7df', d: 'karo', o: 2.4, n: .4, r: .18 }, balkon: { c: '#bdb6aa', d: 'karo', o: 4.8, n: .4, r: .55 },
  granit: { c: '#c9c4bb', d: 'granit', o: 1.1, r: .3 }, mermer: { c: '#fffaf2', d: 'mermer', o: 1.3, r: .18, k: 1.3 }, teras: { c: '#d8d3c9', d: 'granit', o: 2, r: .95, islak: .9 },
  dolap: { c: '#f3f1ec', r: .32 }, ahsap: { c: '#ecd6b9', d: 'ahsap', o: 1.1, n: .3, r: .5, k: 1.6 }, ahsap_panel: { c: '#c79468', d: 'ahsap', o: 1.4, n: .5, r: .55, k: 1.1, don: true }, siyah: { c: '#1b1c1d', r: .6 }, dograma: { c: '#2e3134', r: .42, m: .35 }, metal: { c: '#cfd2d4', r: .28, m: .85 }, celik_koyu: { c: '#2b2c2e', r: .4, m: .5 }, metal_kabin: { c: '#c3c6c8', r: .35, m: .7 },
  cam_siyah: { c: '#0b0c0d', r: .06 }, beyaz: { c: '#fbfbf9', r: .12 }, banyo_ic: { c: '#eef0ef', r: .1 }, ayna: { c: '#e4eaeb', r: .02, m: 1, env: 1.3 }, ekran: { c: '#090a0c', r: .12 },
  kumas: { c: '#d6cfc3', d: 'kumas', o: .9, n: .5, r: 1, k: 6 }, kumas_koyu: { c: '#7d8a90', d: 'kumas', o: .9, n: .5, r: 1, k: 4.5 }, keten: { c: '#f4efe6', r: 1 }, nevresim: { c: '#e6e6e1', d: 'kumas', o: 1.2, n: .5, r: 1, k: 6.5 }, battaniye: { c: '#1f7480', d: 'kumas', o: .7, n: .7, r: 1, k: 5.5 }, yastik: { c: '#d08a58', d: 'kumas', o: .7, n: .6, r: 1, k: 5.5 },
  abajur: { c: '#f6ead6', r: .9, e: .5 }, hali: { c: '#e2dacd', d: 'kumas', o: .5, n: 1, r: 1, k: 5.5 }, perde: { c: '#efe9de', r: 1, cift: true }, yaprak: { c: '#4d7a45', r: .6, cift: true }, seramik_vazo: { c: '#e4ded3', r: .4 }, kitap: { c: '#355a63', r: .7 }, tablo: { d: 'tablo', o: 1.05, r: .8 }, tablo2: { d: 'tablo2', o: .8, r: .8 }, isik: { c: '#fff4e0', e: 3 }, kasa: { c: '#fbfaf7', r: .4 }, kapi_koyu: { c: '#4a3a30', r: .45 },
  kolon: { c: '#dcd8d1', d: 'beton', o: 2.5, n: .6, r: .9, k: 1.75 }, cizgi: { c: '#f6f4ee', r: .8 }, kilit: { c: '#cfc8bb', d: 'karo', o: 1.6, n: .8, r: .9, islak: 1 }, asfalt: { c: '#77767a', d: 'beton', o: 6, n: .5, r: .95, k: .85, islak: 1 }, arazi: { d: 'kayalik', o: 31, r: 1, islak: .25 }, toprak: { c: '#efe9e0', d: 'toprak', o: 3.3, n: .9, r: 1, k: .86, islak: .5 }, cim: { d: 'cim', o: 2.2, r: 1, k: 1.1, islak: .1 }, beton_yol: { c: '#dccfc2', d: 'beton', o: 4, n: .6, r: .95, k: 1.05, islak: .9 }, bordur: { c: '#d6d2ca', r: .9, islak: .2 }, cit_direk: { c: '#c8562f', r: .6 }, cit: { c: '#f2f2f0', r: .5 },
  komsu: { c: '#efece4', k: 1.35, d: 'siva', o: 3.2, n: .3, kir: 1, r: .95 }, komsu_seftali: { c: '#e8cdb0', k: 1.3, d: 'siva', o: 3.2, n: .3, kir: 1, r: .95 }, komsu_gok: { c: '#c9d3d6', k: 1.3, d: 'siva', o: 3.2, n: .3, kir: 1, r: .95 }, komsu_beyaz: { c: '#f1f0ec', r: .7 }, komsu_krem: { c: '#eadcc4', k: 1.35, d: 'siva', o: 3.2, n: .3, kir: 1, r: .95 }, komsu_gri: { c: '#8f9396', r: .85 }, komsu_koyu: { c: '#585c5f', r: .85 }, komsu_sari: { c: '#d9ad52', k: 1.3, d: 'siva', o: 3.2, n: .3, kir: 1, r: .95 }, komsu_dam: { c: '#c9c0b2', k: 1.2, d: 'beton', o: 7, n: .4, r: 1, kir: .6, islak: .8 }, cam_koyu: { c: '#1a2734', r: .08 }, kiremit: { c: '#b4573a', r: .95, kiremit: true }, kesit: { c: '#25282b', r: 1 }, kapi_ic: { c: '#fbfaf7', r: .35 },
};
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
// Eskimiş sıva: iki ölçekli leke + yağmur izi (dokunun tekrarını da kırar)
const KIR = (g: number) => (s: Sd) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\nfloat k1 = texture2D(map, vMapUv * .137 + .31).g, k2 = texture2D(map, vec2(vMapUv.x * 1.7, vMapUv.y * .055)).g, k3 = texture2D(map, vMapUv.yx * .043).g;
  float kr = clamp((k1 - .66) * 7. + (k2 - .66) * 6. + (k3 - .66) * 5., -1., 1.); diffuseColor.rgb *= 1. + ${g.toFixed(2)} * (kr * .11 - .015) * vec3(.9, 1., 1.12);`); };
const KIREMIT = (s: Sd) => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nfloat ky = sin(vW.y * 34.) * .5 + .5, kx = sin((vW.x + vW.z) * 22.) * .5 + .5, kn = fract(sin(dot(floor(vec2((vW.x + vW.z) * 3.5, vW.y * 5.4)), vec2(12.9, 78.2))) * 43758.5); float yk = smoothstep(130., 30., length(vW - cameraPosition)); diffuseColor.rgb *= mix(.86, (.6 + .3 * ky + .2 * kx), yk) * (.85 + .3 * kn);`); };
const GUR = 'uniform sampler2D uGr; float h21(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }\nfloat gur(vec2 p) { return texture2D(uGr, p / 64.).r; }';
// Yumuşak gürültü dokusu: gölgelendiricide hesaplamak yerine tek okuma (telefonda belirgin hız)
let _gr: THREE.DataTexture | null = null;
export const gurT = () => { if (_gr) return _gr; const n = 256, d = new Uint8Array(n * n), h = (i: number, j: number) => { const v = Math.sin((i & 63) * 127.1 + (j & 63) * 311.7) * 43758.5453; return v - Math.floor(v); }; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = x / 4, b = y / 4, i = Math.floor(a), j = Math.floor(b), q = (t: number) => t * t * (3 - 2 * t), u = q(a - i), v = q(b - j); d[y * n + x] = 255 * ((h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v); } _gr = new THREE.DataTexture(d, n, n, THREE.RedFormat); _gr.wrapS = _gr.wrapT = THREE.RepeatWrapping; _gr.magFilter = THREE.LinearFilter; _gr.minFilter = THREE.LinearMipmapLinearFilter; _gr.generateMipmaps = true; _gr.needsUpdate = true; return _gr; };
// Bulut gölgesi: rüzgârla kayan geniş lekeler, doğrudan ışığı kısar
const BULUT = `float bg = 1. - uBl * .75 * smoothstep(.42, .72, gur(vW.xz / 330. - uT * vec2(.02, .008)) * .7 + gur(vW.xz / 120. - uT * vec2(.03, .012)) * .3);`;
// Yamaç: uzakta kireçtaşı ve kuru ot (hava fotoğrafı), yakında taşlı toprak, çok uzakta makî örtüsü; kabartma iki dokudan
const ARAZI = (s: Sd) => { Object.assign(s.uniforms, { uGr: { value: gurT() }, uKn: { value: doku('kayalik_n', false) }, uTp: { value: doku('toprak') }, uTn: { value: doku('toprak_n', false) }, uMk: { value: doku('maki') }, uBl: ISIK.bulut });
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uKn, uTp, uTn, uMk; uniform float uBl; ${GUR}`)
    .replace('#include <map_fragment>', `vec2 ap = vW.xz, aq = mat2(.83, .56, -.56, .83) * ap; float uz = length(vW - cameraPosition), yk = exp(-uz / 60.); vec3 kA = texture2D(map, ap / 31.).rgb, kB = texture2D(map, aq / 87. + .37).rgb, tp = texture2D(uTp, aq / 3.4).rgb; float ln = gur(ap / 46.) * .6 + gur(ap / 13.) * .4;
      vec3 az = mix(kA, kB, .45); az = mix(az, tp * vec3(.94, .92, .9), smoothstep(.38, .66, ln) * .7); az *= mix(vec3(1.), tp / vec3(.309, .204, .127), yk * .75); vec3 mm = textureLod(uMk, aq / 270., clamp(log2(uz / 160.), 0., 6.)).rgb; float ort = smoothstep(-.05, .02, mm.g - mm.r + (ln - .5) * .05) * smoothstep(30., 420., uz);
      az = mix(az, vec3(.052, .066, .026) * (.75 + ln * .6), ort * .86); az = mix(az, vec3(.17, .148, .072) * (.7 + kA.g * 1.6), .38 * smoothstep(.62, .34, ln)); diffuseColor.rgb *= az * vec3(1.06, 1.0, .9) * .86;`)
    .replace('#include <normal_fragment_maps>', `vec2 e1 = texture2D(uKn, ap / 31.).xy * 2. - 1., e2 = texture2D(uTn, aq / 3.4).xy * 2. - 1.; vec2 eg = e1 * .75 * exp(-uz / 420.) + (transpose(mat2(.83, .56, -.56, .83)) * e2) * .8 * yk; normal = normalize(normal + (viewMatrix * vec4(eg.x, 0., eg.y, 0.)).xyz);`)
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${BULUT} reflectedLight.directDiffuse *= bg;`); };
// Yağmurda zemin: koyulaşır, parlar; çukurlarda su birikir ve damla halkaları oluşur
const ISLAK = (g: number) => (s: Sd) => { s.uniforms.uGr = { value: gurT() }; const gurlu = s.fragmentShader.includes('float gur('); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uIs; ${gurlu ? '' : GUR}`)
  .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nfloat ist = 0., gol = 0.; if (uIs > 0.) { ist = uIs * smoothstep(.75, .96, inverseTransformDirection(normalize(vNormal), viewMatrix).y); gol = ist * ${g.toFixed(2)} * smoothstep(.55, .74, gur(vW.xz * .55) * .6 + gur(vW.xz * 1.9) * .4); diffuseColor.rgb *= 1. - .42 * ist - .2 * gol; roughnessFactor = mix(mix(roughnessFactor, .42, ist * ${(.35 + g * .6).toFixed(2)}), .035, gol); }`)
  .replace('#include <lights_physical_fragment>', `if (gol > .01) { vec2 hp = vW.xz * 3.2, hc = floor(hp); vec2 eg2 = vec2(0.); for (int i = 0; i < 2; i++) { vec2 c = hc + float(i) * vec2(.0, 1.) , r = hp - c - .5 - (vec2(h21(c), h21(c + 7.)) - .5) * .6; float tt = fract(uT * 1.3 + h21(c + 3.)), d = length(r); eg2 += r / max(d, .01) * sin((d - tt * .55) * 38.) * smoothstep(.09, .0, abs(d - tt * .55)) * (1. - tt); } vec3 dz = (viewMatrix * vec4(eg2.x * .22, 1., eg2.y * .22, 0.)).xyz; normal = normalize(mix(normal, dz, gol)); }\n#include <lights_physical_fragment>`); };
const ZINCIR = (...f: (((s: Sd) => void) | undefined)[]) => { const l = f.filter(Boolean) as ((s: Sd) => void)[]; return l.length ? l : undefined; };
const yapi = new Map<string, THREE.Material>();
export const isiyan: THREE.MeshStandardMaterial[] = [];
export function malzeme(ad: string): THREE.Material {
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
    const kay = ({ toprak: -1, beton_yol: -2.5, kilit: -3, cim: -3, asfalt: -3.5, cizgi: -5 } as Record<string, number>)[ad]; if (kay) { g.polygonOffset = true; g.polygonOffsetFactor = g.polygonOffsetUnits = kay; }
    m = isikYama(g, t.o, t.don, ZINCIR(ad === 'arazi' ? ARAZI : t.kir ? KIR(t.kir) : t.kiremit ? KIREMIT : undefined, t.islak ? ISLAK(t.islak) : undefined), `${t.kir ?? 0}/${t.islak ?? 0}`);
  }
  m.name = ad; yapi.set(ad, m); return m;
}
// çalışma anında üretilen parçalar için sabit pişmiş ışık
export function sabitBake(g: THREE.BufferGeometry, gok: number, lam: number) { const n = g.attributes.position.count, a = new Float32Array(n * 4), x = Math.sqrt(gok), y = Math.sqrt(lam / 2); for (let i = 0; i < n; i++) a.set([x, y, x, y], i * 4); g.setAttribute('_bake', new THREE.BufferAttribute(a, 4)); return g; }
