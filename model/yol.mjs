// Susanoğlu yol eksenleri (plan ekseninde) → yüzeyler:
// node model/yol.mjs GECICI.json && python3 -I model/kaynak/yollar.py GECICI.json model/yollar.json
import fs from 'node:fs'; import * as THREE from 'three'; import { YOLEKS, AG } from './cevre.mjs';
const { SOKAK, D400, YOLAG } = YOLEKS, sik = (l, st) => { const c = new THREE.CatmullRomCurve3(l.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'); return c.getSpacedPoints(Math.round(c.getLength() / st)).map(p => [p.x, p.z]); };
fs.writeFileSync(process.argv[2], JSON.stringify({ ham: YOLAG, ozel: [{ p: sik(SOKAK, 1.5), g: 3.2, k: 5 }], ana: sik(D400, 5), en: [2.1, 2.7, 3.4], ka: [0, 1.35, 1.35], uzak: 1e9, X: AG.X, Z: AG.Z }));
