// Kullanım: node model/surus-yaz.mjs → iki projenin surus.json dosyası (yol ağı, yarış turları, altınlar). Yollar değişince çalıştırılır.
import fs from 'node:fs'; import { surusYaz } from './surus.mjs';
import * as A from './cevre.mjs'; import { UZAKSERIT } from './saricalar/cevre.mjs'; import { S654, S683, T } from './saricalar/yol.mjs';
const Z = JSON.parse(fs.readFileSync(new URL('./saricalar/yollar.json', import.meta.url))), S = 3240;
const kirp = l => l.flatMap(y => { const o = []; let q = []; for (const p of y.l) { if (Math.max(Math.abs(p[0]), Math.abs(p[1])) < S) q.push(p); else { if (q.length > 1) o.push({ ...y, l: q }); q = []; } } if (q.length > 1) o.push({ ...y, l: q }); return o; });
export const YOL = { 'cevik-yapi': kirp([{ g: 3.2, l: A.YOLEKS.SOKAK }, { g: 9, l: A.YOLEKS.D400 }, ...A.YOLEKS.YOLAG.map(y => ({ g: [2.1, 2.7, 3.4][y.t], l: y.p }))]), saricalar: kirp([{ g: 2.55, l: S654 }, { g: 5, l: S683 }, ...Z.yol.map(y => ({ g: [2, 2.7, 5][y.t], l: y.p })), ...UZAKSERIT.map(y => ({ g: y.e, l: y.l }))]) };
export const DURAK = { 'cevik-yapi': [['Mahalle', [[-190, -65], [-11, -24.5], [640, -260]]], ['Sahil yolu', [[640, -260], [-660, 800]]], ['Tepeler', [[-1025, -835], [-660, 800]]]],
  saricalar: [['Mahalle', [[0, -12], [91, -135], [221, 280], [0, -12]]], ['Göksu', [[0, -12], [-1000, 900], [-2300, 900]].map((q, i) => (i ? T(q) : q))], ['Kale', [[-900, 1100], [-2560, 1850]].map(T)]] };
if (process.argv[1]?.endsWith('surus-yaz.mjs')) {
  surusYaz(YOL['cevik-yapi'], DURAK['cevik-yapi'], [-11, -24.5], 'public/model/surus.json');
  surusYaz(YOL.saricalar, DURAK.saricalar, [0, -12.6], 'public/model/saricalar/surus.json');
}
