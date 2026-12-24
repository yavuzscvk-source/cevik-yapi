'use client';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { giris, useS } from './store';
import { IKI, katKot, px } from './veri';
import { AC, SIK } from './malzeme';
const p = (x: number, z: number, dz: number, g: number) => { const q = px(x, z); return [q[0], q[1] + dz, g] as const; };
// Oda → gerçek yansıma veren ayna: konum, yön (1: +z'ye bakar), en, boy, alt kot
const AYNA: Record<string, { k: readonly [number, number, number]; w: number; h: number; y: number }> = { 'A-banyo': { k: p(258, 409, -.208, 0), w: .61, h: .8, y: 1.12 }, 'B-banyo': { k: p(236, 951, .208, Math.PI), w: .61, h: .8, y: 1.12 }, 'B-yatak': { k: p(800, 796, .027, 0), w: .7, h: 1, y: 1.05 } };
const kur = (m: Reflector) => { const f = m.material as THREE.ShaderMaterial; f.fragmentShader = f.fragmentShader.replace('void main() {', AC + '\nvoid main() {').replace('blendOverlay( base.rgb, color )', 'ac( base.rgb ) * vec3( .86, .89, .88 )').replace('#include <colorspace_fragment>', '#include <colorspace_fragment>\n' + SIK); return m; };
/** Aynanın programı açılışta derlensin diye boş bir örnek (Sahne.tsx Isinma). */
export const aynaMalzemesi = () => kur(new Reflector(new THREE.PlaneGeometry(.01, .01), { textureWidth: 4, textureHeight: 4 })).material as THREE.Material;
export function Aynalar() {
  const { oda, yuruKat, mod, kalite, mobilya } = useS() , a = !IKI && mod === 'yuru' && oda && kalite !== 'dusuk' && (oda !== 'B-yatak' || mobilya) ? AYNA[oda] : undefined;
  const r = useMemo(() => { if (!a) return null; const n = kalite === 'yuksek' ? 1024 : 640, m = new Reflector(new THREE.PlaneGeometry(a.w - .01, a.h - .01), { textureWidth: n, textureHeight: Math.round(n * a.h / a.w), color: 0x7b7f80, multisample: 2, clipBias: .002 }); kur(m); m.position.set(a.k[0], katKot(yuruKat) + a.y + a.h / 2, a.k[1]); m.rotation.y = a.k[2]; return m; }, [a, yuruKat, kalite]);
  useEffect(() => () => { r?.geometry.dispose(); r?.dispose(); }, [r]);
  // yalnız ayna önündeyken çizilir
  useFrame(() => { if (r) r.visible = Math.cos(r.rotation.y) * (giris.z - r.position.z) > .05; });
  return r ? <primitive object={r} /> : null;
}
