'use client';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { CameraControls, useGLTF, useProgress } from '@react-three/drei';
import { useS } from './store';
import { ISIK, malzeme, sabitBake } from './malzeme';
import { bitkiler } from './bitki';
import { sehir } from './sehir';
import { uzakYol } from './uzakyol';
import { makiler, oku, type Maki } from './maki';
import { Hava } from './Hava';
import Deniz from './Deniz';
import { kayalar, otlar, pencereler } from './cevreDetay';
import { araclar } from './araba';
import { ASANSOR, IKI, MODEL, alani, disarida, girisi, katAdi, katKot, katPlani, plan2, px, type Kapi, type P2 } from './veri';
import { TEST } from './proje';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Yuru } from './Yuru';
import Dongu from './Dongu';
import Dag from './Dag';
import { Ucus } from './Ucus';
import { Aynalar, aynaMalzemesi } from './Ayna';
import { useLogo } from './tabela';
import { Sur } from './Sur';
import { nehir } from './nehir';
import Bahce from './Bahce';
import { kenar, kenarlar } from './kenar';
import AvluKapi from './AvluKapi';
import { EVRE } from './gelen';
import { gizleGuncelle } from './gizle';
import Efekt, { efekt } from './Efekt';

type Parca = { kt: string; ad: string; g: THREE.BufferGeometry; m: THREE.Matrix4 };
function useParca(ad: string): Parca[] {
  const { scene } = useGLTF(`${MODEL}${ad}.glb`, false, true);
  return useMemo(() => { const l: Parca[] = []; scene.updateMatrixWorld(true); scene.traverse(o => { const q = o as THREE.Mesh; if (!q.isMesh) return; const [kt, a] = (q.name || q.parent!.name).replace(/_\d+$/, '').split('|'); l.push({ kt, ad: a, g: q.geometry, m: q.matrixWorld.clone() }); }); return l; }, [scene]);
}
// geniş ve pahalı zeminler en son çizilir: önleri kapalı pikseller boyanmaz
const ZEMINLER = ['arazi', 'asfalt', 'bordur', 'toprak', 'kilit', 'cim', 'beton_yol', 'avlu', 'kaldirim'];
const GOLGESIZ = ['cam', 'cam_korkuluk', 'perde', 'isik', 'cizgi'];
function kur(l: Parca[], y = 0, golge = true) {
  const g = new THREE.Group(); g.position.y = y;
  for (const p of l) { const q = new THREE.Mesh(p.g, malzeme(p.ad)); q.matrixAutoUpdate = false; q.matrix.copy(p.m); q.userData.kt = p.kt; q.userData.ad = p.ad; q.castShadow = golge && !GOLGESIZ.includes(p.ad) && !/@[1-9]/.test(p.ad); q.receiveShadow = !p.ad.startsWith('cam_k') && p.ad !== 'cam'; if (p.ad.startsWith('cam') && p.ad.length !== 8) q.renderOrder = 2; g.add(q); }
  return g;
}
const golgeYenile = (gl: THREE.WebGLRenderer) => { gl.shadowMap.needsUpdate = true; };

// Aynı kat 5 kez çizilmez: her malzeme tek InstancedMesh, görünen katlar örnek listesidir.
type Orn = THREE.InstancedMesh & { userData: { p: Parca; k: string } };
function ornek(l: Parca[]) { const g = new THREE.Group(); for (const p of l) { const q = new THREE.InstancedMesh(p.g, malzeme(p.ad), 5); q.userData = { p, k: '' }; q.matrixAutoUpdate = false; q.castShadow = !GOLGESIZ.includes(p.ad); q.receiveShadow = p.ad !== 'cam' && p.ad !== 'cam_korkuluk'; if (p.ad === 'cam' || p.ad === 'cam_korkuluk') q.renderOrder = 2; g.add(q); } return g; }
const _k = new THREE.Matrix4();
function yerlestir(q: Orn, katlar: number[]) { const im = q as THREE.InstancedMesh, k = katlar.join(); if (q.userData.k === k && k) return; q.userData.k = k; im.count = katlar.length; im.visible = katlar.length > 0; katlar.forEach((n, i) => im.setMatrixAt(i, _k.makeTranslation(0, katKot(n), 0).multiply(q.userData.p.m))); im.instanceMatrix.needsUpdate = true; if (katlar.length) im.computeBoundingSphere(); }
// Katları farklı bina: bir malzemenin bütün katları tek ağda, kat sırasıyla durur; ardışık kat aralığı çizilir (çizim sayısı kattan bağımsız).
type Yig = THREE.Mesh & { userData: { p: Parca; aralik: number[][] } };
function yigin(l: Parca[]) {
  const g = new THREE.Group(), m = new Map<string, [number, Parca][]>(); for (const p of l) { const [ad, k] = p.ad.split('#'), a = p.kt + '|' + ad; if (!m.has(a)) m.set(a, []); m.get(a)!.push([+k, p]); }
  for (const [a, d] of m) {
    d.sort((x, y) => x[0] - y[0]); const [kt, ad] = a.split('|'), aralik: number[][] = []; let i0 = 0; for (const [k, p] of d) { const n = p.g.index!.count; aralik[k] = [i0, i0 + n]; i0 += n; }
    const geo = d.length > 1 ? mergeGeometries(d.map(q => q[1].g))! : d[0][1].g.clone(), q = new THREE.Mesh(geo, malzeme(ad)); q.userData = { p: { ...d[0][1], kt, ad }, aralik }; q.matrixAutoUpdate = false; q.matrix.copy(d[0][1].m); q.castShadow = !GOLGESIZ.includes(ad); q.receiveShadow = ad !== 'cam' && ad !== 'cam_korkuluk'; if (ad === 'cam' || ad === 'cam_korkuluk') q.renderOrder = 2; g.add(q);
  } return g;
}
/** Bu parça şu katlarda görünsün (katlar ardışıktır) */
function goster(q: THREE.Object3D, katlar: number[]) {
  if (!IKI) return yerlestir(q as Orn, katlar); const y = q as Yig, a = katlar.map(k => y.userData.aralik[k]).filter(Boolean); y.visible = a.length > 0; if (a.length) y.geometry.setDrawRange(a[0][0], a[a.length - 1][1] - a[0][0]);
}
const HEP = [1, 2, 3, 4, 5], IC = new Set(['boya', 'boya_hol', 'supurgelik', 'seramik_duvar', 'metal_kabin', 'parke', 'seramik', 'seramik_koyu', 'granit', 'kasa']), DISI = new Set(['cephe', 'cephe_alt', 'bant', 'dograma', 'boya', 'kolon', 'cam', 'cam_korkuluk', 'metal', 'celik_koyu']); // uzaktan sürerken ya da uçarken evin içi çizilmez
function Katlar() {
  const kat = useParca('kat'), gl = useThree(s => s.gl), { kat: secili, mod, yuruKat, kalite, oda, uzakta } = useS(), g = useMemo(() => (IKI ? yigin(kat) : ornek(kat)), [kat]), icte = mod === 'yuru' && yuruKat > 0 && !!oda && !disarida(oda);
  useEffect(() => {
    const kes = mod === 'dis' && !!secili, gor = kes ? HEP.filter(k => k <= secili!) : HEP, komsu = icte ? HEP.filter(k => Math.abs(k - yuruKat) <= 1) : gor;
    for (const c of g.children) { const { kt, ad } = c.userData.p; let l = gor;
      if (kt === 'kesit') l = kes ? [secili!] : []; else if (kt === 'tavan') l = (icte ? komsu : gor).filter(k => !kes || k < secili!); else if (kt === 'merdiven') l = komsu.filter(k => k < 5 && (!kes || k < secili!));
      else if (kt === 'sabit') l = mod === 'yuru' ? (yuruKat ? [yuruKat] : []) : kes ? [secili!] : kalite === 'yuksek' ? HEP : []; else if (IC.has(ad)) l = !icte && mod !== 'yuru' && !kes && kalite !== 'yuksek' && (['supurgelik', 'kasa', 'metal_kabin'].includes(ad) || (kalite === 'dusuk' && ['seramik_duvar', 'boya_hol', 'granit', 'seramik_koyu'].includes(ad))) ? [] : komsu;
      if (uzakta && !DISI.has(ad)) l = []; goster(c, l); }
    golgeYenile(gl);
  }, [g, secili, mod, yuruKat, kalite, icte, uzakta, gl]);
  return <primitive object={g} />;
}
function Mobilyalar() {
  const mob = useParca('mobilya'), gl = useThree(s => s.gl), { kat: secili, mod, yuruKat, mobilya, kalite, uzakta } = useS(), g = useMemo(() => (IKI ? yigin(mob) : ornek(mob)), [mob]);
  useEffect(() => { ISIK.dolu.value = mobilya ? 1 : 0; const l = !mobilya ? [] : mod === 'yuru' ? (yuruKat ? [yuruKat] : []) : secili ? [secili] : kalite === 'yuksek' ? HEP : []; const dis = !mobilya ? [] : mod === 'dis' && secili ? HEP.filter(k => k <= secili) : HEP; g.children.forEach(c => goster(c, uzakta ? [] : c.userData.p.kt === 'bmob' ? dis : l)); golgeYenile(gl); }, [g, secili, mod, yuruKat, mobilya, kalite, uzakta, gl]);
  useEffect(() => () => { ISIK.dolu.value = 0; }, []);
  return <primitive object={g} />;
}
// Eşyalar dışarıdan görünmez: ekran açıldıktan sonra iner, programları arka planda hazırlanınca bir kerede belirir (açılış kısalır)
function Hazirlanan({ children }: { children: React.ReactNode }) {
  const { gl, scene, camera } = useThree(), r = useRef<THREE.Group>(null!);
  useEffect(() => { let iptal = false; const g = r.current, ac = () => { if (!iptal) { g.visible = true; golgeYenile(gl); } }, o = gl.getRenderTarget(); try { gl.setRenderTarget(efekt.rt); const d = gl.compileAsync(g, camera, scene); gl.setRenderTarget(o); Promise.race([d, new Promise(q => setTimeout(q, 4000))]).then(ac, ac); } catch { ac(); } return () => { iptal = true; }; }, [gl, scene, camera]);
  return <group ref={r} name="esya" visible={false}>{children}</group>;
}
function Sonra() { const hazir = useS(s => s.hazir); return hazir ? <Suspense fallback={null}><Hazirlanan><Mobilyalar /></Hazirlanan></Suspense> : null; }
function Zemin() {
  const z = useParca('zemin'), g = useMemo(() => kur(z), [z]);
  const t = useLogo();
  // çekirdeğin kuzey duvarı (yola bakar) ve kuzey cephede dikey tabela yerine alın yazısı
  return <><primitive object={g} /><mesh position={[-.28, 1.66, px(0, 535)[1] - .015]} rotation-y={Math.PI}><planeGeometry args={[1.72, .2791]} /><meshBasicMaterial map={t} transparent polygonOffset polygonOffsetFactor={-2} /></mesh></>;
}
const _tb = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>(), tavanBake = (g: THREE.BufferGeometry) => { if (!_tb.has(g)) _tb.set(g, sabitBake(g.clone(), .13, .6)); return _tb.get(g)!; };
function Cati() { const c = useParca('cati').map(p => (p.ad === 'tavan' ? { ...p, g: tavanBake(p.g) } : p)), { kat, mod } = useS(), gl = useThree(s => s.gl), g = useMemo(() => kur(c, IKI ? 0 : katKot(5)), [c.length]); useEffect(() => { g.visible = !(mod === 'dis' && kat); golgeYenile(gl); }, [g, kat, mod, gl]); return <primitive object={g} />; }
const ek = { n: 0 };
function Cevre() {
  const c = useParca('cevre'), gl = useThree(s => s.gl), kalite = useS(s => s.kalite), g = useMemo(() => { const q = kur(c, 0, true); q.children.forEach(m => { const a = (m as THREE.Mesh).material as THREE.Material; if (ZEMINLER.includes(a.name)) { m.castShadow = false; m.renderOrder = a.name === 'arazi' ? 3 : 2; } }); return q; }, [c]);
  const b = useMemo(() => bitkiler(), []), ar = useGLTF('./model/araba.glb', false, true).scene, a = useMemo(() => araclar(ar), [ar]), [cam, setCam] = useState<THREE.Group | null>(null), [mk, setMk] = useState<Maki[] | null>(null), [ot, setOt] = useState<THREE.Group | null>(null), [sh, setSh] = useState<THREE.InstancedMesh | null>(null), [uy, setUy] = useState<ReturnType<typeof uzakYol> | null>(null), [nh, setNh] = useState<THREE.Group | null>(null), [kr, setKr] = useState<THREE.Group | null>(null), mg = useMemo(() => mk && makiler(mk), [mk]), k = useMemo(() => mk && kayalar(mk), [mk]);
  useEffect(() => { if (IKI) { fetch(MODEL + 'sehir.bin').then(r => r.arrayBuffer()).then(v => setSh(sehir(v))).catch(() => undefined); fetch(MODEL + 'nehir.bin').then(r => r.arrayBuffer()).then(v => setNh(nehir(v))).catch(() => undefined); fetch(MODEL + 'yol.bin').then(r => r.arrayBuffer()).then(v => setUy(uzakYol(v))).catch(() => undefined); } }, []);
  useEffect(() => { fetch(MODEL + 'kenar.bin').then(r => (r.ok ? r.arrayBuffer() : null)).then(v => { kenarlar.v = kenar(v); setKr(kenarlar.v.grup); }).catch(() => undefined); fetch(MODEL + 'cam.bin').then(r => r.arrayBuffer()).then(v => setCam(pencereler(new Float32Array(v)))).catch(() => undefined).finally(() => ek.n++); fetch(MODEL + 'ot.bin').then(r => r.arrayBuffer()).then(v => setOt(otlar(new Float32Array(v)))).catch(() => undefined).finally(() => ek.n++); fetch(MODEL + 'maki.bin').then(r => r.arrayBuffer()).then(v => setMk(oku(v))).catch(() => undefined).finally(() => ek.n++); }, []);
  useEffect(() => { mg?.children.forEach(m => { const q = m as THREE.Mesh, o = kalite === 'yuksek' ? 1 : kalite === 'orta' ? .85 : .55; if (q.userData.golge) q.visible = kalite !== 'dusuk'; if (q.userData.uzak) (q.geometry as THREE.InstancedBufferGeometry).instanceCount = Math.floor(q.userData.tam * o); }); }, [mg, kalite]);
  useFrame((q, dt) => { a.yurut(ISIK.t.value, q.camera.position); uy?.guncelle(q.camera.position); kenarlar.v?.guncelle(q.camera.position.x, q.camera.position.z); { const s = useS.getState(), u = Math.hypot(q.camera.position.x, q.camera.position.z), z = s.mod === 'sur' || s.mod === 'uc' && u > (s.uzakta ? 110 : 135); if (z !== s.uzakta) s.set({ uzakta: z }); } gizleGuncelle(q.camera, dt); const uzk = Math.hypot(q.camera.position.x, q.camera.position.z) > 480; if (k) k.visible = !uzk; if (ot) { const o = useS.getState(); ot.visible = !uzk && !(o.mod === 'yuru' && !!o.oda && !disarida(o.oda)); } }); // evin içindeyken otlar çizilmez
  useEffect(() => { b.children.forEach(m => { const i = m as THREE.InstancedMesh; if (i.userData.cim) { i.visible = kalite !== 'dusuk'; i.count = Math.floor(i.userData.tam * (kalite === 'yuksek' ? 1 : .6)); } }); ot?.children.forEach(m => { const i = m as THREE.InstancedMesh; if (i.userData.ot) i.count = Math.floor(i.userData.tam * (kalite === 'yuksek' ? 1 : .55)); }); g.children.forEach(m => { const a = m.userData.ad as string; if (a === 'komsu@20') m.visible = kalite === 'yuksek'; }); golgeYenile(gl); }, [b, g, ot, kalite, gl]);
  return <><primitive object={g} /><primitive object={b} /><primitive object={a.grup} />{mg && <primitive object={mg} />}{k && kalite !== 'dusuk' && <primitive object={k} />}{ot && kalite !== 'dusuk' && <primitive object={ot} />}{cam && <primitive object={cam} />}{sh && <primitive object={sh} />}{uy && <primitive object={uy.grup} />}{nh && <primitive object={nh} />}{kr && <primitive object={kr} />}</>;
}
const SERIT = new THREE.MeshBasicMaterial({ color: '#ff5320', side: THREE.DoubleSide, toneMapped: false });
// Çokgen kenarı boyunca düz bant
function serit(p: P2[], w = .09) {
  const v: number[] = [], id: number[] = [], n = p.length, ort = (i: number) => { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], u = [b[0] - a[0], b[1] - a[1]], q = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u) || 1, lq = Math.hypot(...q) || 1, nx = -u[1] / lu - q[1] / lq, nz = u[0] / lu + q[0] / lq, l = Math.hypot(nx, nz) || 1, k = Math.min(2, 2 / l); return [nx / l * k, nz / l * k]; };
  for (let i = 0; i < n; i++) { const [nx, nz] = ort(i); v.push(p[i][0] - nx * w, 0, p[i][1] - nz * w, p[i][0] + nx * w, 0, p[i][1] + nz * w); const a = i * 2, b = ((i + 1) % n) * 2; id.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(id); return g;
}
// Daire seçimi: görünmez hacimler
function Secim() {
  const { kat, daire, daireSec, mod, veri } = useS(), [uz, setUz] = useState<string | null>(null);
  const g = useMemo(() => Object.fromEntries((veri?.daireler ?? []).map(d => { const p = alani(d), s = new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z))), e = new THREE.ExtrudeGeometry(s, { depth: 2.9, bevelEnabled: false }); e.rotateX(-Math.PI / 2); return [d.kod, { e, k: serit(p) }]; })), [veri]);
  if (mod !== 'dis' || !veri) return null;
  const tik = (kod: string) => (e: ThreeEvent<MouseEvent>) => { if (e.delta > 6) return; e.stopPropagation(); daireSec(kod); };
  return <>{veri.daireler.filter(d => kat === null || d.kat === kat).map(d => { const s = d.kod === daire; return <group key={d.kod} position-y={katKot(d.kat) - .02}>
    <mesh geometry={g[d.kod].e} onClick={tik(d.kod)} onPointerOver={e => { if (e.pointerType === 'mouse') { e.stopPropagation(); setUz(d.kod); document.body.style.cursor = 'pointer'; } }} onPointerOut={() => { setUz(null); document.body.style.cursor = ''; }} renderOrder={5} visible={uz === d.kod && !s}><meshBasicMaterial color="#ff5a30" transparent opacity={.16} depthWrite={false} polygonOffset polygonOffsetFactor={-6} polygonOffsetUnits={-24} /></mesh>
    {s && <mesh geometry={g[d.kod].k} position-y={2.72} renderOrder={6} material={SERIT} />}
  </group>; })}</>;
}
function KapiK({ k, kat }: { k: Kapi; kat: number }) {
  const r = useRef<THREE.Group>(null!), a = useRef(0), oyn = useRef(true), giris = k.tip === 'giris', w = k.w - .1, h = k.y - .06;
  const { p, y0, d } = useMemo(() => { const [ek, yon] = [k.mentese![0], k.mentese![1] === '+' ? 1 : -1], u = ek === 'x' ? [1, 0] : [0, 1], ac = k.ac!; const hx = k.c[0] + u[0] * yon * (k.w / 2 - .05) + ac[0] * (k.t / 2 - .025), hz = k.c[1] + u[1] * yon * (k.w / 2 - .05) + ac[1] * (k.t / 2 - .025); const kd = [-u[0] * yon, -u[1] * yon]; const y0 = Math.atan2(-kd[1], kd[0]), y1 = Math.atan2(-ac[1], ac[0]); let d = y1 - y0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return { p: [hx, 0, hz] as [number, number, number], y0, d }; }, [k]);
  const geo = useMemo(() => { const g = new THREE.BoxGeometry(w, h, .042); g.translate(w / 2, h / 2 + .012, 0); sabitBake(g, .2, .5); const m = mergeGeometries([-1, 1].map(s => { const q = new THREE.CylinderGeometry(.009, .009, .12, 8); q.rotateZ(Math.PI / 2); q.translate(w - .1, 1.04, s * .055); return sabitBake(q, .3, .5); }))!; return { g, m }; }, [w, h]);
  const gl = useThree(s => s.gl);
  useFrame((s, dt) => { const o = useS.getState(); let h = 1; if (o.mod === 'yuru') { const c = s.camera.position; h = Math.hypot(c.x - k.c[0], c.z - k.c[1]) < 1.55 ? 1 : giris ? 0 : .0; } const f = h * .97 - a.current; if (Math.abs(f) > .004) { a.current += f * Math.min(1, dt * 5); oyn.current = true; } else if (oyn.current) { oyn.current = false; golgeYenile(gl); } // gölge kapı durunca bir kez çizilir
    r.current.rotation.y = y0 + d * a.current; });
  return <group ref={r} position={[p[0], katKot(kat), p[2]]}><mesh geometry={geo.g} material={malzeme(giris ? 'kapi_koyu' : 'kapi_ic')} castShadow receiveShadow /><mesh geometry={geo.m} material={malzeme('metal')} /></group>;
}
// Son katta merdiven boşluğunun üst kat yönündeki kenarına korkuluk
function SonKorkuluk() {
  const g = useMemo(() => { const [x, a] = px(358, 556), b = px(0, 674)[1], l: THREE.BufferGeometry[] = [], el = new THREE.BoxGeometry(.05, .04, b - a); el.translate(x, .95, (a + b) / 2); l.push(el); for (let i = 0; i <= 9; i++) { const c = new THREE.CylinderGeometry(.009, .009, .94, 6); c.translate(x, .47, a + .02 + (b - a - .04) * i / 9); l.push(c); } return l.map(q => sabitBake(q, .25, .4)); }, []);
  return <group position-y={katKot(5)}>{g.map((q, i) => <mesh key={i} geometry={q} material={malzeme('celik_koyu')} castShadow />)}</group>;
}
// Asansör yanında kat numarası (ikinci projede katın o girişteki adı: B, Z, 1, 2)
const KISAAD: Record<string, string> = { Bodrum: 'B', 'Zemin kat': 'Z', Teras: 'T' };
function KatYazi() {
  const { mod, yuruKat: k, oda } = useS(), gi = IKI && /2|B|G|D/.test(oda ?? '') && !/^A/.test(oda ?? '') && oda !== 'hol1' ? 2 : 1, yazi = !k ? '' : IKI ? (a => KISAAD[a] ?? a[0])(katAdi(k, gi === 2 ? 5 : -5)) : String(k);
  const t = useMemo(() => { if (!yazi) return null; const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d')!; x.fillStyle = '#e04a29'; x.fillRect(188, 176, 34, 34); x.fillStyle = '#16191b'; x.font = '600 230px "Hanken Grotesk",system-ui'; x.textBaseline = 'alphabetic'; x.fillText(yazi, 34, 210); const q = new THREE.CanvasTexture(c); q.colorSpace = THREE.SRGBColorSpace; q.anisotropy = 8; return q; }, [yazi]);
  if (mod !== 'yuru' || !t) return null; const a = ASANSOR[gi - 1], p: [number, number, number] = IKI ? [a.p[0] - .72, katKot(k) + 1.72, a.p[1] + .45] : [px(505, 0)[0] - .004, katKot(k) + 1.72, px(0, 588)[1]], w = IKI ? .3 : .42;
  return <mesh position={p} rotation-y={IKI ? Math.PI : -Math.PI / 2}><planeGeometry args={[w, w]} /><meshStandardMaterial map={t} transparent roughness={.8} emissive="#fff" emissiveIntensity={0} polygonOffset polygonOffsetFactor={-2} /></mesh>;
}
// Yürürken yalnız yakındaki kapılar (kendi dairesi ve hol) canlıdır; dışarıdan bakarken hepsi açık durur.
function Kapilar() {
  const { mod, kat, yuruKat, oda } = useS(), k = mod === 'yuru' ? yuruKat : kat; if (!k) return null; const daire = oda?.split('-')[0], hol = !oda || /^(hol|asansor|depo|teras|otopark)/.test(oda), g = hol && oda ? oda.slice(-1) : null;
  const yakin = (q: Kapi) => !IKI || mod !== 'yuru' || q.id.startsWith(daire + '-') || (hol && (q.tip === 'giris' || q.id.startsWith('hol')) && girisi(q.c[0]) === (g === '1' || g === 's' || g === 'k' ? 1 : 2)) || (!hol && q.tip === 'giris' && q.id.startsWith(daire!));
  return <>{katPlani(k).kapilar.filter(q => q.ac && yakin(q)).map(q => <KapiK key={q.id + k} k={q} kat={k} />)}</>;
}
/** İkinci projede bahçe duvarındaki ad (logo) */
function Tabela() { const t = useLogo(), [x, y, z] = plan2.tabela; return <mesh position={[x, y + 1.24, z - .36]} rotation-y={Math.PI + .035}><planeGeometry args={[3.9, .633]} /><meshBasicMaterial map={t} transparent polygonOffset polygonOffsetFactor={-2} /></mesh>; }

// İlk kez görünecek yüzeyler (oda kapısı, seçim şeridi, kat yazısı, ayna) gizli olarak sahnede bekler, programları açılışta derlenir
function Isinma() {
  const g = useMemo(() => { const g = new THREE.Group(), k = sabitBake(new THREE.PlaneGeometry(.01, .01), 0, 0), t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; const koy = (m: THREE.Material, golge = false) => { const q = new THREE.Mesh(k, m); q.receiveShadow = q.castShadow = golge; q.frustumCulled = false; g.add(q); };
    koy(malzeme('kapi_koyu'), true); koy(malzeme('kapi_ic'), true); koy(malzeme('metal')); koy(malzeme('celik_koyu')); koy(SERIT); koy(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); koy(new THREE.MeshBasicMaterial({ map: t, transparent: true, polygonOffset: true })); koy(new THREE.MeshStandardMaterial({ map: t, transparent: true, polygonOffset: true })); koy(aynaMalzemesi()); g.name = 'isinma'; g.visible = false; return g; }, []);
  return <primitive object={g} />;
}
function DisKamera() {
  const c = useRef<CameraControls>(null!), { mod, kamera, kat, daire, donus, veri } = useS(), size = useThree(s => s.size);
  useEffect(() => {
    if (mod !== 'dis') return; const dar = size.width / size.height, u = dar < .8 ? 1.62 : dar < 1.2 ? 1.25 : size.height < 500 ? 1.14 : 1, k = c.current; k.minDistance = 5; k.maxDistance = 230; k.maxPolarAngle = 1.52;
    if (IKI) { // 37 m uzunluğunda iki girişli bina: dik ekranda uzun kenarı aşağı doğru durur
      const d = veri?.daireler.find(q => q.kod === daire), tel = dar < .8; if (kamera.tip === 'kat' && kat) {
        const p = d ? alani(d) : null, xs = p?.map(q => q[0]) ?? [-18, 19.5], zs = p?.map(q => q[1]) ?? [-5.8, 4.4], x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, y = katKot(kat);
        if (d) { const r = Math.max(x1 - x0, (z1 - z0) * (tel ? .9 : 1.3)) * (tel ? 2.35 : 1.32) / Math.min(1, dar < .8 ? .9 : 1); k.setFocalOffset(size.width > 900 ? -2.2 : tel ? 0 : -1.6, tel ? r * .3 : 0, 0, true); k.setLookAt(cx, y + r * .88, cz + r * .52, cx, y, cz, true); }
        else if (tel) { k.setFocalOffset(0, 2, 0, true); k.setLookAt(cx - 17, y + 52, cz, cx, y, cz, true); }
        else { k.setFocalOffset(size.width > 900 ? -5 : 0, 0, 0, true); const f = Math.max(1, 1.62 / dar) * 31; k.setLookAt(cx, y + f, cz + f * .5, cx, y, cz + .5, true); }
      } else { k.setFocalOffset(size.width > 900 ? -4.5 : tel ? 0 : -1.5, tel ? 1.5 : 0, 0, kamera.n > 0); if (kamera.tip === 'ust') { if (tel) k.setLookAt(-9, 88, 0, .8, 4, 0, true); else k.setLookAt(.8, 58 * u, 13, .8, 4, 0, true); } else if (tel) k.setLookAt(-42, 36, -66, -.6, 5, 0, kamera.n > 0); else k.setLookAt(-25 * u, 16 * u, -31 * u, .5, 5, 0, kamera.n > 0); }
      return; }
    const dk = daire?.endsWith('A') ? 1.78 : 1.5; const o2 = size.width > 900 ? [kamera.tip === 'kat' ? -2.4 : -3, 0] : dar < .8 ? (kamera.tip === 'kat' ? (daire ? [0, 5.1 * dk] : [0, 1.5]) : [0, .8]) : [kamera.tip === 'kat' ? -2.2 : -1.2, 0]; k.setFocalOffset(o2[0], o2[1], 0, kamera.n > 0);
    if (kamera.tip === 'kat' && kat) { const y = katKot(kat), tel = dar < .8, f = tel ? (daire ? dk * 1.08 : 1.85) : size.height < 500 ? 1.12 : 1, [cx, cz] = daire ? (daire.endsWith('A') ? [.3, -4.4] : [-1.7, 3.8]) : [0, .2], m = tel ? 1 : .35, tx = cx * m, tz = .3 + cz * m; k.setLookAt(tx, y + 20 * f, 12.5 * f + tz, tx, y, tz, true); }
    else if (kamera.tip === 'ust') k.setLookAt(.1, 62 * u, 12, 0, 6, 0, true);
    else k.setLookAt(29 * u, 14.5 * u, -15 * u, dar < .8 ? 0 : -1, dar < .8 ? 6 : 8, 0, kamera.n > 0);
  }, [mod, kamera, kat, daire, size.width > size.height, !!veri]); // eslint-disable-line
  useEffect(() => { if (TEST()) Object.assign(window, { __cc: c.current, __evre: EVRE }); }, []);
  useFrame((_, d) => { if (donus && mod === 'dis') c.current.rotate(d * .11, 0, false); });
  return <CameraControls ref={c} enabled={mod === 'dis'} makeDefault={false} smoothTime={.34} draggingSmoothTime={.05} dollySpeed={.7} />;
}
// Bütün gölgelendiriciler ve dokular ekran açılmadan hazırlanır; içeri girince takılma olmaz.
function Hazir() {
  const { gl, scene, camera, advance } = useThree(), { progress, active } = useProgress();
  useEffect(() => { if (active || progress < 100) return; let iptal = false; const bekle = (ms: number) => new Promise(r => setTimeout(r, ms));
    (async () => {
      for (let i = 0; i < 160 && !(ISIK.gokT.value && ek.n >= 4); i++) await bekle(50); await bekle(60); if (iptal) return; // hava ve ayrı inen yerleşimler (pencere, ot, orman) de hazır olsun
      const im = new Set<HTMLImageElement>(); scene.traverse(o => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; for (const d of [m?.map, m?.normalMap]) { const r = d?.image as HTMLImageElement | undefined; if (r?.decode) im.add(r); } });
      await Promise.race([Promise.allSettled([...im].map(r => r.decode())), bekle(4000)]); if (iptal) return; // resimler arka planda açılır, ana iş parçacığı beklemez
      scene.traverse(o => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; for (const d of [m?.map, m?.normalMap]) if (d && (d.image as HTMLImageElement)?.width) gl.initTexture(d); });
      try { const once = gl.getRenderTarget(); gl.setRenderTarget(efekt.rt); const der = gl.compileAsync(scene, camera); gl.setRenderTarget(once); await Promise.race([der, bekle(9000)]); if (iptal) return; advance(performance.now() / 1000); efekt.isit?.(); const g = scene.getObjectByName('isinma'); if (g) g.visible = true; golgeYenile(gl); efekt.ciz?.(); if (g) g.visible = false; golgeYenile(gl); } catch { /* derleme ilk çizimde olur */ }
      useS.getState().set({ hazir: true });
    })(); return () => { iptal = true; }; }, [active, progress, gl, scene, camera, advance]);
  return null;
}
// three `alpha: false` verilse bile saydam tuval açıyor; yaprak kenarlarından sayfanın zemini sızmasın diye bağlam burada opak açılır. Kenar yumuşatma Efekt.tsx içindeki 4x MSAA hedefte.
const opak = (p: { canvas: unknown }) => {
  const canvas = p.canvas as HTMLCanvasElement, context = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }) as WebGL2RenderingContext;
  // Telefon uygulamayı arkaya atınca ekran kartı belleği silinebilir: dönüşte siyah ekran kalmasın, aynı proje yeniden açılır
  canvas.addEventListener('webglcontextlost', () => { const f = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', f); let n = 0; try { n = +(sessionStorage.getItem('gl') ?? 0); sessionStorage.setItem('gl', String(n + 1)); } catch { /* gizli sekme */ } if (n < 3) location.reload(); }; document.addEventListener('visibilitychange', f); setTimeout(f, 300); });
  return Object.assign(new THREE.WebGLRenderer({ canvas, context, antialias: false, powerPreference: 'high-performance' }), { toneMapping: THREE.ACESFilmicToneMapping });
};
export default function Sahne() {
  return <Canvas shadows={{ type: THREE.PCFShadowMap }} frameloop="never" gl={opak} camera={{ fov: 42, near: .12, far: 60000, position: IKI ? [-25, 16, -31] : [26, 16, -21] }} style={{ touchAction: 'none' }}>
    <Dongu /><Hava /><DisKamera /><Aynalar /><Deniz /><Secim /><Kapilar /><Yuru /><Ucus /><Sur />
    <Suspense fallback={null}><Katlar />{IKI ? <><Tabela /><AvluKapi /></> : <><Zemin /><Bahce /><SonKorkuluk /></>}<Cati /></Suspense>
    <Suspense fallback={null}><Cevre /></Suspense>
    <Sonra />
    <KatYazi /><Dag hazir={() => ek.n++} /><Isinma /><Hazir /><Efekt />
  </Canvas>;
}
