'use client';
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { giris, useS } from './store';
import { ASANSOR, IKI, katBul, katKot, katPlani, icinde, plan } from './veri';
import { GOZ, PARKLI, arac, engeller, it, kot } from './fizik';
import { gelen } from './gelen';

// Bakış: görüntü parmağın altında kalacak kadar döner (HASSAS = 1 tam yapışık), hızlı kaydırışta biraz artar; bırakınca süzülerek durur.
const HASSAS = 1.25, DIKEY = .75, KAYMA = 5.5, YUMUSAK = 20, EGIM = 1.05;
const HIZ = 1.45, KOSU = 2.8;
const _v = new THREE.Vector3(), _e = new THREE.Euler(0, 0, 0, 'YXZ');
export function Yuru() {
  const { camera, gl } = useThree(), en = useThree(q => q.size.width), boy = useThree(q => q.size.height), im = useRef<THREE.Mesh>(null!), tus = useRef<Record<string, boolean>>({}), mod = useS(q => q.mod);
  const s = useRef({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, hy: 0, hp: 0, wy: 0, wp: 0, goz: GOZ, vx: 0, vz: 0, n: -1, sal: 0, git: null as { x: number; z: number; t: number } | null });
  useEffect(() => { const dn = (e: KeyboardEvent) => { if ((e.target as HTMLElement).tagName === 'INPUT') return; tus.current[e.code] = true; if (e.code === 'Escape' && useS.getState().mod !== 'dis') useS.getState().cik(); if (useS.getState().mod === 'yuru' && e.code.startsWith('Arrow')) e.preventDefault(); }, up = (e: KeyboardEvent) => { tus.current[e.code] = false; }, bos = () => { tus.current = {}; }; addEventListener('keydown', dn); addEventListener('keyup', up); addEventListener('blur', bos); return () => { removeEventListener('keydown', dn); removeEventListener('keyup', up); removeEventListener('blur', bos); }; }, []);
  // görüş açısı: dik ekranda oda daralmasın diye yatay açı korunur
  useEffect(() => { const c = camera as THREE.PerspectiveCamera; c.fov = mod === 'dis' ? 42 : mod === 'uc' ? (en < boy ? 68 : 55) : en < boy ? Math.min(82, Math.max(70, 2 * Math.atan(Math.tan(25 * Math.PI / 180) * boy / en) * 180 / Math.PI)) : 62; if (mod === 'dis') c.rotation.order = 'XYZ'; c.updateProjectionMatrix(); }, [mod, camera, en, boy]);
  useEffect(() => {
    if (mod === 'dis') return; const el = gl.domElement; let id = -1, x = 0, y = 0, yol = 0, t0 = 0;
    const d = (e: PointerEvent) => { if (id >= 0) return; id = e.pointerId; x = e.clientX; y = e.clientY; yol = 0; t0 = e.timeStamp; giris.surukle = true; try { el.setPointerCapture(id); } catch { /* yok say */ } };
    const m = (e: PointerEvent) => { if (e.pointerId !== id) return; const dx = e.clientX - x, dy = e.clientY - y; yol += Math.abs(dx) + Math.abs(dy); x = e.clientX; y = e.clientY; if (yol > 6) { giris.bx += dx; giris.by += dy; } };
    const u = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; giris.surukle = false; if (e.type === 'pointerup' && yol < 9 && e.timeStamp - t0 < 350) { const b = el.getBoundingClientRect(); giris.dokun = [(e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2]; } };
    el.addEventListener('pointerdown', d); el.addEventListener('pointermove', m); el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u);
    return () => { giris.surukle = false; giris.dokun = null; giris.bx = giris.by = 0; el.removeEventListener('pointerdown', d); el.removeEventListener('pointermove', m); el.removeEventListener('pointerup', u); el.removeEventListener('pointercancel', u); };
  }, [mod, gl]);
  useFrame((_, dt0) => {
    const o = useS.getState(); if (o.mod !== 'yuru') { im.current.visible = false; return; } const q = s.current, dt = Math.min(dt0, .1), t = tus.current;
    if (o.isinla && o.isinla.n !== q.n) { const i = o.isinla; Object.assign(q, { n: i.n, x: i.x, z: i.z, y: katKot(i.kat), yaw: i.yaw, hy: i.yaw, pitch: -.04, hp: -.04, wy: 0, wp: 0, vx: 0, vz: 0, git: null }); q.goz = q.y + GOZ; giris.dokun = null; giris.bx = giris.by = 0; }
    // bakış
    const birim = 2 * Math.tan((camera as THREE.PerspectiveCamera).fov * Math.PI / 360) / boy, dh = Math.max(dt, .004);
    if (giris.surukle || giris.bx || giris.by) { const v = Math.hypot(giris.bx, giris.by) / dh, k = birim * HASSAS * (1 + .5 * THREE.MathUtils.smoothstep(v, 700, 2600)), ay = giris.bx * k, ap = giris.by * k * DIKEY, a = Math.min(1, dt * 14); q.hy += ay; q.hp += ap; q.wy += (ay / dh - q.wy) * a; q.wp += (ap / dh - q.wp) * a; giris.bx = giris.by = 0; }
    else { q.hy += q.wy * dt; q.hp += q.wp * dt; const f = Math.exp(-dt * KAYMA); q.wy *= f; q.wp *= f; if (Math.abs(q.wy) + Math.abs(q.wp) < .004) q.wy = q.wp = 0; }
    q.hy += ((t.KeyQ || t.ArrowLeft ? 1 : 0) - (t.KeyE || t.ArrowRight ? 1 : 0)) * dt * 1.25; q.hp = Math.max(-EGIM, Math.min(EGIM, q.hp));
    const y0 = 1 - Math.exp(-dt * YUMUSAK); q.yaw += (q.hy - q.yaw) * y0; q.pitch += (q.hp - q.pitch) * y0;
    // yürüme: kol/tuşlar ya da yere dokunup oraya gitme
    let fx = (t.KeyD ? 1 : 0) - (t.KeyA ? 1 : 0), fz = (t.KeyW || t.ArrowUp ? 1 : 0) - (t.KeyS || t.ArrowDown ? 1 : 0); const jl = Math.hypot(giris.jx, giris.jy), jk = jl > .08 ? jl : 0; fx += giris.jx * jk; fz += giris.jy * jk; const L = Math.hypot(fx, fz); if (L > 1) { fx /= L; fz /= L; }
    if (giris.dokun) { { const h = Math.tan((camera as THREE.PerspectiveCamera).fov * Math.PI / 360); _v.set(giris.dokun[0] * h * en / boy, giris.dokun[1] * h, -1).normalize().applyEuler(_e.set(q.pitch, q.yaw, 0)); } giris.dokun = null; if (_v.y < -.06) { const u = Math.min(7, (q.goz - q.y) / -_v.y), x = q.x + _v.x * u, z = q.z + _v.z * u; q.git = { x, z, t: 0 }; im.current.position.set(x, q.y + .025, z); } }
    if (L > .02) q.git = null;
    const hiz = t.ShiftLeft ? KOSU : HIZ, sn = Math.sin(q.yaw), cs = Math.cos(q.yaw); let hx = (fx * cs - fz * sn) * hiz, hz = (-fx * sn - fz * cs) * hiz;
    if (q.git) { const dx = q.git.x - q.x, dz = q.git.z - q.z, d = Math.hypot(dx, dz); if (d < .1) q.git = null; else { const v = Math.min(HIZ * 1.15, d * 2.6 + .15) / d; hx = dx * v; hz = dz * v; } }
    const a = 1 - Math.exp(-dt * 7); q.vx += (hx - q.vx) * a; q.vz += (hz - q.vz) * a; if (Math.hypot(q.vx, q.vz) < .01 && !hx && !hz) q.vx = q.vz = 0;
    const yol = Math.hypot(q.vx, q.vz) * dt, n = Math.max(1, Math.ceil(yol / .07)), x0 = q.x, z0 = q.z;
    if (yol > 1e-5) for (let i = 0; i < n; i++) {
      const kt = katBul(q.y), E = engeller(kt), l = o.mobilya ? [E.kat, E.sabit, E.mob] : [E.kat, E.sabit];
      for (const [dx, dz] of [[q.vx, q.vz], [q.vx, 0], [0, q.vz]]) { const p = { x: q.x + dx * dt / n, z: q.z + dz * dt / n }; PARKLI.forEach(c => { if (Math.abs(c[5] - q.y) < 1) arac(p, c[0], c[1], c[2]); }); l.forEach(k => it(p, k)); const y = kot(p.x, p.z, q.y); if (y === null) continue; q.x = p.x; q.z = p.z; q.y = y; break; }
    }
    if (!IKI && katBul(q.y) === 0 && q.y < .1 && arac(q, gelen.p.x, gelen.p.z, gelen.a)) it(q, engeller(0).kat);
    const gid = Math.hypot(q.x - x0, q.z - z0); if (q.git) { q.git.t = gid < yol * .25 ? q.git.t + dt : 0; if (q.git.t > .4) q.git = null; } // önünde duvar ya da eşya varsa durur
    im.current.visible = !!q.git;
    q.goz += (q.y + GOZ - q.goz) * (1 - Math.exp(-dt * 8)); q.sal += gid * 4.6;
    camera.rotation.order = 'YXZ'; camera.rotation.set(q.pitch, q.yaw, 0); camera.position.set(q.x, q.goz + Math.sin(q.sal) * .006, q.z); giris.x = q.x; giris.z = q.z; giris.yaw = q.yaw;
    const kt = katBul(q.y), oda = kt ? katPlani(kt).odalar.find(r => icinde(q.x, q.z, r.p))?.id ?? o.oda : icinde(q.x, q.z, plan.odalar.find(r => r.id === 'hol')!.p) ? 'hol' : null, as = ASANSOR.find(a => Math.hypot(q.x - a.p[0], q.z - a.p[1]) < 1), lift = !!as && (q.x - as.p[0]) * as.n[0] + (q.z - as.p[1]) * as.n[1] > -.4;
    if (oda !== o.oda || kt !== o.yuruKat || lift !== o.lift) o.set({ oda, yuruKat: kt, lift });
  });
  return <mesh ref={im} visible={false} rotation-x={-Math.PI / 2} renderOrder={7}><ringGeometry args={[.13, .18, 40]} /><meshBasicMaterial color="#fff" transparent opacity={.9} depthWrite={false} toneMapped={false} fog={false} polygonOffset polygonOffsetFactor={-4} /></mesh>;
}
