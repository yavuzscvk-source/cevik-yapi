// Yol ağı ve bina yerleri. Birim metre, [doğu, güney]; başlangıç noktası bina.
// harita.json: © OpenStreetMap katkıcıları ve Microsoft ML Buildings (ODbL), model/kaynak/harita.py ile çıkarıldı.
// D-400 ekseni ve bina önündeki sokak, kullanıcının gönderdiği harita ve uydu görüntüsünden izlendi. Genişlik ve donanım (lamba, park eden araç, çizgi) temsilîdir.
import fs from 'node:fs'; import { bagla } from './bagla.mjs';
const H = JSON.parse(fs.readFileSync(new URL('./harita.json', import.meta.url)));
export const D400 = [[1080,-980],[946,-723],[780,-450],[640,-260],[519,-141],[375,5],[258,81],[124,156],[1,238],[-92,302],[-197,372],[-261,425],[-331,501],[-436,617],[-512,676],[-559,716],[-660,800],[-772,925],[-1004,1185]];
export const SOKAK = [[-244,-80],[-190,-65],[-133,-50],[-70,-33],[-40,-27],[-11,-24.5],[3,-23],[15,-18.5],[28,-7.5],[39,7],[50,24],[61,43],[76,66],[95,100],[112,136],[120,150]];
const enYakin = ([x, z], l) => { let e = [1e9, 0, 0]; for (let i = 0; i < l.length - 1; i++) { const [a, b] = l[i], dx = l[i + 1][0] - a, dz = l[i + 1][1] - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))), u = Math.hypot(x - a - t * dx, z - b - t * dz); if (u < e[0]) e = [u, a + t * dx, b + t * dz]; } return e; };
/** Mahalle sokakları: bina önündeki sokakla çakışanlar atılır, ona ya da D-400'e varan uçlar eksene bağlanır. t: 0 dar, 1 mahalle, 2 cadde */
export const SOKAKLAR = H.yol.filter(y => y.p.some(p => enYakin(p, SOKAK)[0] > 9)).map(y => ({ t: y.t, p: y.p.map((p, i) => { if (i && i < y.p.length - 1) return p; for (const l of [SOKAK, D400]) { const e = enYakin(p, l); if (e[0] < (l === D400 ? 16 : 12)) return [e[1], e[2]]; } return p; }) }));
/** Bina taban dikdörtgenleri: [doğu, güney, en, boy, açı°, doluluk, cami mi] */
export const BINALAR = H.bina;
console.log('bağlanan sokak ucu', bagla(SOKAKLAR.map(y => ({ l: y.p, g: [2.1, 2.7, 3.4][y.t] })), [{ l: SOKAK, g: 3.2 }, { l: D400, g: 10 }], BINALAR.map(([x, z, w, d]) => ({ x, z, w, d })), (x, z) => Math.hypot(x, z) < 24));
