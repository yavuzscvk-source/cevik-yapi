'use client';
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { bakis, giris, useS } from './store';
import { ASANSOR, IKI, MODEL, katBul, katKot, katPlani, icinde, plan, type P2 } from './veri';
import { GOZ, adimla, arac, engeller, it, yerAl, yolBul } from './fizik';
import { gelen } from './gelen';

// Bakış: telefonda oyunlardaki gibi parmağın gittiği yöne döner (DOKUN: ekran boyu kaydırma ≈ 110°), farede görüntü imleci izler. HASSAS = 1 tam yapışık; hızlı kaydırışta biraz artar, bırakınca kısa süzülür.
const HASSAS = 1.25, DOKUN = 1.75, DIKEY = .75, KAYMA = 9, YUMUSAK = 28, EGIM = 1.05;
const HIZ = 1.45, KOSU = 2.8;
const _v = new THREE.Vector3(), _e = new THREE.Euler(0, 0, 0, 'YXZ');
export function Yuru() {
  const { camera, gl } = useThree(), en = useThree(q => q.size.width), boy = useThree(q => q.size.height), im = useRef<THREE.Mesh>(null!), tus = useRef<Record<string, boolean>>({}), mod = useS(q => q.mod);
  const s = useRef({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, hy: 0, hp: 0, wy: 0, wp: 0, goz: GOZ, vx: 0, vz: 0, n: -1, sal: 0, dis: false, kat: 1, git: null as null | { yol: P2[]; i: number; t: number; hiz: number; yaw: number | null; don: boolean } });
  useEffect(() => { const dn = (e: KeyboardEvent) => { if ((e.target as HTMLElement).tagName === 'INPUT') return; tus.current[e.code] = true; if (e.code === 'Escape' && useS.getState().mod !== 'dis') useS.getState().cik(); if (useS.getState().mod === 'yuru' && e.code.startsWith('Arrow')) e.preventDefault(); }, up = (e: KeyboardEvent) => { tus.current[e.code] = false; }, bos = () => { tus.current = {}; }; addEventListener('keydown', dn); addEventListener('keyup', up); addEventListener('blur', bos); return () => { removeEventListener('keydown', dn); removeEventListener('keyup', up); removeEventListener('blur', bos); }; }, []);
  // görüş açısı: dik ekranda oda daralmasın diye yatay açı korunur
  useEffect(() => { const c = camera as THREE.PerspectiveCamera; c.fov = mod === 'dis' ? 42 : mod === 'uc' ? (en < boy ? 68 : 55) : mod === 'sur' ? (en < boy ? 66 : 55) : en < boy ? Math.min(82, Math.max(70, 2 * Math.atan(Math.tan(25 * Math.PI / 180) * boy / en) * 180 / Math.PI)) : 62; if (mod === 'dis') c.rotation.order = 'XYZ'; c.updateProjectionMatrix(); }, [mod, camera, en, boy]);
  useEffect(() => { if (IKI && mod === 'yuru') fetch(MODEL + 'yer.bin').then(r => (r.ok ? r.arrayBuffer() : null)).then(b => b && yerAl(b)).catch(() => undefined); }, [mod]);
  useEffect(() => {
    if (mod === 'dis') return; const el = gl.domElement; let id = -1, x = 0, y = 0, yol = 0, t0 = 0;
    const d = (e: PointerEvent) => { if (id >= 0) return; id = e.pointerId; x = e.clientX; y = e.clientY; yol = 0; t0 = e.timeStamp; giris.surukle = true; try { el.setPointerCapture(id); } catch { /* yok say */ } };
    const m = (e: PointerEvent) => { if (e.pointerId !== id) return; const dx = e.clientX - x, dy = e.clientY - y; yol += Math.abs(dx) + Math.abs(dy); x = e.clientX; y = e.clientY; if (yol > 6) { const k = e.pointerType === 'mouse' ? 1 : (bakis.ters ? 1 : -1) * DOKUN * [.65, 1, 1.5][bakis.hiz]; giris.bx += dx * k; giris.by += dy * k; } };
    const u = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; giris.surukle = false; if (e.type === 'pointerup' && yol < 9 && e.timeStamp - t0 < 350) { const b = el.getBoundingClientRect(); giris.dokun = [(e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2]; } };
    el.addEventListener('pointerdown', d); el.addEventListener('pointermove', m); el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u);
    return () => { giris.surukle = false; giris.dokun = giris.git = null; giris.oto = false; giris.bx = giris.by = 0; el.removeEventListener('pointerdown', d); el.removeEventListener('pointermove', m); el.removeEventListener('pointerup', u); el.removeEventListener('pointercancel', u); };
  }, [mod, gl]);
  useFrame((_, dt0) => {
    const o = useS.getState(); if (o.mod !== 'yuru') { im.current.visible = false; return; } const q = s.current, dt = Math.min(dt0, .1), t = tus.current;
    if (o.isinla && o.isinla.n !== q.n) { const i = o.isinla; Object.assign(q, { n: i.n, x: i.x, z: i.z, y: katKot(i.kat), yaw: i.yaw, hy: i.yaw, pitch: -.04, hp: -.04, wy: 0, wp: 0, vx: 0, vz: 0, dis: false, kat: i.kat, git: null }); giris.git = null; q.goz = q.y + GOZ; giris.dokun = null; giris.bx = giris.by = 0; }
    // bakış
    const birim = 2 * Math.tan((camera as THREE.PerspectiveCamera).fov * Math.PI / 360) / boy, dh = Math.max(dt, .004);
    if (giris.surukle || giris.bx || giris.by) { const v = Math.hypot(giris.bx, giris.by) / dh, k = birim * HASSAS * (1 + .5 * THREE.MathUtils.smoothstep(v, 700, 2600)), ay = giris.bx * k, ap = giris.by * k * DIKEY, a = Math.min(1, dt * 14); q.hy += ay; q.hp += ap; q.wy += (ay / dh - q.wy) * a; q.wp += (ap / dh - q.wp) * a; giris.bx = giris.by = 0; }
    else { q.hy += q.wy * dt; q.hp += q.wp * dt; const f = Math.exp(-dt * KAYMA); q.wy *= f; q.wp *= f; if (Math.abs(q.wy) + Math.abs(q.wp) < .004) q.wy = q.wp = 0; }
    q.hy += ((t.KeyQ || t.ArrowLeft ? 1 : 0) - (t.KeyE || t.ArrowRight ? 1 : 0)) * dt * 1.25; q.hp = Math.max(-EGIM, Math.min(EGIM, q.hp));
    const y0 = 1 - Math.exp(-dt * YUMUSAK); q.yaw += (q.hy - q.yaw) * y0; q.pitch += (q.hp - q.pitch) * y0;
    // yürüme: kol/tuşlar, yere dokunma ya da oda düğmesi
    let fx = (t.KeyD ? 1 : 0) - (t.KeyA ? 1 : 0), fz = (t.KeyW || t.ArrowUp ? 1 : 0) - (t.KeyS || t.ArrowDown ? 1 : 0); const jl = Math.hypot(giris.jx, giris.jy), jk = jl > .08 ? jl : 0; fx += giris.jx * jk; fz += giris.jy * jk; const L = Math.hypot(fx, fz); if (L > 1) { fx /= L; fz /= L; }
    if (giris.dokun) { { const h = Math.tan((camera as THREE.PerspectiveCamera).fov * Math.PI / 360); _v.set(giris.dokun[0] * h * en / boy, giris.dokun[1] * h, -1).normalize().applyEuler(_e.set(q.pitch, q.yaw, 0)); } giris.dokun = null; if (_v.y < -.06) { const u = Math.min(7, (q.goz - q.y) / -_v.y), x = q.x + _v.x * u, z = q.z + _v.z * u; const yol = q.dis ? null : yolBul(q, x, z, o.mobilya), l = yol?.length ? yol : [[x, z] as P2]; q.git = { yol: l, i: 0, t: 0, hiz: HIZ * 1.15, yaw: null, don: l.length > 1 }; const h = l[l.length - 1]; im.current.position.set(h[0], q.y + .025, h[1]); giris.yurudu = true; } }
    if (giris.git) { // oda düğmesi: oraya kendisi yürür, varınca odaya bakar
      const h = giris.git, l = q.dis ? null : yolBul(q, h.x, h.z, o.mobilya, .3); giris.git = null; giris.yurudu = true; if (!l) h.yoksa(); else { let b = 0, x = q.x, z = q.z; for (const c of l) { b += Math.hypot(c[0] - x, c[1] - z); [x, z] = c; } q.git = { yol: l.length ? l : [[q.x, q.z]], i: 0, t: 0, hiz: Math.min(3, Math.max(1.7, b / 4.5)), yaw: h.yaw, don: true }; im.current.position.set(x, q.y + .025, z); }
    }
    if (L > .02) { q.git = null; giris.yurudu = true; } if (q.git && giris.surukle) { q.git.don = false; q.git.yaw = null; }
    const hiz = t.ShiftLeft ? KOSU : HIZ + .75 * THREE.MathUtils.smoothstep(jk, .8, 1), sn = Math.sin(q.yaw), cs = Math.cos(q.yaw); let hx = (fx * cs - fz * sn) * hiz, hz = (-fx * sn - fz * cs) * hiz;
    if (q.git) {
      const g = q.git; while (g.i < g.yol.length - 1 && Math.hypot(g.yol[g.i][0] - q.x, g.yol[g.i][1] - q.z) < .16) g.i++; const son = g.i === g.yol.length - 1, dx = g.yol[g.i][0] - q.x, dz = g.yol[g.i][1] - q.z, d = Math.hypot(dx, dz);
      const don = (y: number, k: number) => { const f = Math.atan2(Math.sin(y - q.hy), Math.cos(y - q.hy)); q.hy += Math.sign(f) * Math.min(Math.abs(f) * (1 - Math.exp(-dt * k)), dt * 2.2); q.hp += (-.06 - q.hp) * (1 - Math.exp(-dt * 2)); return Math.abs(f); };
      if (son && d < .1) { if (g.yaw === null || don(g.yaw, 4) < .03) q.git = null; }
      else { let f = 0; if (g.don) f = son && g.yaw !== null && d < .7 ? don(g.yaw, 3) * 0 : d > .25 ? don(Math.atan2(-dx, -dz), 5) : 0; const v = Math.min(g.hiz, son ? d * 2.6 + .15 : 9) * Math.max(.12, 1 - f / 1.5) / d; hx = dx * v; hz = dz * v; } // köşede önce döner, sonra ilerler
    }
    const a = 1 - Math.exp(-dt * 7); q.vx += (hx - q.vx) * a; q.vz += (hz - q.vz) * a; if (Math.hypot(q.vx, q.vz) < .01 && !hx && !hz) q.vx = q.vz = 0;
    const yol = Math.hypot(q.vx, q.vz) * dt, n = Math.max(1, Math.ceil(yol / .07)), x0 = q.x, z0 = q.z;
    if (yol > 1e-5) for (let i = 0; i < n; i++) {
      adimla(q, q.vx * dt / n, q.vz * dt / n, o.mobilya);
    }
    if (!IKI && katBul(q.y) === 0 && q.y < .1 && arac(q, gelen.p.x, gelen.p.z, gelen.a)) it(q, engeller(0).kat);
    const gid = Math.hypot(q.x - x0, q.z - z0); if (q.git) { q.git.t = yol > 1e-5 && gid < yol * .25 ? q.git.t + dt : 0; if (q.git.t > .4) q.git = null; } // önünde duvar ya da eşya varsa durur
    im.current.visible = !!q.git; giris.oto = !!q.git;
    q.goz += (q.y + GOZ - q.goz) * (1 - Math.exp(-dt * 8)); q.sal += gid * 4.6;
    camera.rotation.order = 'YXZ'; camera.rotation.set(q.pitch, q.yaw, 0); camera.position.set(q.x, q.goz + Math.sin(q.sal) * .006, q.z); giris.x = q.x; giris.z = q.z; giris.yaw = q.yaw;
    const kt = q.dis ? q.kat : katBul(q.y), oda = q.dis ? 'onu' : kt ? katPlani(kt).odalar.find(r => icinde(q.x, q.z, r.p))?.id ?? o.oda : icinde(q.x, q.z, plan.odalar.find(r => r.id === 'hol')!.p) ? 'hol' : null, as = ASANSOR.find(a => Math.hypot(q.x - a.p[0], q.z - a.p[1]) < 1), lift = !q.dis && !!as && (q.x - as.p[0]) * as.n[0] + (q.z - as.p[1]) * as.n[1] > -.4;
    if (oda !== o.oda || kt !== o.yuruKat || lift !== o.lift) o.set({ oda, yuruKat: kt, lift });
  });
  return <mesh ref={im} visible={false} rotation-x={-Math.PI / 2} renderOrder={7}><ringGeometry args={[.13, .18, 40]} /><meshBasicMaterial color="#fff" transparent opacity={.9} depthWrite={false} toneMapped={false} fog={false} polygonOffset polygonOffsetFactor={-4} /></mesh>;
}
