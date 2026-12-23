import { useMemo } from 'react';
import * as THREE from 'three';
let _t: THREE.Texture | null = null;
/** Logo dokusu (bir kez çizilir, her yerde paylaşılır) */
export const useLogo = () => useMemo(() => { if (_t) return _t; const c = document.createElement('canvas'); c.width = 1294; c.height = 210; const x = new THREE.CanvasTexture(c), i = new Image(); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; i.onload = () => { c.getContext('2d')!.drawImage(i, 0, 0, 1294, 210); x.needsUpdate = true; }; i.src = './logo.svg'; return (_t = x); }, []);
