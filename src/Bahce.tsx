'use client';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useS } from './store';
import { ISIK, malzeme, sabitBake } from './malzeme';
import { gelen } from './gelen';
import { IKI, plan } from './veri';
import { useLogo } from './tabela';
// Otomatik yana kayar bahçe kapısı: araç ya da yürüyen kişi yaklaşınca açılır, uzaklaşınca kapanır. Hareket ederken ikaz lambası yanıp söner.
const { kapi: [K0, K1], z0: Z, x0: X0 } = IKI ? { kapi: [0, 1], z0: 0, x0: 0 } : plan.bahce, W = K1 - K0 + .5;
export default function Bahce() {
  const kanat = useRef<THREE.Group>(null!), lamba = useRef<THREE.MeshStandardMaterial>(null!), a = useRef(0), gl = useThree(s => s.gl), logo = useLogo();
  const { g, m, tekne } = useMemo(() => {
    const l: THREE.BufferGeometry[] = [], kut = (w: number, h: number, d: number, x: number, y: number, z = 0) => { const q = new THREE.BoxGeometry(w, h, d); q.translate(x, y + h / 2, z); l.push(q); };
    kut(W, .14, .07, 0, .07); kut(W, .07, .06, 0, 1.84); for (const x of [-W / 2 + .04, -W / 6, W / 6, W / 2 - .04]) kut(.07, 1.84, .06, x, .07); for (let i = 0; i < 12; i++) kut(W - .1, .1, .025, 0, .26 + i * .131, .004); // yatay lamalar
    for (const x of [-W / 2 + .5, W / 2 - .5]) { const t = new THREE.CylinderGeometry(.06, .06, .05, 14); t.rotateX(Math.PI / 2); t.translate(x, .06, 0); l.push(t); }
    const t: THREE.BufferGeometry[] = []; const k2 = (w: number, h: number, d: number, x: number, y: number, z: number) => { const q = new THREE.BoxGeometry(w, h, d); q.translate(x, y + h / 2, z); t.push(q); };
    k2(.34, .38, .24, K0 - .55, 0, Z + .62); k2(.06, .1, .05, K0 - .02, .5, Z + .26); k2(.06, .1, .05, K1 + .02, .5, Z + .26); // motor ve fotoseller
    return { g: sabitBake(mergeGeometries(l)!, .42, .12), tekne: sabitBake(mergeGeometries(t)!, .42, .1), m: new THREE.SphereGeometry(.075, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2) };
  }, []);
  useFrame((s, dt) => {
    const o = useS.getState(), c = s.camera.position, ac = gelen.ac || (o.mod === 'yuru' && c.y < 3 && Math.hypot(c.x, c.z - Z) < 5) ? 1 : 0, f = ac - a.current, d = Math.sign(f) * Math.min(Math.abs(f), Math.min(dt, .1) / 3.2), once = a.current; a.current += d;
    const e = a.current * a.current * (3 - 2 * a.current); kanat.current.position.x = -e * (K1 - K0 + .15); gelen.kapi = a.current;
    if (d) lamba.current.emissiveIntensity = Math.sin(ISIK.t.value * 9) > 0 ? 5 : .1; else lamba.current.emissiveIntensity = .08; if (d && Math.floor(once * 12) !== Math.floor(a.current * 12) || (d && (a.current === 0 || a.current === 1))) gl.shadowMap.needsUpdate = true;
  });
  return <>
    <group position={[(K0 + K1) / 2, 0, Z + .34]}><group ref={kanat}><mesh geometry={g} material={malzeme('celik_koyu')} castShadow receiveShadow /></group></group>
    <mesh geometry={tekne} material={malzeme('komsu_gri')} /><mesh geometry={m} position={[K0 - .2, 2.41, Z]}><meshStandardMaterial ref={lamba} color="#ff9a1f" emissive="#ff8a10" roughness={.3} /></mesh>
    <mesh position={[(X0 + K0) / 2 - .02 + .72, .98, Z - .158]} rotation-y={Math.PI}><planeGeometry args={[3.3, .5355]} /><meshBasicMaterial map={logo} transparent polygonOffset polygonOffsetFactor={-2} /></mesh>
  </>;
}
