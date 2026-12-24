import * as THREE from 'three';
import { FAR, ISIK, gurT } from './malzeme';
// Uzaktaki binalar (Silifke merkezi ve çevre mahalleler): yerleri haritadan, kat sayıları temsilî. Hepsi tek çizim; pencere, balkon ve çatı gölgelendiricide.
const RENK = ['#d9d3c7', '#cfc4b2', '#e3e0d8', '#c9b79c', '#d2c1a8', '#bfc3c4', '#dcc9ae', '#c8a58a', '#e6e1d4', '#b9b3a8'];
export function sehir(b: ArrayBuffer) {
  const v = new Int16Array(b), n = v.length / 7, g = new THREE.BoxGeometry(1, 1, 1), i = [...g.index!.array]; i.splice(18, 6); g.setIndex(i); g.translate(0, .5, 0); // taban yüzü çizilmez
  const mal = new THREE.MeshLambertMaterial(), m = new THREE.InstancedMesh(g, mal, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), c = new THREE.Color(), t = new Float32Array(n * 2);
  for (let k = 0; k < n; k++) { const [x, y, z, w, d, a, kp] = v.subarray(k * 7, k * 7 + 7), kat = kp % 10, pay = Math.floor(kp / 10) / 10, h = kat * 3 + .9 + pay, // pay: eğimde aşağıda kalan etek
      r = ((x * 73 + z * 151) % 997 + 997) % 997 / 997; q.setFromAxisAngle(Y, a / 10000); M.compose(new THREE.Vector3(x / 9, y / 40 - 1, z / 9), q, new THREE.Vector3(w / 50, h + 1, d / 50)); m.setMatrixAt(k, M); m.setColorAt(k, c.set(RENK[Math.floor(r * 10)]).multiplyScalar(.82 + (r * 37 % 1) * .3)); t[k * 2] = r; t[k * 2 + 1] = pay; }
  g.setAttribute('aT', new THREE.InstancedBufferAttribute(t, 2));
  mal.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uGok: ISIK.gok, uFr: ISIK.far, uFy: ISIK.farY, uAk: ISIK.ak, uIs: ISIK.islak, uGr: { value: gurT() } });
    s.vertexShader = 'attribute vec2 aT; varying vec4 vQ; varying float vPay; varying vec3 vNo; varying vec2 vEn; varying vec3 vDk;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ol = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vNo = normal; vDk = (instanceMatrix * vec4(position, 1.)).xyz; vQ = vec4(position * ol, aT.x); vPay = aT.y; vEn = vec2(abs(normal.x) > .5 ? ol.z : ol.x, ol.y);`);
    s.fragmentShader = FAR + ' varying vec3 vDk; uniform vec3 uGok; uniform float uAk, uIs; uniform sampler2D uGr; varying vec4 vQ; varying float vPay; varying vec3 vNo; varying vec2 vEn; float cam, yan;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        cam = 0.; yan = 0.; float le = texture2D(uGr, vQ.xz / 23. + vQ.w).r;
        if (vNo.y > .5) { bool ki = fract(vQ.w * 7.3) < .22; diffuseColor.rgb = ki ? vec3(.36, .13, .075) * (.8 + .4 * le) * (.86 + .28 * step(.5, fract(vQ.x / .9))) : vec3(.40, .385, .36) * (.7 + .5 * le);
          if (!ki) { vec2 e = vec2(vQ.x, vQ.z); float gu = step(abs(e.x - vQ.w * 3.), 1.7) * step(abs(e.y - 1.5), 1.1), md = step(abs(e.x + 2.2), 1.5) * step(abs(e.y + 1.4), 1.5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.035, .05, .085), gu * .9); diffuseColor.rgb *= 1. + .5 * md; } }
        else { float u = (abs(vNo.x) > .5 ? vQ.z : vQ.x) + vEn.x * .5, sa = max(1., floor(vEn.x / 3.1)), hu = u / vEn.x * sa, yq = vQ.y - vPay, y = (yq - 1.2) / 3.; vec2 h = vec2(floor(hu), floor(y)), f = vec2(fract(hu), fract(y)), fw = vec2(fwidth(hu), fwidth(y)); float ne = clamp(1.35 - max(fw.x, fw.y) * 1.9, 0., 1.);
          float r1 = fract(sin(dot(h + vQ.w * 91., vec2(12.9898, 78.233))) * 43758.5453), bal = step(.62, fract(sin(h.x * 7.1 + vQ.w * 53.) * 917.3)); vec2 ya = bal > .5 ? vec2(.40, .39) : vec2(.24, .25), oo = abs(f - vec2(.5, bal > .5 ? .47 : .55)); vec2 ke = smoothstep(ya + fw, ya - fw, oo); cam = ke.x * ke.y * ne * step(0., y) + .17 * (1. - ne);
          yan = step(.55, r1) * cam * uAk; float dos = smoothstep(.06 + fw.y, .02, abs(f.y - .02)) * ne; diffuseColor.rgb *= (.8 + .3 * le) * (1. - .14 * dos) * (.72 + .28 * smoothstep(0., 3.5, vQ.y)); if (yq < 1.1) diffuseColor.rgb *= vec3(.62, .58, .53);
          float yk2 = clamp(1.6 - max(fw.x, fw.y) * 34., 0., 1.), sv = 0.; // yakından: çerçeve, perde, korkuluk, sıva, taş kaplama
          if (yk2 > 0.) { float sm = texture2D(uGr, vec2(u, vQ.y) * 2.1).r * .5 + texture2D(uGr, vec2(u, vQ.y) * .37 + vQ.w).r * .5; diffuseColor.rgb *= mix(1., .80 + .40 * sm, yk2); diffuseColor.rgb *= 1. - .22 * yk2 * smoothstep(.35, .9, texture2D(uGr, vec2(u * .9, vQ.y * .07) + vQ.w).r) * smoothstep(.1, .9, f.y);
            if (yq < 1.1) { vec2 ts = vec2(u / .62 + step(1., mod(vQ.y / .27, 2.)) * .5, vQ.y / .27); vec2 tf = abs(fract(ts) - .5); diffuseColor.rgb *= mix(1., (.75 + .5 * fract(sin(dot(floor(ts), vec2(12.9, 78.2))) * 437.5)) * (1. - .45 * smoothstep(.44, .48, max(tf.x + .02, tf.y))), yk2); } } diffuseColor.rgb = mix(diffuseColor.rgb, bal > .5 ? vec3(.10, .095, .09) : vec3(.045, .055, .065), cam * .88);
          if (yk2 > 0. && y > 0.) { vec2 ic2 = ya - oo; float en = min(ic2.x, ic2.y * .9), ici = step(0., en), cer = step(-.03, en) - step(.012, en), ort = step(abs(f.x - .5), .011) * ici; vec3 cm = mix(vec3(.035, .045, .055), uGok * vec3(.30, .36, .42), .18 + .5 * smoothstep(.25, .95, f.y + .25 * le)); float pe = step(.35, r1) * smoothstep(.02, .0, abs(oo.x) * -1. + ya.x * (.35 + .5 * fract(r1 * 17.))); cm = mix(cm, vec3(.60, .56, .49) * (.72 + .28 * sin(f.x * 210.)), pe * .75); vec3 d2 = mix(diffuseColor.rgb, cm, ici);
            if (bal > .5) { d2 = mix(d2, cm * .8, ici); d2 *= 1. - .45 * smoothstep(.72, .88, f.y) * ici; float kr = step(f.y, .42) * step(.08, f.y) * step(oo.x, ya.x + .03), cb = step(.55, fract(f.x * 30.)), ub = step(.395, f.y); d2 = mix(d2, vec3(.09, .095, .10), kr * max(cb * .85, ub)); float ds = step(f.y, .085) * step(oo.x, ya.x + .05); d2 = mix(d2, vec3(.66, .64, .60), ds); ort *= step(.42, f.y); cer *= step(.42, f.y); }
            d2 = mix(d2, vec3(.70, .70, .68), max(cer, ort)); d2 *= 1. - .3 * step(ya.y + .03, .55 - f.y) * step(.55 - f.y, ya.y + .07) * step(oo.x, ya.x + .03) * (1. - bal); diffuseColor.rgb = mix(diffuseColor.rgb, d2, yk2); }
        }
        diffuseColor.rgb *= 1. - .25 * uIs;`)
      .replace('#include <aomap_fragment>', `float yk = inverseTransformDirection(normal, viewMatrix).y; reflectedLight.indirectDiffuse = diffuseColor.rgb * uGok * (.62 + .38 * yk) + uGok * cam * .05 + diffuseColor.rgb * farIsik(vDk); totalEmissiveRadiance += vec3(1., .62, .28) * yan * .5;`);
  };
  mal.customProgramCacheKey = () => 'sehir2'; m.frustumCulled = false; m.renderOrder = 1; m.matrixAutoUpdate = false; m.userData.tam = n; return m;
}
