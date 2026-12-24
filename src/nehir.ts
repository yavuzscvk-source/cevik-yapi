import * as THREE from 'three';
import { ISIK, PUS, PUSF, doku, gurT, SIK, GOKAC } from './malzeme';
// Göksu (nehir.bin): kesit başına 11 nokta, sıra akış yönünde. Su iki evreli akış dokusuyla denize doğru hızla akar: ortası hızlı, kıyısı yavaş; köpük damarları, çağlayan yerleri, kayalar ve arkalarındaki köpük izi, çakıllı kıyı. Yer ve en haritadan, akış hızı ve kayalar temsilî.
const N = 11, EN = [-1.2, -1, -.85, -.6, -.3, 0, .3, .6, .85, 1, 1.2], HIZ = 5.2;
export function nehir(b: ArrayBuffer) {
  const v = new Int16Array(b), n = v.length / 3, m = n / N, p = new Float32Array(n * 3), a = new Float32Array(n * 3), d = new Float32Array(n * 2), ix: number[] = [], P = (i: number, j: number) => [p[(i * N + j) * 3], p[(i * N + j) * 3 + 1], p[(i * N + j) * 3 + 2]];
  for (let i = 0; i < n; i++) p.set([v[i * 3] / 9, v[i * 3 + 1] / 40, v[i * 3 + 2] / 9], i * 3); let boy = 0;
  for (let i = 0; i < m; i++) {
    const o = P(Math.max(0, i - 1), 5), s = P(Math.min(m - 1, i + 1), 5), L = Math.hypot(s[0] - o[0], s[2] - o[2]) || 1, k = P(i, 5), e0 = P(i, 1), w = Math.hypot(e0[0] - k[0], e0[2] - k[2]); if (i) { const q = P(i - 1, 5); boy += Math.hypot(k[0] - q[0], k[2] - q[2]); }
    for (let j = 0; j < N; j++) { const q = i * N + j; a.set([boy, EN[j], w], q * 3); d.set([(s[0] - o[0]) / L, (s[2] - o[2]) / L], q * 2); if (i && j) ix.push(q - N - 1, q - 1, q, q - N - 1, q, q - N); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aN', new THREE.BufferAttribute(a, 3)); g.setAttribute('aD', new THREE.BufferAttribute(d, 2)); g.setIndex(ix);
  const ortak = { uN: { value: doku('su_n', false) }, uG: { value: gurT() }, uS: ISIK.gokT, uA: ISIK.gokA, uArk: ISIK.ark, uGk: ISIK.gokK, uT: ISIK.t, uGok: ISIK.gok, uL: ISIK.gyon, uLR: ISIK.gren, uB: ISIK.bulut, uIs: ISIK.islak, uSi: ISIK.sis, uPa: { value: PUS.a } };
  const BAS = `
    #include <common>
    uniform sampler2D uN, uG, uS; uniform float uA, uArk, uT, uB, uIs; uniform vec3 uGok, uL, uLR; uniform vec4 uSi, uPa; ${GOKAC} ${PUSF}
    vec3 gok(vec3 d, float b) { vec3 d0 = d; float c = cos(uA), s = sin(uA); d = vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z); vec2 u = vec2(atan(d.z, d.x) * RECIPROCAL_PI2 + .5, (asin(clamp(d.y, -1., 1.)) * RECIPROCAL_PI + .03125) / .53125); return gokIsi(gokAc(textureLod(uS, u, b).rgb), d0, uL) * uArk; }
    vec3 pusla2(vec3 c, vec3 w, float d) { return mix(c, uSi.rgb, 1. - exp(-d * d * uSi.w * uSi.w) * (1. - pusla(cameraPosition, w - cameraPosition, d, uPa))); }`;
  const mal = new THREE.ShaderMaterial({ uniforms: ortak, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 aN; attribute vec2 aD; varying vec3 vW, vN; varying vec2 vD; void main() { vW = position; vN = aN; vD = aD; vec4 q = viewMatrix * vec4(position, 1.); float u = length(q.xyz); gl_Position = projectionMatrix * vec4(q.xyz * (1. - min(.0016 * u, 4.) / u), 1.); }`,
    fragmentShader: `varying vec3 vW, vN; varying vec2 vD; ${BAS}
      float gr(vec2 p) { return texture2D(uG, p).r; }
      void main() {
        vec3 V = cameraPosition - vW; float d = length(V); V /= d; vec2 D = normalize(vD), Y = vec2(-D.y, D.x); float s = vN.x, t = abs(vN.y), e = vN.y * vN.z, yk = smoothstep(900., 120., d);
        float gz = uL.y > 0. ? 1. - uB * .5 : 1.; vec3 isik = uGok + uLR * max(uL.y, 0.) * .32 * gz;
        float kn = gr(vec2(s / 90., e / 60.)) * .16 + gr(vec2(s / 17., e / 15.)) * .06, kiyi = t + kn - .1; // düzensiz kıyı çizgisi
        if (t > 1.02 && gr(vec2(s / 11., e / 9.) + .3) > (1.2 - t) * 6.5) discard;
        // akış: iki evre birbirine karışır, hız farkı dokuyu koparmaz
        float cag = smoothstep(.5, .72, gr(vec2(s / 1150., .37))), hz = ${HIZ.toFixed(1)} * (.3 + .7 * (1. - t * t)) * (.85 + .5 * cag), yar = 3.2, f0 = uT / yar + gr(vec2(s, e) / 210.) * 1.5; vec2 n2 = vec2(0.); float dm = 0., ince = 0.;
        for (int i = 0; i < 2; i++) { float f = fract(f0 + float(i) * .5), a = 1. - abs(2. * f - 1.); vec2 q = vec2(s - hz * yar * (f - .5) + float(i) * 37., e);
          n2 += a * ((texture2D(uN, q / vec2(23., 11.)).xy * 2. - 1.) * .75 + (texture2D(uN, q.yx / vec2(5.3, 8.1) + .4).yx * 2. - 1.) * .6 * yk + (texture2D(uN, q / vec2(61., 37.)).xy * 2. - 1.) * .5);
          dm += a * (gr(q / vec2(150., 17.)) * .55 + gr(q / vec2(47., 6.5) + .3) * .45); ince += a * gr(q / vec2(13., 4.1)); }
        // çağlayan: yerinde duran dalga sırtları
        float du = sin(s * .62 + gr(vec2(s, e) / 48.) * 9.) * cag * (1. - t * t); n2.x += du * .55;
        float kop = smoothstep(.60 - .13 * cag, .74 - .1 * cag, dm + (ince - .5) * .22) * (.45 + .55 * cag) + smoothstep(.35, .95, du + (ince - .5) * 1.1) * .8 + smoothstep(.83, .97, kiyi + (ince - .5) * .22) * .6; kop = clamp(kop * (.55 + .7 * ince), 0., 1.);
        vec2 eg = (D * n2.x + Y * n2.y) * (.34 + .3 * cag); vec3 N = normalize(vec3(-eg.x, 1., -eg.y)); float s2 = mix(.006, .035, smoothstep(40., 1200., d)), sig = sqrt(s2), nv = max(dot(N, V), .02), F = .02 + .98 * pow(1. - nv, 5. * exp(-2.69 * sig)) / (1. + 22.7 * pow(sig, 1.5));
        vec3 R = reflect(-V, N); R.y = abs(R.y) + sig * .8; vec3 yan = gok(normalize(R), 1.8 + 2.6 * smoothstep(60., 1500., d));
        float sig2 = smoothstep(.55, 1., kiyi); vec3 su = mix(vec3(.026, .078, .066), vec3(.125, .175, .115), sig2); su += vec3(.035, .085, .066) * clamp(n2.x * .5 + .25 * cag, 0., 1.); su = mix(su, vec3(.17, .13, .075), uIs * .55); // yağmurda bulanır
        vec3 c = mix(su * isik, yan, F * .92); vec3 H = normalize(V + uL); vec2 z = H.xz / max(H.y, .05) + eg; float ss = s2 + .006; c += uLR * min(exp(-.5 * dot(z, z) / ss) / (6.2832 * ss) * .02 / max(4. * nv, .1), 6.) * gz * step(0., uL.y) * .5;
        c = mix(c, vec3(.80, .84, .82) * isik * (.62 + .38 * ince), kop * .88);
        // çakıllı kıyı: suya yakın ıslak ve koyu
        float cs = smoothstep(.985, 1.005, kiyi); if (cs > 0.) { float tas = gr(vec2(s, e) / 5.) * .6 + gr(vec2(e, s) / 1.7) * .4 * yk + .2 * (1. - yk); vec3 k = mix(vec3(.25, .22, .175), vec3(.50, .46, .38), tas) * mix(.5, 1., smoothstep(1., 1.09, kiyi)) * (1. - .35 * uIs); c = mix(c, k * isik * .8, cs); }
        gl_FragColor = vec4(pusla2(c, vW, d), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        ${SIK}
      }` });
  const su = new THREE.Mesh(g, mal); su.renderOrder = 3; su.frustumCulled = false; su.matrixAutoUpdate = false;
  // kayalar ve arkalarında açılan köpük izi
  let sd = 77; const r = () => (sd = sd * 48271 % 2147483647) / 2147483647, K: number[][] = []; for (let i = 6; i < m - 6; i++) if (r() < .34) { const kac = 1 + (r() * 3 | 0); for (let k = 0; k < kac; k++) { const y = r() < .65 ? (r() < .5 ? -1 : 1) * (.72 + r() * .24) : (r() - .5) * 1.3, j = EN.findIndex(q => q > y), A = P(i, j - 1), B = P(i, j), f = (y - EN[j - 1]) / (EN[j] - EN[j - 1]), u = (r() - .5) * 10, q = i * N; K.push([A[0] + (B[0] - A[0]) * f + d[q * 2] * u, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f + d[q * 2 + 1] * u, Math.atan2(-d[q * 2 + 1], d[q * 2]), .5 + r() ** 2 * 1.5]); } }
  const kg = new THREE.IcosahedronGeometry(1, 1), kp = kg.attributes.position; for (let i = 0; i < kp.count; i++) { const x = kp.getX(i), y = kp.getY(i), z = kp.getZ(i), q = 1 + .2 * Math.sin(x * 3.1 + y * 2.3) + .16 * Math.sin(z * 4.7 + x * 1.9) + .08 * Math.sin(y * 9 + z * 7); kp.setXYZ(i, x * q * 1.25, y * q * .72, z * q); } kg.computeVertexNormals();
  const km = new THREE.ShaderMaterial({ uniforms: ortak, vertexShader: 'varying vec3 vW, vNo; varying float vY; void main() { vec4 w = instanceMatrix * vec4(position, 1.); vW = w.xyz; vNo = normalize(mat3(instanceMatrix) * normal); vY = position.y * length(instanceMatrix[1].xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vW, vNo; varying float vY; ${BAS}
      void main() { float d = distance(cameraPosition, vW); vec3 n = normalize(vNo); float g = texture2D(uG, vW.xz / 9. + vW.y / 7.).r * .6 + texture2D(uG, vW.zy / 2.3).r * .4; vec3 k = mix(vec3(.17, .16, .14), vec3(.44, .41, .36), g); k = mix(k * .42, k, smoothstep(.05, .45, vY + (g - .5) * .25)); vec3 c = k * (uGok * (.6 + .4 * n.y) + uLR * max(dot(n, uL), 0.) * .32); c = mix(c, vec3(.8) * (uGok + uLR * max(uL.y, 0.) * .3), smoothstep(.12, .0, vY + (g - .5) * .2) * .7); gl_FragColor = vec4(pusla2(c, vW, d), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        ${SIK} }` });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3(), O = new THREE.Vector3(), kaya = new THREE.InstancedMesh(kg, km, K.length), ig = new THREE.PlaneGeometry(1, 1); ig.rotateX(-Math.PI / 2);
  const im = new THREE.ShaderMaterial({ uniforms: ortak, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: 'varying vec3 vW; varying vec2 u; varying float vB; void main() { u = uv; vB = length(instanceMatrix[0].xyz); vec4 w = instanceMatrix * vec4(position, 1.); vW = w.xyz; vec4 q = viewMatrix * w; float l = length(q.xyz); gl_Position = projectionMatrix * vec4(q.xyz * (1. - (min(.0016 * l, 4.) + .12) / l), 1.); }',
    fragmentShader: `varying vec3 vW; varying vec2 u; varying float vB; ${BAS}
      void main() { float x = u.x, y = abs(u.y - .5) * 2., ac = .30 + .55 * x, k = exp(-pow((y - ac * .8) / (.10 + .12 * x), 2.)) + .8 * smoothstep(ac, 0., y) * smoothstep(.55, .1, x); vec2 q = vec2(x * vB - uT * 4., u.y * vB * .5 + vW.x); float g = texture2D(uG, q / vec2(9., 4.)).r * .6 + texture2D(uG, q / vec2(3., 1.7)).r * .4, d = distance(cameraPosition, vW), a = k * smoothstep(.25, .7, g + .15) * smoothstep(1., .35, x) * smoothstep(0., .05, x) * smoothstep(700., 250., d); if (a < .01) discard;
        gl_FragColor = vec4(pusla2(vec3(.82, .86, .84) * (uGok + uLR * max(uL.y, 0.) * .3), vW, d), min(a, 1.) * .85);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        ${SIK} }` });
  const iz = new THREE.InstancedMesh(ig, im, K.length); K.forEach(([x, y, z, a, b], i) => { kaya.setMatrixAt(i, M.compose(O.set(x, y + b * .12, z), Q.setFromAxisAngle(U, a + (i % 7) * .4), S.setScalar(b))); const L = 9 * Math.sqrt(b) + 4, w = 3.2 * b + 1.5; iz.setMatrixAt(i, M.compose(O.set(x + Math.cos(a) * (L / 2 - b * 1.1), y + .03, z - Math.sin(a) * (L / 2 - b * 1.1)), Q.setFromAxisAngle(U, a), S.set(L, 1, w))); });
  for (const q of [kaya, iz]) { q.frustumCulled = false; q.matrixAutoUpdate = false; } kaya.renderOrder = 1; iz.renderOrder = 5;
  const grup = new THREE.Group(); grup.name = 'nehir'; grup.add(su, kaya, iz); return grup;
}
