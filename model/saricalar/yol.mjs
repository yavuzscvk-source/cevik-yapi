// Sarıcalar yol eksenleri (model koordinatında). Kaynak: önündeki iki sokak vaziyet planından, kalanı harita.json (OSM).
// Yüzeyler: node model/saricalar/yol.mjs GECICI.json && python3 -I model/kaynak/yollar.py GECICI.json model/saricalar/yollar.json
import fs from 'node:fs'; import { pathToFileURL } from 'node:url'; import * as P from './plan.mjs';
export const HR = JSON.parse(fs.readFileSync(new URL('./harita.json', import.meta.url)));
export const TH = 15.5 * Math.PI / 180, T = ([e, g]) => { e += .75; const n = -(g + 3.75); return [e * Math.cos(TH) - n * Math.sin(TH), -(e * Math.sin(TH) + n * Math.cos(TH))]; };
export const S654 = [T([-62, -36]), [-24.3, -13.2], [-17.5, -13.1], [-5, -12.7], [7, -12.2], [14, -11.9], [23, -11], [32, -9.5]], S683 = [T([70, -57]), T([63, -47]), [41, -30], [34, -14], [31.2, -2], [30.7, 8], [28.6, 21], T([12.8, 32.9]), T([-19, 69])];
export const enYakin = ([x, z], l) => { let e = [1e9, 0, 0]; for (let i = 0; i < l.length - 1; i++) { const [a, b] = l[i], dx = l[i + 1][0] - a, dz = l[i + 1][1] - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))), u = Math.hypot(x - a - t * dx, z - b - t * dz); if (u < e[0]) e = [u, a + t * dx, b + t * dz]; } return e; };
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const OZEL = [S654, S683], ham = HR.yol.map(({ t, p }) => ({ t, p: p.map(T) })).filter(y => !OZEL.some(l => y.p.every(p => enYakin(p, l)[0] < 11)));
  { const { bagla, suGec } = await import('../bagla.mjs'), W = [2, 2.7, 3.6], l = ham.map(y => ({ l: y.p, g: W[y.t] })), uz = HR.uzak.map(({ p }) => ({ l: p.map(T), g: 3 })); console.log('bağlanan sokak ucu', bagla(l, [...OZEL.map(q => ({ l: q, g: 4 })), ...uz], HR.bina.map(([x, z, w, d]) => { const q = T([x, z]); return { x: q[0], z: q[1], w, d }; }), (x, z) => Math.hypot(x, z) < 27));
    const K = HR.kanal.map(m => m.map(T)); console.log('eklenen geçit', JSON.stringify(suGec(l, [...OZEL.map(q => ({ l: q, g: 4 })), ...uz], HR.bina.map(([x, z, w, d]) => { const q = T([x, z]); return { x: q[0], z: q[1], w, d }; }), (x, z) => Math.min(60, ...K.map(m => enYakin([x, z], m)[0] - 4.2)), 60))); }
  const { AG } = await import('./ag.mjs'); fs.writeFileSync(process.argv[2], JSON.stringify({ ham, ozel: [{ p: S654, g: 2.55, k: 3.5 }, { p: S683, g: 5, k: 7.3 }], parsel: P.PARSEL.map(P.m), ...AG }));
}
