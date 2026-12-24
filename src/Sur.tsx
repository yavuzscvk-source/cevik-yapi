'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { giris, useS } from './store';
import { IKI, MODEL, ortak as plan } from './veri';
import { ISIK, SIK } from './malzeme';
import { Dunya, TURLER, dunyaKur, oturt, sur, yeniAraba, type Ag } from './surus';
import { cal, sesAc, sesGuncelle, sesKapat } from './ses';
import { RENKLER, kayit, oyun, soyle, veriAl, yaz, yolda } from './oyun';
import { TEST } from './proje';
import { kokpit, GOZ } from './kokpit';
import { kenarlar } from './kenar';
// Sürüş: araba, kamera, altınlar ve yarış kapıları. Dünya (surus.ts) ilk girişte ekrandaki ağlardan bir kez kurulur.
let dunya: Dunya | null = null, kuruluyor: Promise<void> | null = null;
const AGLAR = /^(arazi|toprak|cim|asfalt|bordur|kaldirim|beton_yol|avlu|kilit|su|komsu|komsu_beyaz|bahce|celik_koyu|kolon|kale|kale_ic|kale_yer)$/;
function kur(sahne: THREE.Scene) {
  return (kuruluyor ??= (async () => {
    const al = (f: string, var_ = true) => (var_ ? fetch(MODEL + f).then(r => (r.ok ? r.arrayBuffer() : null)).catch(() => null) : Promise.resolve(null)), [yol, nehir, sehir, maki, kenar] = await Promise.all([al('yol.bin', IKI), al('nehir.bin', IKI), al('sehir.bin', IKI), al('maki.bin'), al('kenar.bin')]); await new Promise(r => setTimeout(r, 30));
    const ag: Ag[] = [], v = new THREE.Vector3(); sahne.traverse(o => { const m = o as THREE.Mesh, ad = String(m.userData?.ad ?? '').replace(/@\d+$/, ''); if (!m.isMesh || !/^(cevre|zemin)$/.test(m.userData.kt ?? '') || !AGLAR.test(ad)) return; m.updateWorldMatrix(true, false); const a = m.geometry.attributes.position, p = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld).toArray(p, i * 3); ag.push({ ad, p, ix: m.geometry.index!.array }); });
    dunya = dunyaKur({ ag, yol, nehir, sehir, maki, kenar, agaclar: plan.agaclar as unknown as (string | number)[][], park: plan.parkEden as unknown as number[][], deniz: plan.deniz });
  })().catch(e => { kuruluyor = null; throw e; }));
}
const isik = (renk: string, fs: string) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: ISIK.t, uR: { value: new THREE.Color(renk) } }, vertexShader: 'varying vec2 u; void main() { u = uv; vec4 q = vec4(position, 1.);\n#ifdef USE_INSTANCING\nq = instanceMatrix * q;\n#endif\ngl_Position = projectionMatrix * modelViewMatrix * q; }', fragmentShader: `varying vec2 u; uniform float uT; uniform vec3 uR; void main() { vec3 r = uR; float a = 1.; ${fs} gl_FragColor = vec4(r, a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n${SIK} }`, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
/** Sürerken yol kenarına ot ve taş: hücreler kare başına azar azar yoklanır (bir kez), 46 m çevresi çizilir */
const serpinti = () => { const A = 1.7, R = 46, K = Math.ceil(R / A), H = new Map<number, number[] | null>(), sira: [number, number][] = []; for (let i = -K; i <= K; i++) for (let j = -K; j <= K; j++) if (i * i + j * j < K * K) sira.push([i, j]); sira.sort((a, b) => a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2); let ci = 1e9, cj = 0, n = 0, yeni = false; const rs = (i: number, j: number, k: number) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
  return (w: Dunya, x: number, z: number) => { const a = Math.floor(x / A), b = Math.floor(z / A); if (Math.abs(a - ci) + Math.abs(b - cj) > 5) { ci = a; cj = b; n = 0; yeni = true; if (H.size > 60000) H.clear(); }
    for (let say = 0; n < sira.length && say < 130; n++) { const i = ci + sira[n][0], j = cj + sira[n][1], h = (i + 4096) * 8192 + j + 4096; if (H.has(h)) continue; say++; const px = (i + rs(i, j, 1)) * A, pz = (j + rs(i, j, 2)) * A, q = w.zemin(px, pz), y = q.y; let v: number[] | null = null; if (q.t === 0 && y > w.deniz + 2.4) { let yk = 9; for (const u of [.5, 1.5, 3, 5]) { for (const [c, s] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = w.zemin(px + c * u, pz + s * u).t; if (t === 1 || t === 2) { yk = u; break; } } if (yk < 9) break; } const o = yk < 1 ? .5 : yk < 2 ? .85 : yk < 4 ? .55 : yk < 6 ? .3 : .06; if (rs(i, j, 3) < o) { const tas = rs(i, j, 4) < .2; v = [tas ? 13 : 12, px, y - .03, pz, rs(i, j, 5) * 6.28, tas ? .5 + rs(i, j, 6) * 1.1 : .7 + rs(i, j, 6) * .9, rs(i, j, 7)]; } } H.set(h, v); yeni ||= !!v; }
    if (!yeni || (n < sira.length && n % 3)) return; if (n >= sira.length) yeni = false; const o: number[] = [], t: number[] = []; for (const [i, j] of sira) { const v = H.get((ci + i + 4096) * 8192 + cj + j + 4096); if (v) (v[0] === 12 ? o : t).push(v[1], v[2], v[3], v[4], v[5], v[6]); } kenarlar.v!.ek(12, o); kenarlar.v!.ek(13, t); }; };
const COK = 90, GORUS = 230, TOZ = 48, _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), _e = new THREE.Vector3();
export function Sur() {
  const { camera, scene, size } = useThree(), mod = useS(s => s.mod), grup = useRef<THREE.Group>(null!), tus = useRef<Record<string, boolean>>({});
  const s = useRef({ yaw: 0, boy: 6.4, hy: 0, hp: 0, bek: 0, altT: 0, yolT: 0, iyi: null as null | [number, number, number, number], yak: [] as number[], ay: new Map<number, number>(), sars: 0, tozI: 0, toz: Array.from({ length: TOZ }, () => ({ x: 0, y: -999, z: 0, t: 9, b: 1, k: 0 })), kb: 0, ilk: true });
  const n = useMemo(() => {
    const ag = new THREE.CylinderGeometry(.52, .52, .12, 20); ag.rotateX(Math.PI / 2); const altin = new THREE.InstancedMesh(ag, new THREE.ShaderMaterial({ uniforms: { uGok: ISIK.gok, uAk: ISIK.ak }, vertexShader: 'varying vec3 vN, vG; void main() { vec4 w = instanceMatrix * vec4(position, 1.); vN = mat3(instanceMatrix) * normal; vG = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: `varying vec3 vN, vG; uniform vec3 uGok; uniform float uAk; void main() { vec3 n = normalize(vN), v = normalize(vG); float p = pow(max(dot(reflect(-normalize(vec3(.5, .8, .3)), n), v), 0.), 18.), k = pow(1. - abs(dot(n, v)), 2.); vec3 r = vec3(1., .55, .06) * (.35 + .45 * max(dot(n, normalize(vec3(.4, .8, .4))), 0.) + .4 * k) * (max(uGok, vec3(.45)) + .3 * uAk) + vec3(1., .85, .5) * p * 1.6; gl_FragColor = vec4(r, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n${SIK} }` }), COK);
    const kg = new THREE.CylinderGeometry(5.5, 5.5, 9, 36, 1, true); kg.translate(0, 4.5, 0); const kapi = new THREE.Mesh(kg, isik('#ff5a1f', 'a = pow(1. - u.y, 1.7) * (.5 + .22 * step(.5, fract(u.y * 7. - uT * .9))) + .25 * smoothstep(.985, 1., 1. - u.y); r *= 1.1;')), sonraki = new THREE.Mesh(kg, isik('#3aa0ff', 'a = pow(1. - u.y, 2.) * .22;'));
    const os = new THREE.Shape([[0, .62], [.5, -.35], [0, -.12], [-.5, -.35]].map(p => new THREE.Vector2(p[0], p[1]))), og = new THREE.ShapeGeometry(os); og.rotateX(-Math.PI / 2); og.rotateY(-Math.PI / 2); const ok = new THREE.Mesh(og, isik('#ff5a1f', 'a = .95;')); // ucu +x yönünde
    const tg = new THREE.PlaneGeometry(1, 1), toz = new THREE.InstancedMesh(tg, isik('#b8a88c', 'float d = length(u - .5) * 2.; a = smoothstep(1., .15, d) * .2;'), TOZ); toz.setColorAt(0, new THREE.Color());
    for (const m of [altin, kapi, sonraki, ok, toz]) { m.frustumCulled = false; m.visible = false; m.renderOrder = 6; } altin.renderOrder = 0; return { altin, kapi, sonraki, ok, toz };
  }, []), ic = useMemo(() => kokpit(), []), otlar = useMemo(() => serpinti(), []), renk = useMemo(() => new THREE.Color(), []);
  useEffect(() => { const f = (v: boolean) => (e: KeyboardEvent) => { if (useS.getState().mod !== 'sur') return; tus.current[e.code] = v; if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); if (v && !e.repeat) { if (e.code === 'KeyC') { kayit.kam = (kayit.kam + 1) % 4; yaz(); } if (e.code === 'KeyR') oyun.istek = { don: true }; } }, d = f(true), u = f(false), b = () => { tus.current = {}; }; addEventListener('keydown', d); addEventListener('keyup', u); addEventListener('blur', b); return () => { removeEventListener('keydown', d); removeEventListener('keyup', u); removeEventListener('blur', b); }; }, []);
  useEffect(() => {
    if (mod !== 'sur') return; let iptal = false; const c = camera as THREE.PerspectiveCamera, q = s.current; tus.current = {}; giris.bx = giris.by = 0; oyun.gaz = oyun.dir = 0; oyun.el = oyun.korna = false; oyun.yaris = null; q.ilk = true; q.hy = q.hp = 0; sesAc();
    void Promise.all([kur(scene), veriAl()]).then(([, v]) => { if (iptal) return; if (!oyun.q) { const b = yolda(v, v.bas[0], v.bas[1]); koy(b.x, b.z, b.a); } oyun.hazir = true; setTimeout(() => { if (!iptal) ic.yukle(); }, 1500); c.near = .35; c.updateProjectionMatrix(); }).catch(() => { if (!iptal) { soyle('Harita yüklenemedi, yeniden deneyin.'); useS.getState().cik(); } });
    return () => { iptal = true; c.near = .12; c.updateProjectionMatrix(); oyun.hazir = false; giris.oto = false; oyun.gaz = 0; sesKapat(); yaz(); grup.current?.children.forEach(k => { k.visible = false; }); ISIK.far.value.w = ISIK.kes.value = 0; kenarlar.v?.ek(12, []); kenarlar.v?.ek(13, []); };
  }, [mod, camera, scene, ic]);
  const koy = (x: number, z: number, a: number) => { const q = yeniAraba(x, 0, z, a); oturt(q, dunya!, 0, TURLER[kayit.tip], true); oyun.q = q; s.current.ilk = true; s.current.iyi = [x, z, a, q.y]; };
  useEffect(() => { if (TEST()) Object.assign(window, { __oyun: oyun, __kayit: kayit, __koy: koy, __dunya: () => dunya }); }, []); // eslint-disable-line
  useFrame((_, dt0) => {
    if (useS.getState().mod !== 'sur' || !oyun.hazir || !oyun.q || !dunya) return; const g = s.current, w = dunya, v = oyun.veri!, dt = Math.min(dt0, .1), t = tus.current, tip = TURLER[kayit.tip], yr = oyun.yaris; giris.dokun = null;
    if (oyun.istek) { const i = oyun.istek; oyun.istek = null; if (i.tur !== undefined) { const T = v.tur[i.tur]; koy(T.b[0], T.b[1], T.yon); oyun.yaris = { i: i.tur, sira: 0, t: 0, say: 3.2, bitti: 0, yeni: false }; return; } oyun.yaris = null; if (i.git) { const b = yolda(v, i.git[0], i.git[1]); koy(b.x, b.z, b.a); } else if (i.don) { const b = yolda(v, oyun.q.x, oyun.q.z, oyun.q.a); koy(b.x, b.z, b.a); } }
    const q = oyun.q, jx = Math.abs(giris.jx) > .1 ? giris.jx : 0; let gaz = (t.KeyW || t.ArrowUp ? 1 : 0) - (t.KeyS || t.ArrowDown ? 1 : 0) + oyun.gaz, dir = (t.KeyD || t.ArrowRight ? 1 : 0) - (t.KeyA || t.ArrowLeft ? 1 : 0) + Math.sign(jx) * Math.abs(jx) ** 1.35; const el = oyun.el || !!t.Space; gaz = THREE.MathUtils.clamp(gaz, -1, 1); dir = THREE.MathUtils.clamp(dir, -1, 1);
    if (yr && yr.say > 0) { yr.say -= dt; gaz = 0; q.vx = q.vz = 0; } else if (yr && !yr.bitti) yr.t += dt;
    const n0 = Math.max(1, Math.ceil(dt / .011)); let carp = 0; for (let i = 0; i < n0; i++) { sur(q, w, dt / n0, gaz, dir, el, tip, ISIK.islak.value, oyun.diger, [.7, 1, 1.4][kayit.has] ?? 1); carp = Math.max(carp, q.carp); }
    oyun.fren = gaz < 0 || el; oyun.dir = q.dir; const hiz = Math.hypot(q.vx, q.vz); if (carp > 2) { cal('carp', carp / 12); g.sars = Math.min(.5, carp * .035); }
    // iyi yer: son yol üstü nokta; suya düşünce ya da ters bir yere sıkışınca buraya döner
    g.yolT += dt; if (g.yolT > .8 && q.t === 1 && !q.hava && Math.abs(q.yat) < .3) { g.yolT = 0; g.iyi = [q.x, q.z, q.a, q.y]; }
    if (q.islak > 1.3 || q.y < w.deniz - 8 || !isFinite(q.x)) { const o = g.iyi ?? [v.bas[0], v.bas[1], 0]; soyle(IKI ? 'Araba suya düştü' : 'Araba denize düştü'); const b = yolda(v, o[0], o[1], o[2]); koy(b.x, b.z, b.a); return; }
    if (q.t === 9 && IKI) { const o = oyun.q; o.x += dt * 2.2; } // akıntı sürükler
    // kamera
    const birim = 2 * Math.tan((camera as THREE.PerspectiveCamera).fov * Math.PI / 360) / size.height, fv = hiz > 3 ? Math.atan2(-q.vz * Math.sign(q.vf || 1), q.vx * Math.sign(q.vf || 1)) : q.a, ara = THREE.MathUtils.euclideanModulo(fv - g.yaw + Math.PI, 2 * Math.PI) - Math.PI;
    if (g.ilk) { g.yaw = q.a; g.hy = g.hp = 0; g.kb = 0; } else g.yaw += ara * (1 - Math.exp(-dt * (2.4 + Math.min(4, hiz * .16))));
    if (giris.bx || giris.by) { g.hy += giris.bx * birim * 1.3; g.hp = THREE.MathUtils.clamp(g.hp - giris.by * birim * .8, -.25, .8); giris.bx = giris.by = 0; g.bek = 1.1; } else if (!giris.surukle && (g.bek -= dt) < 0 && hiz > 1.5) { const f = Math.exp(-dt * 2.4); g.hy *= f; g.hp *= f; }
    const c = camera as THREE.PerspectiveCamera, dik = size.height > size.width; g.sars *= Math.exp(-dt * 7); const sr = g.sars * Math.sin(performance.now() * .07);
    const ici = kayit.kam === 2, yakinK = ici ? .16 : .35; if (c.near !== yakinK) { c.near = yakinK; c.updateProjectionMatrix(); } ic.grup.visible = ici;
    if (ici) { ic.grup.position.set(q.x, q.y + .012, q.z); ic.grup.quaternion.setFromAxisAngle(Y, q.a).multiply(_q.setFromAxisAngle(_e.set(0, 0, 1), q.e + q.ed)).multiply(_q.setFromAxisAngle(_e.set(1, 0, 0), q.yat + q.yt)); ic.guncelle(q.dir, hiz, renk.set(RENKLER[kayit.renk] ?? RENKLER[0])); c.position.set(GOZ[0], GOZ[1] + sr * .15, GOZ[2]).applyQuaternion(ic.grup.quaternion).add(ic.grup.position); const u = q.dir * .35; _e.set(Math.cos(g.hy - u) * 10, -10 * Math.tan(g.hp + (dik ? .09 : .13)), -Math.sin(g.hy - u) * 10).applyQuaternion(ic.grup.quaternion).add(c.position); }
    else if (kayit.kam === 3) { const a = q.a + g.hy, k = Math.cos(q.a), f = Math.sin(q.a); c.position.set(q.x + k * .35, q.y + 1.28 + .35 * Math.sin(q.e), q.z - f * .35); _e.set(c.position.x + Math.cos(a) * 10, c.position.y + 10 * Math.tan(q.e * .9 - g.hp - .05) + sr, c.position.z - Math.sin(a) * 10); }
    else {
      const uz = (kayit.kam ? 9.6 : dik ? 8.2 : 6.5) + Math.min(1.8, hiz * .035), yk = (kayit.kam ? 3.7 : dik ? 3.1 : 2.35) + g.hp * 6, a = g.yaw + g.hy, dx = -Math.cos(a), dz = Math.sin(a); let L = uz;
      for (let u = 1.6; u < uz; u += .7) { const x = q.x + dx * u, z = q.z + dz * u; if (w.it(x, z, q.y + .7, .3, [0, 0, 0])) { L = Math.max(1.8, u - .5); break; } } g.boy += (L - g.boy) * (1 - Math.exp(-dt * (L < g.boy ? 14 : 2.5))); if (g.ilk) g.boy = L;
      const x = q.x + dx * g.boy, z = q.z + dz * g.boy, yer = w.zemin(x, z, q.y + 4).y, hy = Math.max(q.y + yk + Math.max(0, 6.3 - g.boy) * .22 - Math.sin(q.e) * g.boy * .55, yer + .7); g.kb = g.ilk ? hy : g.kb + (hy - g.kb) * (1 - Math.exp(-dt * 9)); c.position.set(x, Math.max(g.kb, yer + .5), z); _e.set(q.x - dx * 2.2, q.y + (dik ? .35 : 1) + sr, q.z - dz * 2.2);
    }
    c.rotation.order = 'YXZ'; c.up.set(0, 1, 0); c.lookAt(_e); if (ici) c.rotation.z = -(q.yat + q.yt) * .6; const fov = (ici ? (dik ? 74 : 58) : dik ? 66 : 55) + Math.min(14, hiz * .26); if (Math.abs(c.fov - fov) > .05) { c.fov += (fov - c.fov) * (1 - Math.exp(-dt * 4)); c.updateProjectionMatrix(); } g.ilk = false;
    giris.x = q.x; giris.z = q.z; giris.yaw = c.rotation.y; giris.oto = hiz > .15 || !!gaz || !!yr;
    ISIK.kes.value = kayit.kam > 1 ? 2.5 : Math.max(2.5, g.boy - .6);
    // farlar: gece ve kapalı havada yolu aydınlatır
    const fa = ISIK.far.value; fa.set(q.x + Math.cos(q.a) * 1.9, q.y + .72, q.z - Math.sin(q.a) * 1.9, ISIK.ak.value > .15 ? ISIK.ak.value * 1.35 : 0); ISIK.farY.value.set(Math.cos(q.a) * Math.cos(q.e), Math.sin(q.e) - .014, -Math.sin(q.a) * Math.cos(q.e));
    sesGuncelle(q.vf, q.kay, q.t === 0 || q.t === 9);
    if (kenarlar.v) otlar(w, q.x, q.z);
    // altınlar
    g.altT -= dt; if (g.altT < 0) { g.altT = .3; g.yak = []; for (let i = 0; i < v.altin.length / 2 && g.yak.length < COK; i++) if (!kayit.altin.has(i) && Math.abs(v.altin[i * 2] - q.x) < GORUS && Math.abs(v.altin[i * 2 + 1] - q.z) < GORUS) { g.yak.push(i); if (!g.ay.has(i)) g.ay.set(i, w.zemin(v.altin[i * 2], v.altin[i * 2 + 1]).y); } }
    _q.setFromAxisAngle(Y, ISIK.t.value * 2.6); let k = 0; for (const i of g.yak) { if (kayit.altin.has(i)) continue; const x = v.altin[i * 2], z = v.altin[i * 2 + 1], y = g.ay.get(i)!; if (Math.hypot(x - q.x, z - q.z) < 2.1 && Math.abs(y - q.y) < 3) { kayit.altin.add(i); cal('altin'); if (kayit.altin.size === v.altin.length / 2) soyle('Bütün altınları topladın!'); else if (kayit.altin.size % 50 === 0) { soyle(kayit.altin.size + ' altın!'); yaz(); } continue; } n.altin.setMatrixAt(k++, _m.compose(_p.set(x, y + .95, z), _q, _s.set(1, 1, 1))); } n.altin.count = k; n.altin.visible = k > 0; n.altin.instanceMatrix.needsUpdate = true;
    // yarış kapıları ve yön oku
    const T = yr ? v.tur[yr.i] : null; n.kapi.visible = n.ok.visible = !!T && !yr!.bitti; n.sonraki.visible = false;
    if (T && yr && !yr.bitti) { const h = T.p[yr.sira]; if (n.kapi.userData.k !== yr.i * 100 + yr.sira) { n.kapi.userData.k = yr.i * 100 + yr.sira; n.kapi.position.set(h[0], w.zemin(h[0], h[1]).y - .3, h[1]); const h2 = T.p[yr.sira + 1]; if (h2) n.sonraki.position.set(h2[0], w.zemin(h2[0], h2[1]).y - .3, h2[1]); } n.sonraki.visible = yr.sira + 1 < T.p.length;
      n.ok.position.set(q.x, q.y + 2.5 + .08 * Math.sin(ISIK.t.value * 4), q.z); n.ok.rotation.y = Math.atan2(-(h[1] - q.z), h[0] - q.x);
      if (Math.hypot(h[0] - q.x, h[1] - q.z) < 7.5) { yr.sira++; cal('kapi'); if (yr.sira >= T.p.length) { yr.bitti = performance.now(); const r = kayit.rekor[T.ad]; yr.yeni = !r || yr.t < r; if (yr.yeni) kayit.rekor[T.ad] = Math.round(yr.t * 100) / 100; yaz(); } } }
    // toz ve lastik dumanı
    const dum = q.kay > 2.6 && hiz > 5, tz = q.t === 0 && hiz > 4; g.tozI += dt * (dum || tz ? 34 : 0); while (g.tozI > 1) { g.tozI--; const o = g.toz.reduce((a, b) => (b.t > a.t ? b : a)), yan = Math.random() < .5 ? .75 : -.75, ca = Math.cos(q.a), sa = Math.sin(q.a); o.x = q.x - ca * 1.4 + sa * yan; o.y = q.y + .25; o.z = q.z + sa * 1.4 + ca * yan; o.t = 0; o.b = .7 + Math.random() * .6; o.k = Math.random() * 6; }
    let nt = 0; for (const o of g.toz) { if (o.t > 1) continue; o.t += dt / .95; o.y += dt * .7; const b = o.b * (1 + o.t * 2.6) * Math.min(1, (1 - o.t) * 3); if (b > .02) n.toz.setMatrixAt(nt++, _m.compose(_p.set(o.x, o.y, o.z), c.quaternion, _s.set(b, b, b))); } n.toz.count = nt; n.toz.visible = nt > 0; n.toz.instanceMatrix.needsUpdate = true;
  });
  return <group ref={grup}><primitive object={ic.grup} /><primitive object={n.altin} /><primitive object={n.kapi} /><primitive object={n.sonraki} /><primitive object={n.ok} /><primitive object={n.toz} /></group>;
}
