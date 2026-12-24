import { useMemo } from 'react';
import * as THREE from 'three';
import { LOGO } from './logo';
let _t: THREE.Texture | null = null;
/** Logo dokusu (bir kez çizilir, her yerde paylaşılır). Küçültme basamakları elle çizilir: uzaktan bakınca ince harfler kalınlaşır, yoksa kırılıp okunmaz oluyor. */
export const useLogo = () => useMemo(() => {
  if (_t) return _t; const [x0, y0, w, h] = LOGO.kutu.split(' ').map(Number), yol = new Path2D(LOGO.yazi), kat: HTMLCanvasElement[] = [];
  for (let W = 2048, H = 332; ; W = Math.max(1, W >> 1), H = Math.max(1, H >> 1)) {
    const c = document.createElement('canvas'), g = c.getContext('2d')!, s = W / w; c.width = W; c.height = H; g.scale(s, H / h); g.translate(-x0, -y0); g.fillStyle = g.strokeStyle = '#101010'; g.lineJoin = 'round'; g.lineWidth = Math.min(7, Math.max(1.4, 1.5 / s)); g.fill(yol, 'evenodd'); g.stroke(yol);
    g.fillStyle = '#e04a29'; g.fillRect(...(LOGO.kare as unknown as [number, number, number, number])); kat.push(c); if (W === 1 && H === 1) break;
  }
  const t = new THREE.CanvasTexture(kat[0]); t.mipmaps = kat as unknown as THREE.Texture['mipmaps']; t.generateMipmaps = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return (_t = t);
}, []);
