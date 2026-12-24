import { IKI, MODEL } from './veri';
import type { Araba } from './surus';
/** Sürüş oyununun kare hızında okunan durumu (React dışı) */
export type Tur = { ad: string; boy: number; p: [number, number][]; b: [number, number]; yon: number };
export type SurusVeri = { bas: [number, number]; n: number[]; k: number[]; tur: Tur[]; altin: number[] };
const AD = 'surus-' + (IKI ? 'saricalar' : 'cevik-yapi');
const oku = () => { try { const v = JSON.parse(localStorage.getItem(AD) ?? '{}'); return { altin: new Set<number>(v.altin ?? []), rekor: (v.rekor ?? {}) as Record<string, number>, tip: +(v.tip ?? (IKI ? 1 : 3)) || 0, renk: +(v.renk ?? 0) || 0, ses: v.ses !== false, kam: +(v.kam ?? 0) || 0, kon: (v.kon === 'ok' ? 'ok' : 'kol') as 'kol' | 'ok', has: +(v.has ?? 1) }; } catch { return { altin: new Set<number>(), rekor: {} as Record<string, number>, tip: 1, renk: 0, ses: true, kam: 0, kon: 'kol' as 'kol' | 'ok', has: 1 }; } };
export const kayit = oku();
export const yaz = () => { try { localStorage.setItem(AD, JSON.stringify({ ...kayit, altin: [...kayit.altin] })); } catch { /* gizli sekme */ } };
export const RENKLER = ['#f4f4f2', '#0b0c0e', '#8e1418', '#173a63', '#8b9094', '#c9a227'];
export const oyun = {
  q: null as Araba | null, hazir: false, gaz: 0, dir: 0, el: false, korna: false, fren: false,
  diger: [] as number[], veri: null as SurusVeri | null,
  yaris: null as null | { i: number; sira: number; t: number; say: number; bitti: number; yeni: boolean },
  istek: null as null | { tur?: number; don?: boolean; git?: [number, number] }, mesaj: '', mesajT: 0,
};
export const soyle = (m: string) => { oyun.mesaj = m; oyun.mesajT = performance.now(); };
let ind: Promise<SurusVeri> | null = null;
export const veriAl = () => (ind ??= fetch(MODEL + 'surus.json').then(r => { if (!r.ok) throw new Error('surus'); return r.json(); }).then((v: SurusVeri) => (oyun.veri = v)).catch(e => { ind = null; throw e; }));
/** Verilen noktaya en yakın yol kenarı: sağ şeritte bir yer ve yön */
export function yolda(v: SurusVeri, x: number, z: number, yon?: number) {
  let e = 1e18, o = { x, z, a: 0 }; for (let i = 0; i < v.k.length; i += 3) { const a = v.k[i] * 2, b = v.k[i + 1] * 2, g = v.k[i + 2], ax = v.n[a], az = v.n[a + 1], dx = v.n[b] - ax, dz = v.n[b + 1] - az, l = dx * dx + dz * dz; if (l < 9) continue; const t = Math.max(.1, Math.min(.9, ((x - ax) * dx + (z - az) * dz) / l)), u = (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2; if (u < e) { e = u; let h = Math.atan2(-dz, dx); if (yon !== undefined && Math.cos(h - yon) < 0) h += Math.PI; const s = g > 8 ? 5.5 : g > 4 ? 2.2 : g > 2.6 ? 1.1 : 0; o = { x: ax + dx * t + Math.sin(h) * s, z: az + dz * t + Math.cos(h) * s, a: h }; } } return o;
}
