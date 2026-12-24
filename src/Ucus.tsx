'use client';
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { giris, useS } from './store';
import { IKI, MODEL, ortak as plan } from './veri';
import { TEST } from './proje';
import { yerY } from './Dag';
// Serbest uçuş (drone): kol/WASD bakılan yöne uçurur, kaydırma baktırır, hız yükseldikçe artar. Yükseklik tablosu (yuk.bin: arazi + bina; ötesi dag.bin) sayesinde yere ve binalara girilmez, önündeki engelin üstünden aşar.
const TAVAN = 2900, UZAK = 16000, PAY = 3.5, N = 441, M = 133;
let kaba: Int16Array | null = null, ince: Uint8Array | null = null, ist = false;
const _p = new THREE.Vector3(), _q = new THREE.Vector3(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _m = new THREE.Matrix4(), _k = new THREE.Quaternion();
function yer(x: number, z: number) {
  const a = Math.max(Math.abs(x), Math.abs(z)); let h = plan.deniz;
  if (a > 3280) h = yerY(x, z); else if (kaba) { const u = x / 55 + 66, v = z / 55 + 66, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, k = (a: number, b: number) => kaba![b * M + a]; h = (k(i, j) * (1 - f) + k(i + 1, j) * f) * (1 - g) + (k(i, j + 1) * (1 - f) + k(i + 1, j + 1) * f) * g; }
  if (ince && a < 1090) { const i = Math.round(x / 5) + 220, j = Math.round(z / 5) + 220; for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) h = Math.max(h, ince[(j + q) * N + i + w] - 45); }
  if (IKI ? x > -20.5 && x < 22 && z > -8.5 && z < 7 : x > -11 && x < 11 && z > -12 && z < 12) h = Math.max(h, IKI ? 14.5 : 17.5); // projenin binası
  return Math.max(h, plan.deniz) + PAY;
}
export function Ucus() {
  const { camera, size } = useThree(), mod = useS(q => q.mod), tus = useRef<Record<string, boolean>>({});
  const s = useRef({ p: new THREE.Vector3(), v: new THREE.Vector3(), yaw: 0, pitch: 0, hy: 0, hp: 0, wy: 0, wp: 0, yol: null as null | { t: number; sure: number; a: THREE.Vector3; b: THREE.Vector3; ka: THREE.Quaternion; kb: THREE.Quaternion; h: number[]; tepe: number } });
  useEffect(() => { const f = (v: boolean) => (e: KeyboardEvent) => { if (useS.getState().mod !== 'uc') return; tus.current[e.code] = v; if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); }, d = f(true), u = f(false), b = () => { tus.current = {}; }; addEventListener('keydown', d); addEventListener('keyup', u); addEventListener('blur', b); return () => { removeEventListener('keydown', d); removeEventListener('keyup', u); removeEventListener('blur', b); }; }, []);
  useEffect(() => {
    if (mod !== 'uc') return; const c = camera as THREE.PerspectiveCamera, q = s.current; tus.current = {}; giris.bx = giris.by = 0; giris.dokun = null;
    if (!ist) { ist = true; fetch(MODEL + 'yuk.bin').then(r => { if (!r.ok) throw new Error('yuk'); return r.arrayBuffer(); }).then(b => { kaba = new Int16Array(b, 0, M * M); ince = new Uint8Array(b, M * M * 2); }).catch(() => { ist = false; }); }
    _e.setFromQuaternion(c.quaternion, 'YXZ'); q.p.copy(c.position); q.v.set(0, 0, 0); q.yaw = q.hy = _e.y; q.pitch = q.hp = _e.x; q.wy = q.wp = 0; q.yol = null; c.near = .6; c.updateProjectionMatrix();
    return () => { c.near = .12; c.updateProjectionMatrix(); };
  }, [mod, camera]);
  useEffect(() => { if (TEST()) Object.assign(window, { __uc: (h: number[]) => { const q = s.current; q.yol = null; q.p.set(h[0], h[1], h[2]); _e.setFromRotationMatrix(_m.lookAt(q.p, _q.set(h[3], h[4], h[5]), THREE.Object3D.DEFAULT_UP), 'YXZ'); q.yaw = q.hy = _e.y; q.pitch = q.hp = _e.x; q.v.set(0, 0, 0); } }); }, []);
  useFrame((_, dt0) => {
    if (useS.getState().mod !== 'uc') return; const q = s.current, dt = Math.min(dt0, .1), t = tus.current, dh = Math.max(dt, .004); giris.dokun = null;
    const jl = Math.hypot(giris.jx, giris.jy), jk = jl > .08 ? jl : 0, fx = THREE.MathUtils.clamp((t.KeyD ? 1 : 0) - (t.KeyA ? 1 : 0) + giris.jx * jk, -1, 1), fz = THREE.MathUtils.clamp((t.KeyW || t.ArrowUp ? 1 : 0) - (t.KeyS || t.ArrowDown ? 1 : 0) + giris.jy * jk, -1, 1), fy = THREE.MathUtils.clamp((t.Space || t.KeyR ? 1 : 0) - (t.KeyC || t.KeyF ? 1 : 0) + giris.jz, -1, 1);
    if (giris.hedef) { // seçilen yere yay çizerek uçar
      const h = giris.hedef; giris.hedef = null; const b = new THREE.Vector3(h[0], h[1], h[2]); b.y = Math.max(b.y, yer(b.x, b.z)); const d = b.distanceTo(q.p); q.yol = { t: 0, sure: Math.min(7, 1.6 + Math.sqrt(d) * .075), a: q.p.clone(), b, ka: camera.quaternion.clone(), kb: new THREE.Quaternion().setFromRotationMatrix(_m.lookAt(b, _q.set(h[3], h[4], h[5]), THREE.Object3D.DEFAULT_UP)), h, tepe: Math.min(420, d * .12) };
    }
    camera.rotation.order = 'YXZ';
    if (q.yol && (Math.abs(fx) + Math.abs(fz) + Math.abs(fy) > .05 || giris.surukle)) q.yol = null; // dokununca bırakır
    if (q.yol) {
      const y = q.yol; y.t = Math.min(1, y.t + dt / y.sure); const k = y.t * y.t * y.t * (y.t * (y.t * 6 - 15) + 10); q.p.lerpVectors(y.a, y.b, k); q.p.y += Math.sin(Math.PI * k) * y.tepe; q.p.y = Math.max(q.p.y, yer(q.p.x, q.p.z)); _e.setFromQuaternion(_k.slerpQuaternions(y.ka, y.kb, k), 'YXZ'); q.yaw = q.hy = _e.y; q.pitch = q.hp = _e.x; q.v.set(0, 0, 0); q.wy = q.wp = 0; giris.bx = giris.by = 0; if (y.t >= 1) q.yol = null;
    } else {
      const birim = 2 * Math.tan((camera as THREE.PerspectiveCamera).fov * Math.PI / 360) / size.height;
      if (giris.surukle || giris.bx || giris.by) { const ay = giris.bx * birim * 1.15, ap = giris.by * birim * .85, a = Math.min(1, dt * 14); q.hy += ay; q.hp += ap; q.wy += (ay / dh - q.wy) * a; q.wp += (ap / dh - q.wp) * a; giris.bx = giris.by = 0; }
      else { q.hy += q.wy * dt; q.hp += q.wp * dt; const f = Math.exp(-dt * 4.5); q.wy *= f; q.wp *= f; if (Math.abs(q.wy) + Math.abs(q.wp) < .004) q.wy = q.wp = 0; }
      q.hy += ((t.KeyQ || t.ArrowLeft ? 1 : 0) - (t.KeyE || t.ArrowRight ? 1 : 0)) * dt * 1.1; q.hp = Math.max(-1.45, Math.min(1.2, q.hp)); const y0 = 1 - Math.exp(-dt * 16); q.yaw += (q.hy - q.yaw) * y0; q.pitch += (q.hp - q.pitch) * y0;
      const yuk = q.p.y - yer(q.p.x, q.p.z), hiz = Math.min(320, 9 + 26 * THREE.MathUtils.smoothstep(Math.hypot(q.p.x, q.p.z), 900, 3200) + Math.max(0, yuk) * .55) * (t.ShiftLeft ? 2.2 : 1); _p.set(fx, 0, -fz).applyEuler(_e.set(q.pitch, q.yaw, 0)).multiplyScalar(hiz); _p.y += fy * Math.min(140, 6 + Math.max(0, yuk) * .4);
      q.v.lerp(_p, 1 - Math.exp(-dt * 2.8)); if (q.v.lengthSq() < 4e-4 && _p.lengthSq() < 1e-6) q.v.set(0, 0, 0);
      // önündeki engel: yaklaşırken yavaşlar ve yükselir
      let en = -1e9; for (const w of [.3, .6, 1]) en = Math.max(en, yer(q.p.x + q.v.x * w, q.p.z + q.v.z * w)); const ek = en - q.p.y, fr = ek > 0 ? Math.max(.12, 1 - ek / 14) : 1;
      q.p.x += q.v.x * dt * fr; q.p.z += q.v.z * dt * fr; q.p.y += q.v.y * dt; if (ek > 0 && q.v.lengthSq() > .01) { q.p.y += ek * (1 - Math.exp(-dt * 4)); if (q.v.y < 0) q.v.y = 0; }
      const r = Math.hypot(q.p.x, q.p.z); if (r > UZAK) { q.p.x *= UZAK / r; q.p.z *= UZAK / r; } const alt = yer(q.p.x, q.p.z); if (q.p.y < alt) q.p.y += (alt - q.p.y) * (1 - Math.exp(-dt * 12)); q.p.y = Math.min(TAVAN, q.p.y);
    }
    camera.position.copy(q.p); camera.rotation.set(q.pitch, q.yaw, 0); giris.x = q.p.x; giris.z = q.p.z; giris.yaw = q.yaw; giris.yuk = Math.max(0, q.p.y - plan.deniz);
  });
  return null;
}
