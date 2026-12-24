'use client';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useS } from './store';
import { AC, gurT, ISIK } from './malzeme';
// Görüntü boru hattı: sahne 10 bit + 4x MSAA hedefe çizilir → temas gölgesi (yarım çözünürlük) → ekran yansıması → ışık taşması ve güneş huzmesi → ton eşleme, renk, keskinlik. Sahne sıkıştırılmış değerle yazılır (malzeme.ts SIK/AC).
// olcek: sahnenin tuvale oranı (tuval hiç küçülmez, yalnız sahne küçük çizilir), net: kamera duruyor mu (o zaman ağır işler tam açılır).
export const efekt = { olcek: 1, net: false, ciz: null as (() => void) | null, isit: null as (() => void) | null, rt: null as THREE.WebGLRenderTarget | null };
const VS = 'varying vec2 u; void main() { u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const DER = 'uniform sampler2D tD; uniform vec4 uC; float goz(vec2 p) { float d = texture2D(tD, p).r; return uC.x * uC.y / (uC.y - d * (uC.y - uC.x)); }';
// Bir çözünürlük için gereken bütün hedefler. Hareket ve duruş için iki takım elde tutulur: her dokunuşta bellek silinip yeniden açılmaz (takılma nedeniydi).
// Sahne hedefi 10 bit (RGB10_A2): yarım kayan noktaya göre 4x MSAA belleği ve bant genişliği yarıya iner.
type Hedef = THREE.WebGLRenderTarget;
class Takim {
  rt: Hedef; ao: Hedef[]; bl: Hedef[] = []; bu: Hedef[] = []; ya: Hedef[]; gu: Hedef[]; w = 0; h = 0; son = 0;
  constructor(hf: THREE.TextureDataType) {
    const o = { type: hf, depthBuffer: false, generateMipmaps: false } as const, T = (n: number, e = {}) => Array.from({ length: n }, () => new THREE.WebGLRenderTarget(4, 4, { ...o, ...e }));
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: 'UNSIGNED_INT_2_10_10_10_REV' as unknown as THREE.TextureDataType, internalFormat: 'RGB10_A2', samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
    this.ao = T(2, { format: THREE.RGFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.bl = T(5); this.bu = T(4); this.ya = T(2); this.gu = T(2);
  }
  boy(w: number, h: number) { this.w = w; this.h = h; this.rt.setSize(w, h); [...this.ao, ...this.ya].forEach(r => r.setSize(Math.ceil(w / 2), Math.ceil(h / 2))); let x = w / 2, y = h / 2; this.bl.forEach((r, i) => { x = Math.max(2, Math.ceil(x / 2)); y = Math.max(2, Math.ceil(y / 2)); r.setSize(x, y); this.bu[i]?.setSize(x, y); this.gu[i]?.setSize(x, y); }); }
  sil() { [this.rt, ...this.ao, ...this.bl, ...this.bu, ...this.ya, ...this.gu].forEach(r => r.dispose()); this.rt.depthTexture?.dispose(); }
}
const _g = new THREE.Vector3();
class Boru {
  tk: Takim[]; n = 0; aoG = 0; kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); sah = new THREE.Scene(); q: THREE.Mesh; b = new THREE.Vector2(); D;
  mAo; mBul; mAsagi; mYukari; mSon; mSade; mYan; mYb; mGun;
  constructor(private gl: THREE.WebGLRenderer) {
    const hf = gl.extensions.has('EXT_color_buffer_float') || gl.extensions.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType; this.tk = [new Takim(hf), new Takim(hf)]; efekt.rt = this.tk[0].rt;
    const M = (fs: string, un: Record<string, THREE.IUniform>, defines: Record<string, unknown> = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: un, defines, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending }), D = this.D = { tD: { value: null as THREE.Texture | null }, uC: { value: new THREE.Vector4() } };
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
    // Ekran yansıması: cilalı zemin ve ıslak yer, görüntüde zaten var olan duvarı, eşyayı, pencereyi yansıtır. Zemin düz olduğundan yüzey yönü sabittir (uUst).
    this.mYan = M(`varying vec2 u; ${DER} ${AC} uniform sampler2D tR; uniform vec3 uUst; vec2 ek(vec3 Q) { return Q.xy / (-Q.z * uC.zw) * .5 + .5; }
      void main() { gl_FragColor = vec4(0.); float m = texture2D(tR, u).a; if (m > .85) return; float e = goz(u); if (e > 70.) return; vec3 P = vec3((u * 2. - 1.) * uC.zw * e, -e), V = normalize(P), R = reflect(V, uUst); float nv = clamp(-dot(V, uUst), 0., 1.), F = m < .5 ? .12 + .8 * pow(1. - nv, 2.6) : .05 + .62 * pow(1. - nv, 2.7);
        float t = .05 * (1. + .25 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))), o = 0., k = 0., z = 0.; vec2 q = u; bool acik = false;
        for (int i = 0; i < 26; i++) { vec3 Q = P + R * t; if (-Q.z < uC.x) break; vec2 y = ek(Q); if (y.x < 0. || y.x > 1. || y.y < 0. || y.y > 1.) { acik = false; break; } q = y; z = goz(q); float d = -Q.z - z; acik = z > 90.;
          if (d > 0. && d < (t - o) * 1.4 + .06) { float a = o, b = t; for (int j = 0; j < 4; j++) { float c = (a + b) * .5; vec3 S = P + R * c; if (-S.z > goz(ek(S))) b = c; else a = c; } q = ek(P + R * b); k = 1.; t = b; break; } o = t; t *= 1.25; }
        if (k < .5 && acik) k = .85; vec2 s = smoothstep(vec2(0.), vec2(.09), min(q, 1. - q)); k *= s.x * s.y * F * smoothstep(70., 45., e); gl_FragColor = vec4(min(ac(texture2D(tR, q).rgb), vec3(6.)) * k, k); }`, { ...D, tR: { value: null }, uUst: { value: new THREE.Vector3() } });
    this.mYb = M(`varying vec2 u; uniform sampler2D tA; uniform vec2 uY; void main() { vec4 t = texture2D(tA, u) * .28; t += (texture2D(tA, u + uY) + texture2D(tA, u - uY)) * .22 + (texture2D(tA, u + uY * 2.2) + texture2D(tA, u - uY * 2.2)) * .14; gl_FragColor = t; }`, { tA: { value: null }, uY: { value: new THREE.Vector2() } });
    // Işık huzmesi: güneş görüntüdeyken önünü kesen dalın, balkonun, pencerenin arasından süzülür
    this.mGun = M(`varying vec2 u; ${DER} ${AC} uniform sampler2D tR; uniform vec3 uS; uniform float uE; void main() { vec2 y = uS.xy - u; float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), uz = length(y * vec2(uS.z, 1.)); vec3 s = vec3(0.); for (int i = 0; i < 20; i++) { float a = (float(i) + g) / 20.; vec2 p = u + y * a; if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1.) continue; float d = length((uS.xy - p) * vec2(uS.z, 1.)); s += min(ac(texture2D(tR, p).rgb), vec3(3.)) * step(14000., goz(p)) * exp(-d * 8.) * (.35 + .65 * a); } gl_FragColor = vec4(s / 20. * exp(-uz * 1.7) * uE * vec3(.095, .08, .06), 1.); }`, { ...D, tR: { value: null }, uS: { value: new THREE.Vector3() }, uE: { value: 0 } });
    const son = (tam: boolean) => M(`varying vec2 u; ${DER} uniform sampler2D tR, tA, tB, tG, tY, tS; uniform vec2 uP, uAp; uniform float uPoz, uAo, uKes, uAn, uBuy, uYan, uGun;
      vec3 aces(vec3 c) { c *= uPoz / .6; c = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777) * c; vec3 a = c * (c + .0245786) - .000090537, b = c * (.983729 * c + .4329510) + .238081; return clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * (a / b), 0., 1.); }
      ${AC}
      // Catmull-Rom büyütme: hareket halinde küçük çizilen sahne, bulanıklaşmadan ve basamaksız tuvale yayılır
      vec3 buyut(vec2 p) { vec2 q = p / uP - .5, t = floor(q) + .5, f = p / uP - t, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w = w1 + w2, a = (t - 1.) * uP, b = (t + w2 / w) * uP, d = (t + 2.) * uP;
        vec4 r = vec4(texture2D(tR, vec2(b.x, a.y)).rgb, 1.) * w.x * w0.y + vec4(texture2D(tR, vec2(a.x, b.y)).rgb, 1.) * w0.x * w.y + vec4(texture2D(tR, b).rgb, 1.) * w.x * w.y + vec4(texture2D(tR, vec2(d.x, b.y)).rgb, 1.) * w3.x * w.y + vec4(texture2D(tR, vec2(b.x, d.y)).rgb, 1.) * w.x * w3.y; return clamp(r.rgb / r.a, 0., 1.); }
      void main() { vec4 c4 = texture2D(tR, u); vec3 c = c4.rgb;
        #ifdef TAM
          vec3 n = texture2D(tR, u + vec2(0., uP.y)).rgb, s = texture2D(tR, u - vec2(0., uP.y)).rgb, e = texture2D(tR, u + vec2(uP.x, 0.)).rgb, w = texture2D(tR, u - vec2(uP.x, 0.)).rgb; vec3 mn = min(c, min(min(n, s), min(e, w))), mx = max(c, max(max(n, s), max(e, w)));
          if (uBuy > .5) c = buyut(u);
          // iğne deliği: komşu pikseller aynı renkken aradan sızan tek koyu nokta kapanır (duvar birleşimleri)
          else { vec3 k4 = min(min(n, s), min(e, w)), g4 = max(max(n, s), max(e, w)); if (dot(g4 - k4, vec3(1.)) < .16) c = max(c, k4); mn = min(mn, c); }
          // kalan basamaklar: kenar boyunca kısa ortalama; düz yüzeyde ve dokuda keskinleştirme
          vec3 lw = vec3(.3, .55, .15); float ln = dot(n, lw), ls = dot(s, lw), le = dot(e, lw), lb = dot(w, lw), lc = dot(c, lw), fark = max(max(ln, ls), max(max(le, lb), lc)) - min(min(ln, ls), min(min(le, lb), lc)), kn = smoothstep(.07, .2, fark);
          vec3 kes = clamp(c + (c - (n + s + e + w) * .25) * uKes, mn, mx);
          if (kn > 0.) { vec2 y = vec2(ln - ls, lb - le); float L = length(y); kn *= smoothstep(.04, .12, L); y = y / max(L, 1e-4) * uP; vec3 a = texture2D(tR, u + y * .6).rgb + texture2D(tR, u - y * .6).rgb, b = texture2D(tR, u + y * 1.7).rgb + texture2D(tR, u - y * 1.7).rgb; kes = mix(kes, clamp(c * .3 + a * .25 + b * .1, mn, mx), kn * .75); }
          c = kes;
          c = ac(c); if (uAo > 0.) { float z = goz(u); vec2 q = u / uAp - .5, f = fract(q); vec2 b = (floor(q) + .5) * uAp; float t = 0., k = 0.; for (int i = 0; i < 4; i++) { vec2 o = vec2(i & 1, i >> 1), g = texture2D(tA, b + o * uAp).rg; float y = (o.x > .5 ? f.x : 1. - f.x) * (o.y > .5 ? f.y : 1. - f.y) + .02; y *= 1. / (.004 + abs(g.g - z) / z); t += g.r * y; k += y; }
            float ao = mix(1., t / k, uAo), l = dot(c * uPoz, vec3(.3, .55, .15)); ao = mix(ao, 1., smoothstep(.35, 1.9, l) * .45); c *= mix(vec3(ao), pow(vec3(ao), vec3(.82, .93, 1.05)), .7); }
          if (uYan > 0. && c4.a < .9) { vec4 y = texture2D(tY, u) * uYan; c = c * (1. - y.a) + y.rgb; }
          c += texture2D(tB, u).rgb * .055; if (uGun > 0.) c += texture2D(tS, u).rgb;
        #else
          c = ac(c);
        #endif
        c = aces(c);
        // renk: hafif S eğrisi, canlılık, sıcak ışık / serin gölge, köşe karartması, bantlaşmayı kıran ince gren
        float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, 1.09 + .10 * (1. - l)); c = mix(c, c * c * (3. - 2. * c), .16); c *= mix(vec3(.985, .998, 1.025), vec3(1.018, 1.002, .982), smoothstep(.12, .75, l));
        vec2 v = (u - .5) * vec2(1., .9); c *= 1. - .34 * dot(v, v); c = max(c, 0.);
        c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); c += (texture2D(tG, gl_FragCoord.xy / 97. + uAn).r + fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - 1.) * .0055; gl_FragColor = vec4(c, 1.); }`, { ...D, tR: { value: null }, tA: { value: null }, tB: { value: null }, tY: { value: null }, tS: { value: null }, uYan: { value: 0 }, uGun: { value: 0 }, tG: { value: gurT() }, uP: { value: new THREE.Vector2() }, uAp: { value: new THREE.Vector2() }, uPoz: { value: 1 }, uAo: { value: 0 }, uKes: { value: .3 }, uAn: { value: 0 }, uBuy: { value: 0 } }, tam ? { TAM: 1 } : {});
    this.mSon = son(true); this.mSade = son(false);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.q = new THREE.Mesh(g, this.mSon); this.q.frustumCulled = false; this.sah.add(this.q);
  }
  gec(m: THREE.ShaderMaterial, h: THREE.WebGLRenderTarget | null) { this.q.material = m; this.gl.setRenderTarget(h); this.gl.render(this.sah, this.kam); }
  /** Bu boyuttaki takım; yoksa en eski kullanılan yeniden boyutlanır. */
  takim(w: number, h: number) { let t = this.tk.find(q => q.w === w && q.h === h); if (!t) { t = this.tk[0].son <= this.tk[1].son ? this.tk[0] : this.tk[1]; t.boy(w, h); } t.son = ++this.n; return t; }
  ciz(scene: THREE.Scene, cam: THREE.PerspectiveCamera, dt: number) {
    const gl = this.gl, o = useS.getState(), kal = o.kalite, { b, D } = this; gl.getDrawingBufferSize(b); const w = Math.max(2, Math.round(b.x * efekt.olcek)), h = Math.max(2, Math.round(b.y * efekt.olcek)), tam = kal !== 'dusuk', { rt, ao: A2, bl, bu, ya, gu } = this.takim(w, h);
    const hed = kal === 'yuksek' || (tam && efekt.net) ? 1 : 0; this.aoG += (hed - this.aoG) * Math.min(1, dt * 9); if (Math.abs(hed - this.aoG) < .01) this.aoG = hed; const ao = this.aoG > 0, yan = tam && (ISIK.islak.value > .5 || (o.mod === 'yuru' && !!o.oda)), ty = Math.tan(cam.fov * Math.PI / 360) / cam.zoom;
    // güneşin ekrandaki yeri; görüntüden uzaklaştıkça huzme söner
    let gun = 0; if (tam && ISIK.huzme.value > 0) { _g.copy(ISIK.gyon.value).normalize().transformDirection(cam.matrixWorldInverse); if (_g.z < -.05) { const x = _g.x / (-_g.z * ty * cam.aspect), y = _g.y / (-_g.z * ty); gun = ISIK.huzme.value * (1 - THREE.MathUtils.smoothstep(Math.max(Math.abs(x), Math.abs(y)), .95, 1.7)); _g.set(x * .5 + .5, y * .5 + .5, cam.aspect); } }
    rt.resolveDepthBuffer = ao || yan || gun > 0; gl.setRenderTarget(rt); gl.render(scene, cam); const oto = gl.autoClear, gy = gl.shadowMap.needsUpdate; gl.autoClear = false;
    const son = tam ? this.mSon : this.mSade, U = son.uniforms; D.tD.value = rt.depthTexture; D.uC.value.set(cam.near, cam.far, ty * cam.aspect, ty); const aw = A2[0].width, ah = A2[0].height;
    if (ao) { const A = this.mAo.uniforms; A.uP.value.set(1 / aw, 1 / ah); A.uH.value = ah / (2 * ty); this.gec(this.mAo, A2[0]); const B = this.mBul.uniforms; B.tA.value = A2[0].texture; B.uY.value.set(1 / aw, 0); this.gec(this.mBul, A2[1]); B.tA.value = A2[1].texture; B.uY.value.set(0, 1 / ah); this.gec(this.mBul, A2[0]); U.tA.value = A2[0].texture; U.uAp.value.set(1 / aw, 1 / ah); }
    if (yan) { const Y = this.mYan.uniforms, B = this.mYb.uniforms; Y.tR.value = rt.texture; Y.uUst.value.set(0, 1, 0).transformDirection(cam.matrixWorldInverse); this.gec(this.mYan, ya[0]); B.tA.value = ya[0].texture; B.uY.value.set(1.3 / aw, 0); this.gec(this.mYb, ya[1]); B.tA.value = ya[1].texture; B.uY.value.set(0, 1.6 / ah); this.gec(this.mYb, ya[0]); U.tY.value = ya[0].texture; }
    if (tam) { const A = this.mAsagi.uniforms, Y = this.mYukari.uniforms; for (let i = 0; i < 5; i++) { const k = i ? bl[i - 1] : rt; A.tA.value = k.texture; A.uP.value.set((i ? 1 : 1.6) / k.width, (i ? 1 : 1.6) / k.height); A.uE.value = i ? 0 : 1.75 / gl.toneMappingExposure; this.gec(this.mAsagi, bl[i]); } let s = bl[4]; for (let i = 3; i >= 0; i--) { Y.tA.value = s.texture; Y.tB.value = bl[i].texture; Y.uP.value.set(.5 / s.width, .5 / s.height); this.gec(this.mYukari, bu[i]); s = bu[i]; } U.tB.value = s.texture;
      if (gun > 0) { const G = this.mGun.uniforms; G.tR.value = rt.texture; G.uS.value.copy(_g); G.uE.value = gun; this.gec(this.mGun, gu[0]); A.tA.value = gu[0].texture; A.uP.value.set(1 / gu[0].width, 1 / gu[0].height); A.uE.value = 0; this.gec(this.mAsagi, gu[1]); U.tS.value = gu[1].texture; } U.uGun.value = gun; U.uYan.value = yan ? 1 : 0; }
    U.tR.value = rt.texture; U.uP.value.set(1 / w, 1 / h); U.uPoz.value = gl.toneMappingExposure; U.uAo.value = this.aoG; U.uBuy.value = efekt.olcek < .97 ? 1 : 0; U.uKes.value = efekt.olcek < .97 ? .62 : .45; U.uAn.value = (U.uAn.value + .381) % 1; this.gec(son, null); gl.autoClear = oto; if (gy) gl.shadowMap.needsUpdate = true;
  }
  /** Bütün geçişler ekran açılmadan bir kez çalıştırılır: ilk kez içeri girince ya da güneşe bakınca derleme beklenmez. */
  isit() { const t = this.tk[0]; for (const m of [this.mAo, this.mBul, this.mYan, this.mYb, this.mAsagi, this.mYukari, this.mGun]) for (const k of ['tD', 'tR', 'tA', 'tB'] as const) { const u = (m.uniforms as Record<string, THREE.IUniform>)[k]; if (u) u.value = null; }
    for (const [m, h] of [[this.mAo, t.ao[0]], [this.mBul, t.ao[1]], [this.mYan, t.ya[0]], [this.mYb, t.ya[1]], [this.mAsagi, t.bl[0]], [this.mYukari, t.bu[0]], [this.mGun, t.gu[0]]] as const) this.gec(m, h); this.gl.setRenderTarget(null); }
  sil() { this.tk.forEach(t => t.sil()); [this.mAo, this.mBul, this.mAsagi, this.mYukari, this.mSon, this.mSade, this.mYan, this.mYb, this.mGun].forEach(m => m.dispose()); this.q.geometry.dispose(); }
}
export default function Efekt() {
  const { gl, scene, camera } = useThree(), b = useMemo(() => new Boru(gl), [gl]);
  useEffect(() => { efekt.ciz = () => b.ciz(scene, camera as THREE.PerspectiveCamera, 0); efekt.isit = () => b.isit(); return () => { efekt.ciz = efekt.isit = null; }; }, [b, scene, camera]);
  useFrame((s, dt) => b.ciz(s.scene, s.camera as THREE.PerspectiveCamera, dt), 1); // öncelik 1: R3F kendi çizimini bırakır
  return null;
}
