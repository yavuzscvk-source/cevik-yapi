'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { PerspectiveCamera } from 'three';
import { giris, useS } from './store';
import { katBul, katKot, icinde, plan } from './veri';
import { GOZ, engeller, it, kot } from './fizik';

export function Yuru() {
  const { camera, gl } = useThree(), E = useMemo(engeller, []), s = useRef({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, goz: GOZ, vx: 0, vz: 0, n: -1, sal: 0 }), tus = useRef<Record<string, boolean>>({}), mod = useS(q => q.mod);
  useEffect(() => { const dn = (e: KeyboardEvent) => { if ((e.target as HTMLElement).tagName === 'INPUT') return; tus.current[e.code] = true; if (e.code === 'Escape' && useS.getState().mod === 'yuru') useS.getState().cik(); if (useS.getState().mod === 'yuru' && e.code.startsWith('Arrow')) e.preventDefault(); }, up = (e: KeyboardEvent) => { tus.current[e.code] = false; }, bos = () => { tus.current = {}; }; addEventListener('keydown', dn); addEventListener('keyup', up); addEventListener('blur', bos); return () => { removeEventListener('keydown', dn); removeEventListener('keyup', up); removeEventListener('blur', bos); }; }, []);
  useEffect(() => {
    if (mod !== 'yuru') { const c = camera as PerspectiveCamera; c.fov = 42; c.rotation.order = 'XYZ'; c.updateProjectionMatrix(); return; }
    const el = gl.domElement; let id = -1, x = 0, y = 0;
    const d = (e: PointerEvent) => { if (id < 0) { id = e.pointerId; x = e.clientX; y = e.clientY; try { el.setPointerCapture(id); } catch { /* yok say */ } } }, m = (e: PointerEvent) => { if (e.pointerId !== id) return; const k = e.pointerType === 'touch' ? .0052 : .0038; giris.bx += (e.clientX - x) * k; giris.by += (e.clientY - y) * k; x = e.clientX; y = e.clientY; }, u = (e: PointerEvent) => { if (e.pointerId === id) id = -1; };
    el.addEventListener('pointerdown', d); el.addEventListener('pointermove', m); el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u); return () => { el.removeEventListener('pointerdown', d); el.removeEventListener('pointermove', m); el.removeEventListener('pointerup', u); el.removeEventListener('pointercancel', u); };
  }, [mod, camera, gl]);
  useFrame((_, dt0) => {
    const o = useS.getState(); if (o.mod !== 'yuru') return; const q = s.current, dt = Math.min(dt0, .1), t = tus.current;
    if (o.isinla && o.isinla.n !== q.n) { const i = o.isinla; Object.assign(q, { n: i.n, x: i.x, z: i.z, y: katKot(i.kat), yaw: i.yaw, pitch: -.04, vx: 0, vz: 0 }); const c = camera as PerspectiveCamera; c.fov = innerWidth < innerHeight ? 74 : 62; c.updateProjectionMatrix(); q.goz = q.y + GOZ; }
    q.yaw += giris.bx + ((t.KeyQ || t.ArrowLeft ? 1 : 0) - (t.KeyE || t.ArrowRight ? 1 : 0)) * dt * 1.7; q.pitch = Math.max(-1.25, Math.min(1.25, q.pitch + giris.by)); giris.bx = giris.by = 0;
    let fx = (t.KeyD ? 1 : 0) - (t.KeyA ? 1 : 0) + giris.jx, fz = (t.KeyW || t.ArrowUp ? 1 : 0) - (t.KeyS || t.ArrowDown ? 1 : 0) + giris.jy; const L = Math.hypot(fx, fz); if (L > 1) { fx /= L; fz /= L; }
    const hiz = t.ShiftLeft ? 3.4 : 1.9, sn = Math.sin(q.yaw), cs = Math.cos(q.yaw), hx = (fx * cs - fz * sn) * hiz, hz = (-fx * sn - fz * cs) * hiz, a = Math.min(1, dt * 10); q.vx += (hx - q.vx) * a; q.vz += (hz - q.vz) * a;
    const yol = Math.hypot(q.vx, q.vz) * dt, n = Math.max(1, Math.ceil(yol / .07));
    if (yol > 1e-5) for (let i = 0; i < n; i++) {
      const kt = katBul(q.y), l = kt === 0 ? [E.zemin] : o.mobilya ? [E.kat, E.sabit, E.mob] : [E.kat, E.sabit];
      for (const [dx, dz] of [[q.vx, q.vz], [q.vx, 0], [0, q.vz]]) { const p = { x: q.x + dx * dt / n, z: q.z + dz * dt / n }; l.forEach(k => it(p, k)); const y = kot(p.x, p.z, q.y); if (y === null) continue; q.x = p.x; q.z = p.z; q.y = y; break; }
    }
    q.goz += (q.y + GOZ - q.goz) * Math.min(1, dt * 9); q.sal += yol * 5.2;
    camera.rotation.order = 'YXZ'; camera.rotation.set(q.pitch, q.yaw, 0); camera.position.set(q.x, q.goz + Math.sin(q.sal) * .012, q.z); giris.x = q.x; giris.z = q.z; giris.yaw = q.yaw;
    const kt = katBul(q.y), oda = kt ? plan.odalar.find(r => icinde(q.x, q.z, r.p))?.id ?? o.oda : icinde(q.x, q.z, plan.odalar.find(r => r.id === 'hol')!.p) ? 'hol' : null, as = plan.kapilar.find(k => k.id === 'asansor')!, lift = Math.hypot(q.x - as.c[0] + .4, q.z - as.c[1]) < 1.0 && q.x < as.c[0];
    if (oda !== o.oda || kt !== o.yuruKat || lift !== o.lift) o.set({ oda, yuruKat: kt, lift });
  });
  return null;
}
