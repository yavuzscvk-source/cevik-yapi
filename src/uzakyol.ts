import * as THREE from 'three';
import { FAR, ISIK, gurT } from './malzeme';
const KARE = 420;
/** 1 km ötesindeki yollar (yol.bin): tek çizim. Şerit çizgileri, bulvar refüjü, bordür, kaldırım ve gece lamba ışığı gölgelendiricide; genişlik ve çizgiler temsilî, eksenler OSM. */
export function uzakYol(b: ArrayBuffer) {
  const [ni, nk] = new Uint32Array(b, 0, 2), d = new Uint32Array(b, 8, ni), k = new Int16Array(b, 8 + ni * 4, nk * 6), p = new Float32Array(nk * 3), y = new Float32Array(nk * 3), g = new THREE.BufferGeometry();
  for (let i = 0; i < nk; i++) { p.set([k[i * 6] / 9, k[i * 6 + 1] / 40, k[i * 6 + 2] / 9], i * 3); y.set([k[i * 6 + 3] / 50, k[i * 6 + 4] / 4, k[i * 6 + 5]], i * 3); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nk * 3).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('aY', new THREE.BufferAttribute(y, 3)); 
  // kaldırımlar 420 m'lik karelere ayrılır, yalnız yakındakiler çizilir
  const ana: number[] = [], kare = new Map<number, number[]>(); for (let i = 0; i < ni; i += 3) { if (y[d[i] * 3] < 90) { ana.push(d[i], d[i + 1], d[i + 2]); continue; } const h = Math.floor(p[d[i] * 3] / KARE) * 64 + Math.floor(p[d[i] * 3 + 2] / KARE); let q = kare.get(h); if (!q) kare.set(h, (q = [])); q.push(d[i], d[i + 1], d[i + 2]); } g.setIndex(ana);
  const mal = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  mal.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uGok: ISIK.gok, uFr: ISIK.far, uFy: ISIK.farY, uAk: ISIK.ak, uIs: ISIK.islak, uGr: { value: gurT() } });
    // geniş yol dar yolun üstünde kalsın diye görüntü derinliği kameraya biraz çekilir (ekrandaki yeri değişmez)
    s.vertexShader = 'attribute vec3 aY; varying vec3 vY; varying vec2 vP; varying float vH;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvY = aY; vP = position.xz; vH = position.y; { float u = length(mvPosition.xyz); gl_Position = projectionMatrix * vec4(mvPosition.xyz * (1. - min(.0018 * (1. + aY.z) * u, 5.) / u), 1.); }');
    s.fragmentShader = FAR + ' varying float vH; uniform vec3 uGok; uniform float uAk, uIs; uniform sampler2D uGr; varying vec3 vY; varying vec2 vP; float isk;\nfloat cz(float d, float w, float f) { return clamp((w + f * .5 - d) / f, 0., 1.) * min(1., 2. * w / f + .12); }\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float t = floor(vY.z + .5), a = abs(vY.x), f = max(fwidth(vY.x), .02), fb = max(fwidth(vY.y), .02), g = t > 4.5 ? 4.2 : t > 3.5 ? 9. : t > 2.5 ? 5.2 : t > 1.5 ? 3.6 : 2.6, n1 = texture2D(uGr, vP / 47.).r, n2 = texture2D(uGr, vP / 7.3).r, n3 = texture2D(uGr, vP.yx / 1.9).r * .6 + texture2D(uGr, vP / .47).r * .4, ny = smoothstep(.06, .004, f), ke = t > 4.5 ? 4.62 : t > 3.5 ? 11.6 : t > 2.5 ? 7.2 : t > 1.5 ? 5. : t > .5 ? 2.6 : 2.;
        vec3 as = vec3(.172, .160, .146) * (.74 + .32 * n1 + .2 * n2) * mix(1., .66 + .68 * n3, ny * .75); as *= 1. - .3 * smoothstep(.028, .0, abs(n1 - .5) + .02 * n2) * ny; // çatlak ve yama
        as *= 1. - .12 * exp(-pow((abs(a - g * .5) - .9) / .35, 2.)) * step(.5, t); // teker izi
        float ks = mix(clamp((abs(fract(vY.y / 9.) - .5) * 9. - 3.) / fb + .5, 0., 1.), .33, smoothstep(2., 6., fb)), ci = 0.;
        if (t > 4.5) ci = max(cz(a, .08, f) * ks, cz(abs(a - 3.9), .08, f)); else if (t > 3.5) ci = max(max(cz(abs(a - 1.95), .08, f), cz(abs(a - 8.6), .08, f)), cz(abs(a - 5.3), .08, f) * ks); else if (t > 1.5) ci = max(cz(a, .08, f) * ks, cz(abs(a - g + .35), .06, f)); else ci = max(cz(a, .06, f) * ks * step(.5, t), cz(abs(a - ke + .3), .055, f)) * (.72 + .5 * n2);
        as = mix(as, vec3(.62, .61, .58) * (.7 + .3 * n2), ci * .85);
        float ka = smoothstep(g - f * .5, g + f * .5, a) * step(1.5, t); vec3 kl = vec3(.33, .315, .29) * (.8 + .3 * n1) * (1. - .1 * step(.93, fract(vY.y / 1.6)) * step(fb, .5)); kl = mix(kl, vec3(.46, .45, .42), smoothstep(.22 + f, .22, a - g)); as = mix(as, kl, ka);
        if (t > 3.5 && t < 4.5) { float re = smoothstep(1.5 + f * .5, 1.5 - f * .5, a); as = mix(as, mix(vec3(.46, .45, .42), mix(vec3(.10, .13, .045), vec3(.21, .17, .10), smoothstep(.45, .62, n1)) * (.7 + .6 * n2), smoothstep(1.32 + f * .5, 1.32 - f * .5, a)), re); }
        if (t < 1.5) as = mix(as, vec3(.40, .34, .25) * (.6 + .6 * n3), smoothstep(.0, .5, a - ke + .55 * n2 + .22) * .8); // toprak karışmış kenar
        if (a > ke + .02 && vY.x < 50.) as = mix(vec3(.36, .31, .23), vec3(.21, .22, .11), smoothstep(.4, .65, n1)) * (.55 + .5 * n2 + .3 * n3); // şev
        if (vY.x > 50.) { float k = vY.x - 100., ta = step(.94, fract(vY.y / 1.2)) + step(.9, fract(k / .6)); as = vec3(.34, .322, .295) * (.78 + .3 * n1 + .16 * (n3 - .5)) * (1. - .22 * min(1., ta) * step(fb, .3) * step(.17, k)); as = mix(as, vec3(.50, .49, .46) * (.86 + .2 * n2) * (1. - .35 * step(.95, fract(vY.y)) * step(fb, .3)), smoothstep(.15 + f, .15, k)); as *= k < -.01 || k > 1.51 ? .72 : 1.; } // yükseltilmiş kaldırım ve bordür
        diffuseColor.rgb = as * (1. - .4 * uIs); float lb = (fract(vY.y / 34.) - .5) * 34.; isk = step(1.5, t) * uAk * exp(-lb * lb / 60.) * (.55 + .45 * smoothstep(g + 2., g * .3, a));`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse = diffuseColor.rgb * (uGok + farIsik(vec3(vP.x, vH, vP.y))); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .66, .34) * isk * 1.5;');
  };
  mal.customProgramCacheKey = () => 'uzakyol3'; const grup = new THREE.Group(), m = new THREE.Mesh(g, mal); m.renderOrder = 2; m.matrixAutoUpdate = false; m.frustumCulled = false; grup.add(m);
  const v = new THREE.Vector3(); for (const l of kare.values()) { const k = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'aY']) k.setAttribute(n, g.attributes[n]); k.setIndex(l); const b = new THREE.Box3(); for (const i of l) b.expandByPoint(v.fromArray(p, i * 3)); k.boundingBox = b; k.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); const q = new THREE.Mesh(k, mal); q.renderOrder = 2; q.matrixAutoUpdate = false; grup.add(q); }
  const guncelle = (c: THREE.Vector3) => { for (let i = 1; i < grup.children.length; i++) { const q = grup.children[i] as THREE.Mesh; q.visible = q.geometry.boundingBox!.distanceToPoint(c) < 190; } };
  return { grup, guncelle };
}
