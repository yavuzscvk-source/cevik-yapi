'use client';
import { useMemo } from 'react';
import * as THREE from 'three';
import { ISIK, PUS, PUSF, doku, SIK, GOKAC } from './malzeme';
import { ortak as plan, IKI } from './veri';

/** Deniz: rüzgâr spektrumundan üretilmiş dalga dokusu üç ölçekte; gökyüzü yansıması, güneş/ay yakamozu, sığlık rengi, kıyı köpüğü ve ufuk pusu tek gölgelendiricide. */
export default function Deniz() {
  const m = useMemo(() => {
    const k = doku('kiyi', false, 'png'); k.wrapS = k.wrapT = THREE.ClampToEdgeWrapping;
    return new THREE.ShaderMaterial({ uniforms: { uK: { value: k }, uN: { value: doku('su_n', false) }, uS: ISIK.gokT, uA: ISIK.gokA, uArk: ISIK.ark, uGk: ISIK.gokK, uT: ISIK.t, uGok: ISIK.gok, uL: ISIK.gyon, uLR: ISIK.gren, uB: ISIK.bulut, uIs: ISIK.islak, uW: ISIK.ruzgar, uSi: ISIK.sis, uPa: { value: PUS.a } },
      vertexShader: '#include <common>\nvarying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `#include <common>
        varying vec3 vW; uniform sampler2D uK, uN, uS; uniform float uA, uArk, uT, uB, uW, uIs; uniform vec3 uGok, uL, uLR; uniform vec4 uSi, uPa; ${GOKAC} ${PUSF}
        vec3 gok(vec3 d, float b) { vec3 d0 = d; float c = cos(uA), s = sin(uA); d = vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z); vec2 u = vec2(atan(d.z, d.x) * RECIPROCAL_PI2 + .5, (asin(clamp(d.y, -1., 1.)) * RECIPROCAL_PI + .03125) / .53125); return gokIsi(gokAc(textureLod(uS, u, b).rgb), d0, uL) * uArk; }
        vec3 dalga(vec2 p) { return texture2D(uN, p).xyz * 2. - 1.; }
        void main() {
          vec3 V = cameraPosition - vW; float d = length(V); V /= d; vec2 p = vW.xz;
          vec3 n1 = dalga(p / 91. + uT * vec2(-.011, -.0036)), n2 = dalga(mat2(.79, .61, -.61, .79) * p / 34. + uT * vec2(.016, -.021)), n3 = dalga(mat2(.94, -.34, .34, .94) * p / 370. - uT * vec2(.0042, .0019)), n4 = dalga(p / 1730. + uT * .0007);
          vec2 ku = p / 7260. + .5; float ic = step(0., ku.x) * step(ku.x, 1.) * step(0., ku.y) * step(ku.y, 1.), ky = texture2D(uK, vec2(ku.x, 1. - ku.y)).r * ic;
          float ruz = uW * (.72 + .75 * smoothstep(-.12, .16, n4.z)), sg = mix(1., .35, ky);
          vec2 eg = (n1.xy * .40 + n2.xy * .34 + n3.xy * .30) * ruz * sg * .62;
          vec3 N = normalize(vec3(eg.x, 1., eg.y)); float s2 = mix(.0018, .026 * ruz, smoothstep(60., 2600., d)), sig = sqrt(s2);
          float nv = max(dot(N, V), .015), F = .02 + .98 * pow(1. - nv, 5. * exp(-2.69 * sig)) / (1. + 22.7 * pow(sig, 1.5));
          vec3 R = reflect(-V, N); R.y = abs(R.y) + sig * .85; vec3 yan = gok(normalize(R), 1.5 + 3. * smoothstep(100., 3000., d));
          // suyun kendi rengi: derin lacivert, sığda turkuaz
          float bl = dalga(p / 2600. + uT * vec2(.0016, .0009)).z, golge = 1. - uB * .55 * smoothstep(-.04, .12, bl);
          vec3 su = mix(vec3(.0035, .030, .062), vec3(.010, .125, .165), smoothstep(.02, .34, ky)); su = mix(su, vec3(.085, .34, .33), smoothstep(.34, .72, ky)); su += vec3(.004, .05, .048) * max(0., n1.z + n2.z * .6) * (1. - smoothstep(200., 1500., d));
          su = mix(su, vec3(dot(su, vec3(.3, .5, .2))) * vec3(.62, .86, .84), uIs * .75) * (1. - .45 * uIs);
          vec3 isik = uGok + uLR * max(uL.y, 0.) * .32 * golge; vec3 c = mix(su * isik, yan * mix(1., golge, .35), F);
          // yakamoz
          vec3 H = normalize(V + uL); vec2 z = H.xz / H.y - eg * smoothstep(5200., 300., d); float ss = s2 + .0035, D = exp(-.5 * dot(z, z) / ss) / (6.2832 * ss), FH = .02 + .98 * pow(1. - max(dot(V, H), 0.), 5.);
          float lod = floor(log2(max(d, 180.) / 180.)), gk = 90. * exp2(lod); float pr = dalga(p.yx / gk + uT * vec2(.007, .012) * exp2(-lod * .6)).z; pr = mix(1., pow(smoothstep(-.12, .26, pr), 3.) * 4.6, .72);
          c += uLR * min(D * FH / (4. * pow(H.y, 4.) * max(nv, .06)), 9.) * golge * pr * .32;
          // köpük: kıyıya yürüyen çizgiler ve rüzgârda serpme
          float kp = n2.z * .5 + n1.z * .5, cz = sin(ky * 46. - uT * .55 + n3.z * 6.); float kopuk = smoothstep(.45, .62, ky) * smoothstep(.72, .98, cz + kp * .7) * .75 + smoothstep(.70, .80, ky + kp * .10) * .8;
          kopuk += smoothstep(.27 - .06 * (uW - 1.), .36, n1.z + n2.z * .45) * smoothstep(.8, 1.6, ruz) * .5 * smoothstep(1800., 300., d);
          c = mix(c, isik * .42, clamp(kopuk, 0., .9));
          vec3 uf = gok(normalize(vec3(-V.x, .012, -V.z)), 3.); c = mix(c, uf, 1. - exp(-d * d / 2.6e8 - d / 42000. - d * uIs / 4200.)); c = mix(c, uSi.rgb, 1. - exp(-d * d * uSi.w * uSi.w) * (1. - pusla(cameraPosition, vW - cameraPosition, d, uPa)));
          ${IKI ? 'c = mix(c, gok(normalize(vec3(-V.x, .006, -V.z)), 1.) * .92, .8 * smoothstep(3000., 15000., d));' : ''}
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          ${SIK}
        }` });
  }, []);
  return <mesh material={m} position={[0, plan.deniz, 0]} rotation-x={-Math.PI / 2} renderOrder={4}><circleGeometry args={[42000, 96]} /></mesh>;
}
