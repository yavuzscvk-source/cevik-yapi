'use client';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useS } from './store';
import { AC, gurT } from './malzeme';
// Görüntü boru hattı: sahne HDR + 4x MSAA hedefe çizilir → temas gölgesi (yarım çözünürlük) → ışık taşması → ton eşleme, renk, keskinlik. Sahne sıkıştırılmış değerle yazılır (malzeme.ts SIK/AC).
// olcek: sahnenin tuvale oranı (tuval hiç küçülmez, yalnız sahne küçük çizilir), net: kamera duruyor mu (o zaman ağır işler tam açılır).
export const efekt = { olcek: 1, net: false, ciz: null as (() => void) | null, rt: null as THREE.WebGLRenderTarget | null };
const VS = 'varying vec2 u; void main() { u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const DER = 'uniform sampler2D tD; uniform vec4 uC; float goz(vec2 p) { float d = texture2D(tD, p).r; return uC.x * uC.y / (uC.y - d * (uC.y - uC.x)); }';
class Boru {
  rt: THREE.WebGLRenderTarget; ao: THREE.WebGLRenderTarget[]; bl: THREE.WebGLRenderTarget[] = []; bu: THREE.WebGLRenderTarget[] = []; w = 0; h = 0; aoG = 0; kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); sah = new THREE.Scene(); q: THREE.Mesh; b = new THREE.Vector2();
  mAo; mBul; mAsagi; mYukari; mSon; mSade;
  constructor(private gl: THREE.WebGLRenderer) {
    const hf = gl.extensions.has('EXT_color_buffer_float') || gl.extensions.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType, o = { type: hf, depthBuffer: false, generateMipmaps: false } as const;
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: hf, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }); efekt.rt = this.rt;
    this.ao = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { ...o, format: THREE.RGFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })); for (let i = 0; i < 5; i++) { this.bl.push(new THREE.WebGLRenderTarget(4, 4, o)); if (i < 4) this.bu.push(new THREE.WebGLRenderTarget(4, 4, o)); }
    const M = (fs: string, un: Record<string, THREE.IUniform>, defines: Record<string, unknown> = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: un, defines, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending }), D = { tD: { value: this.rt.depthTexture as THREE.Texture | null }, uC: { value: new THREE.Vector4() } };
    // Temas gölgesi: derinlikten yüzey kurulur, sarmal örneklerle yakın engeller toplanır (McGuire SAO)
    this.mAo = M(`varying vec2 u; ${DER} uniform vec2 uP; uniform float uH; const float PI2 = 6.2831853;
      vec3 yer(vec2 p) { float e = goz(p); return vec3((p * 2. - 1.) * uC.zw * e, -e); }
      void main() { vec3 P = yer(u); float e = -P.z; if (e > 160.) { gl_FragColor = vec4(1., e, 0., 1.); return; }
        vec3 a = yer(u + vec2(uP.x, 0.)) - P, b = P - yer(u - vec2(uP.x, 0.)), c = yer(u + vec2(0., uP.y)) - P, d = P - yer(u - vec2(0., uP.y)); vec3 N = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(d.z) ? c : d));
        float R = mix(.42, 1.35, smoothstep(5., 45., e)), pr = min(R * uH / e, 110.), f = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), s = 0.; if (pr < 1.5) { gl_FragColor = vec4(1., e, 0., 1.); return; }
        for (int i = 0; i < ORN; i++) { float al = (float(i) + .5) / float(ORN), an = al * PI2 * TUR + f; vec3 v = yer(u + vec2(cos(an), sin(an)) * al * pr * uP) - P; float vv = dot(v, v), vn = dot(v, N) - .008 - .0011 * e, g = max(R * R - vv, 0.); s += g * g * g * max(vn / (.004 + vv), 0.); }
        float ao = .34 + .66 * exp(-1.35 * s * GUC / (R * R * R * R * R * float(ORN))); gl_FragColor = vec4(mix(ao, 1., smoothstep(110., 160., e)), e, 0., 1.); }`, { ...D, uP: { value: new THREE.Vector2() }, uH: { value: 1 } }, { ORN: 14, TUR: '5.', GUC: '3.4' });
    this.mBul = M(`varying vec2 u; uniform sampler2D tA; uniform vec2 uY; void main() { vec2 c = texture2D(tA, u).rg; float t = c.r * .24, w = .24; for (int i = 1; i < 5; i++) for (int s = -1; s < 2; s += 2) { vec2 q = texture2D(tA, u + uY * float(i * s)).rg; float k = (.24 - float(i) * .042) * max(0., 1. - abs(q.g - c.g) * 14. / c.g); t += q.r * k; w += k; } gl_FragColor = vec4(t / w, c.g, 0., 1.); }`, { tA: { value: null }, uY: { value: new THREE.Vector2() } });
    // Işık taşması: çift süzgeç
    this.mAsagi = M(`varying vec2 u; uniform sampler2D tA; uniform vec2 uP; uniform float uE; ${AC} vec3 a(vec2 p) { vec3 c = texture2D(tA, u + p * uP).rgb; if (uE > 0.) { c = min(ac(c), vec3(14.)); float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uE * .72, uE * 1.5, l); } return c; } void main() { gl_FragColor = vec4(a(vec2(0.)) * .5 + (a(vec2(-1., -1.)) + a(vec2(1., -1.)) + a(vec2(-1., 1.)) + a(vec2(1., 1.))) * .125, 1.); }`, { tA: { value: null }, uP: { value: new THREE.Vector2() }, uE: { value: 0 } });
    this.mYukari = M(`varying vec2 u; uniform sampler2D tA, tB; uniform vec2 uP; vec3 a(float x, float y) { return texture2D(tA, u + vec2(x, y) * uP).rgb; } void main() { gl_FragColor = vec4((a(-2., 0.) + a(2., 0.) + a(0., 2.) + a(0., -2.) + 2. * (a(-1., 1.) + a(1., 1.) + a(1., -1.) + a(-1., -1.))) / 12. * .85 + texture2D(tB, u).rgb, 1.); }`, { tA: { value: null }, tB: { value: null }, uP: { value: new THREE.Vector2() } });
    const son = (tam: boolean) => M(`varying vec2 u; ${DER} uniform sampler2D tR, tA, tB, tG; uniform vec2 uP, uAp; uniform float uPoz, uAo, uKes, uAn, uBuy;
      vec3 aces(vec3 c) { c *= uPoz / .6; c = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777) * c; vec3 a = c * (c + .0245786) - .000090537, b = c * (.983729 * c + .4329510) + .238081; return clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * (a / b), 0., 1.); }
      ${AC}
      // Catmull-Rom büyütme: hareket halinde küçük çizilen sahne, bulanıklaşmadan ve basamaksız tuvale yayılır
      vec3 buyut(vec2 p) { vec2 q = p / uP - .5, t = floor(q) + .5, f = p / uP - t, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w = w1 + w2, a = (t - 1.) * uP, b = (t + w2 / w) * uP, d = (t + 2.) * uP;
        vec4 r = vec4(texture2D(tR, vec2(b.x, a.y)).rgb, 1.) * w.x * w0.y + vec4(texture2D(tR, vec2(a.x, b.y)).rgb, 1.) * w0.x * w.y + vec4(texture2D(tR, b).rgb, 1.) * w.x * w.y + vec4(texture2D(tR, vec2(d.x, b.y)).rgb, 1.) * w3.x * w.y + vec4(texture2D(tR, vec2(b.x, d.y)).rgb, 1.) * w.x * w3.y; return clamp(r.rgb / r.a, 0., 1.); }
      void main() { vec3 c = texture2D(tR, u).rgb;
        #ifdef TAM
          vec3 n = texture2D(tR, u + vec2(0., uP.y)).rgb, s = texture2D(tR, u - vec2(0., uP.y)).rgb, e = texture2D(tR, u + vec2(uP.x, 0.)).rgb, w = texture2D(tR, u - vec2(uP.x, 0.)).rgb; vec3 mn = min(c, min(min(n, s), min(e, w))), mx = max(c, max(max(n, s), max(e, w)));
          if (uBuy > .5) c = buyut(u);
          // kalan basamaklar: kenar boyunca kısa ortalama; düz yüzeyde ve dokuda keskinleştirme
          vec3 lw = vec3(.3, .55, .15); float ln = sqrt(dot(n, lw)), ls = sqrt(dot(s, lw)), le = sqrt(dot(e, lw)), lb = sqrt(dot(w, lw)), lc = sqrt(dot(c, lw)), fark = max(max(ln, ls), max(max(le, lb), lc)) - min(min(ln, ls), min(min(le, lb), lc)), kn = smoothstep(.07, .2, fark);
          vec3 kes = clamp(c + (c - (n + s + e + w) * .25) * uKes, mn, mx);
          if (kn > 0.) { vec2 y = vec2(ln - ls, lb - le); float L = length(y); kn *= smoothstep(.04, .12, L); y = y / max(L, 1e-4) * uP; vec3 a = texture2D(tR, u + y * .6).rgb + texture2D(tR, u - y * .6).rgb, b = texture2D(tR, u + y * 1.7).rgb + texture2D(tR, u - y * 1.7).rgb; kes = mix(kes, clamp(c * .2 + a * .25 + b * .15, mn, mx), kn * .85); }
          c = kes;
          c = ac(c); if (uAo > 0.) { float z = goz(u); vec2 q = u / uAp - .5, f = fract(q); vec2 b = (floor(q) + .5) * uAp; float t = 0., k = 0.; for (int i = 0; i < 4; i++) { vec2 o = vec2(i & 1, i >> 1), g = texture2D(tA, b + o * uAp).rg; float y = (o.x > .5 ? f.x : 1. - f.x) * (o.y > .5 ? f.y : 1. - f.y) + .02; y *= 1. / (.004 + abs(g.g - z) / z); t += g.r * y; k += y; }
            float ao = mix(1., t / k, uAo), l = dot(c * uPoz, vec3(.3, .55, .15)); ao = mix(ao, 1., smoothstep(.35, 1.9, l) * .45); c *= mix(vec3(ao), pow(vec3(ao), vec3(.82, .93, 1.05)), .7); }
          c += texture2D(tB, u).rgb * .055;
        #else
          c = ac(c);
        #endif
        c = aces(c);
        // renk: hafif S eğrisi, canlılık, sıcak ışık / serin gölge, köşe karartması, bantlaşmayı kıran ince gren
        float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, 1.09 + .10 * (1. - l)); c = mix(c, c * c * (3. - 2. * c), .16); c *= mix(vec3(.985, .998, 1.025), vec3(1.018, 1.002, .982), smoothstep(.12, .75, l));
        vec2 v = (u - .5) * vec2(1., .9); c *= 1. - .34 * dot(v, v); c = max(c, 0.);
        c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); c += (texture2D(tG, gl_FragCoord.xy / 97. + uAn).r + fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - 1.) * .0055; gl_FragColor = vec4(c, 1.); }`, { ...D, tR: { value: this.rt.texture }, tA: { value: this.ao[0].texture }, tB: { value: null }, tG: { value: gurT() }, uP: { value: new THREE.Vector2() }, uAp: { value: new THREE.Vector2() }, uPoz: { value: 1 }, uAo: { value: 0 }, uKes: { value: .3 }, uAn: { value: 0 }, uBuy: { value: 0 } }, tam ? { TAM: 1 } : {});
    this.mSon = son(true); this.mSade = son(false);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.q = new THREE.Mesh(g, this.mSon); this.q.frustumCulled = false; this.sah.add(this.q);
  }
  gec(m: THREE.ShaderMaterial, h: THREE.WebGLRenderTarget | null) { this.q.material = m; this.gl.setRenderTarget(h); this.gl.render(this.sah, this.kam); }
  ciz(scene: THREE.Scene, cam: THREE.PerspectiveCamera, dt: number) {
    const gl = this.gl, kal = useS.getState().kalite, { b } = this; gl.getDrawingBufferSize(b); const w = Math.max(2, Math.round(b.x * efekt.olcek)), h = Math.max(2, Math.round(b.y * efekt.olcek)), tam = kal !== 'dusuk';
    const hed = kal === 'yuksek' || (tam && efekt.net) ? 1 : 0; this.aoG += (hed - this.aoG) * Math.min(1, dt * 9); if (Math.abs(hed - this.aoG) < .01) this.aoG = hed; const ao = this.aoG > 0;
    if (w !== this.w || h !== this.h) { this.w = w; this.h = h; this.rt.setSize(w, h); this.ao.forEach(r => r.setSize(Math.ceil(w / 2), Math.ceil(h / 2))); let x = w / 2, y = h / 2; this.bl.forEach((r, i) => { x = Math.max(2, Math.ceil(x / 2)); y = Math.max(2, Math.ceil(y / 2)); r.setSize(x, y); this.bu[i]?.setSize(x, y); }); }
    this.rt.resolveDepthBuffer = ao; gl.setRenderTarget(this.rt); gl.render(scene, cam); const oto = gl.autoClear, gy = gl.shadowMap.needsUpdate; gl.autoClear = false;
    const son = tam ? this.mSon : this.mSade, U = son.uniforms, ty = Math.tan(cam.fov * Math.PI / 360) / cam.zoom;
    if (ao) { const A = this.mAo.uniforms, aw = this.ao[0].width, ah = this.ao[0].height; A.uC.value.set(cam.near, cam.far, ty * cam.aspect, ty); U.uC.value.copy(A.uC.value); A.uP.value.set(1 / aw, 1 / ah); A.uH.value = ah / (2 * ty); this.gec(this.mAo, this.ao[0]); const B = this.mBul.uniforms; B.tA.value = this.ao[0].texture; B.uY.value.set(1 / aw, 0); this.gec(this.mBul, this.ao[1]); B.tA.value = this.ao[1].texture; B.uY.value.set(0, 1 / ah); this.gec(this.mBul, this.ao[0]); U.uAp.value.set(1 / aw, 1 / ah); }
    if (tam) { const D = this.mAsagi.uniforms, Y = this.mYukari.uniforms; for (let i = 0; i < 5; i++) { const k = i ? this.bl[i - 1] : this.rt; D.tA.value = k.texture; D.uP.value.set((i ? 1 : 1.6) / k.width, (i ? 1 : 1.6) / k.height); D.uE.value = i ? 0 : 1.75 / gl.toneMappingExposure; this.gec(this.mAsagi, this.bl[i]); } let s = this.bl[4]; for (let i = 3; i >= 0; i--) { Y.tA.value = s.texture; Y.tB.value = this.bl[i].texture; Y.uP.value.set(.5 / s.width, .5 / s.height); this.gec(this.mYukari, this.bu[i]); s = this.bu[i]; } U.tB.value = s.texture; }
    U.uP.value.set(1 / w, 1 / h); U.uPoz.value = gl.toneMappingExposure; U.uAo.value = this.aoG; U.uBuy.value = efekt.olcek < .97 ? 1 : 0; U.uKes.value = efekt.olcek < .97 ? .3 : .35; U.uAn.value = (U.uAn.value + .381) % 1; this.gec(son, null); gl.autoClear = oto; if (gy) gl.shadowMap.needsUpdate = true;
  }
  sil() { [this.rt, ...this.ao, ...this.bl, ...this.bu].forEach(r => r.dispose()); [this.mAo, this.mBul, this.mAsagi, this.mYukari, this.mSon, this.mSade].forEach(m => m.dispose()); this.rt.depthTexture?.dispose(); this.q.geometry.dispose(); }
}
export default function Efekt() {
  const { gl, scene, camera } = useThree(), b = useMemo(() => new Boru(gl), [gl]);
  useEffect(() => { efekt.ciz = () => b.ciz(scene, camera as THREE.PerspectiveCamera, 0); return () => { efekt.ciz = null; }; }, [b, scene, camera]);
  useFrame((s, dt) => b.ciz(s.scene, s.camera as THREE.PerspectiveCamera, dt), 1); // öncelik 1: R3F kendi çizimini bırakır
  return null;
}
