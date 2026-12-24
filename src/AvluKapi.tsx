'use client';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { giris, useS } from './store';
import { ISIK, malzeme, sabitBake } from './malzeme';
import { avluKapi as K } from './fizik';
// İkinci proje: rampanın bittiği yerde, avlu kotunda yana kayan otomatik kapı (temsilî). Yürüyen kişi yaklaşınca istinat duvarının arkasına kayar, uzaklaşınca kapanır.
const W = K.x1 - K.x0, H = 1.42, Y = -2;
export default function AvluKapi() {
  const kanat = useRef<THREE.Group>(null!), lamba = useRef<THREE.MeshStandardMaterial>(null!), a = useRef(0), gl = useThree(s => s.gl);
  const { g, t } = useMemo(() => {
    const l: THREE.BufferGeometry[] = [], s: THREE.BufferGeometry[] = [], kut = (d: THREE.BufferGeometry[], w: number, h: number, e: number, x: number, y: number, z = 0) => { const q = new THREE.BoxGeometry(w, h, e); q.translate(x, y + h / 2, z); d.push(q); };
    kut(l, W, .12, .06, 0, .05); kut(l, W, .06, .06, 0, H - .06); for (const x of [-W / 2 + .035, -W / 6, W / 6, W / 2 - .035]) kut(l, .06, H - .06, .055, x, .05); for (let i = 0; i < 9; i++) kut(l, W - .1, .09, .022, 0, .22 + i * .125, .004);
    kut(s, .1, H + .1, .16, K.x0 + .06, 0); kut(s, 2 * W + .1, .012, .05, K.x1, .004); kut(s, .1, H + .1, .06, K.x1 + .05, 0, .09); kut(s, .32, .4, .22, K.x1 + .32, 0, .2); // karşılama dikmesi, ray, kılavuz, motor
    return { g: sabitBake(mergeGeometries(l)!, .42, .12), t: sabitBake(mergeGeometries(s)!, .42, .12) };
  }, []);
  useFrame((_, dt) => {
    const o = useS.getState(), yakin = o.mod === 'yuru' && (o.oda === 'onu' || o.oda === 'otopark') && Math.hypot(giris.x - (K.x0 + K.x1) / 2, giris.z - K.z) < 5, f = (yakin ? 1 : 0) - a.current, d = Math.sign(f) * Math.min(Math.abs(f), Math.min(dt, .1) / 2.4), once = a.current; a.current += d; K.ac = a.current;
    const e = a.current * a.current * (3 - 2 * a.current); kanat.current.position.x = (K.x0 + K.x1) / 2 + e * (W - .05); lamba.current.emissiveIntensity = d ? (Math.sin(ISIK.t.value * 9) > 0 ? 5 : .1) : .08;
    if (d && (Math.floor(once * 8) !== Math.floor(a.current * 8) || a.current === 0 || a.current === 1)) gl.shadowMap.needsUpdate = true;
  });
  return <group position={[0, Y, K.z]}><group ref={kanat} position={[(K.x0 + K.x1) / 2, 0, 0]}><mesh geometry={g} material={malzeme('celik_koyu')} castShadow receiveShadow /></group>
    <mesh geometry={t} material={malzeme('celik_koyu')} castShadow receiveShadow /><mesh position={[K.x1 + .05, H + .1, .09]}><sphereGeometry args={[.055, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial ref={lamba} color="#ff9a1f" emissive="#ff8a10" roughness={.3} /></mesh></group>;
}
