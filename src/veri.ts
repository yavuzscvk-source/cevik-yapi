import planJ from '../data/plan.json';
export type P2 = [number, number];
export type Oda = { id: string; daire: 'A' | 'B' | null; ad: string; etiket: number | null; olculen: number; p: P2[] };
export type Kapi = { id: string; tip: string; y: number; r: P2[]; c: P2; u: P2; w: number; t: number; mentese?: string; ac?: P2; sabit?: number };
export const plan = planJ as unknown as {
  odalar: Oda[]; duvar: P2[][][]; engel: P2[][][]; plaka: P2[][][]; kapilar: Kapi[]; pencereler: P2[][]; korkuluk: P2[][]; basamak: P2[][]; basamakIc: P2[]; delik: P2[]; kolon: P2[][];
  daireAlani: { A: P2[]; B: P2[] }; kot: { ilk: number; kat: number; sayi: number; tavan: number; doseme: number }; zeminEngel: P2[][][]; ayakSabit: P2[][]; ayakMob: P2[][]; tablolar: [string, number, number, number, number, number, number, number][]; agaclar: [string, number, number, number, number, number][]; yollar: { d400: [number, number, number][]; sokak: [number, number, number][] }; parkEden: number[][]; lambaU: [number, number, number][]; deniz: number; komsu: number[][]; bahceYolu: { araclar: (number | string)[][]; y: number[][] }; bahce: { x0: number; z0: number; x1: number; z1: number; kapi: [number, number] }; lambaS: [number, number, number][];
};
export type Durum = 'satilik' | 'rezerve' | 'satildi';
export type Daire = { kod: string; kat: number; tip: 'A' | 'B'; durum: Durum; fiyat: string | null; deniz?: boolean };
export type Tip = { ad: string; oda: string; net: number; balkon: number; brut: number | null; cephe: string };
export type Veri = { proje: { ad: string; konum: string; ornekVeri: boolean; whatsapp: string; telefon: string }; tipler: Record<'A' | 'B', Tip>; daireler: Daire[] };
export const DURUM: Record<Durum, string> = { satilik: 'Satılık', rezerve: 'Rezerve', satildi: 'Satıldı' };
export const katKot = (k: number) => (k <= 0 ? 0 : plan.kot.ilk + (k - 1) * plan.kot.kat);
export const katBul = (y: number) => { let b = 0; for (let k = 1; k <= 5; k++) if (Math.abs(katKot(k) - y) < Math.abs(katKot(b) - y)) b = k; return b; };
export const icinde = (x: number, z: number, p: P2[]) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if (b > z !== e > z && x < ((d - a) * (z - b)) / (e - b) + a) c = !c; } return c; };
// plan santimetresi → sahne metresi (model/plan.mjs ile aynı)
export const px = (x: number, z: number): P2 => [(x - 632) / 100, (z - 762) / 100];
const n = (x: number, z: number, bx: number, bz: number) => { const a = px(x, z), b = px(bx, bz); return { x: a[0], z: a[1], yaw: Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])) }; };
// Işınlanma noktaları: konum ve bakış
export const NOKTA: Record<string, { x: number; z: number; yaw: number }> = {
  'A-salon': n(775, 450, 1000, 280), 'A-balkon': n(1135, 560, 1290, 330), 'A-yatak1': n(385, 330, 200, 90), 'A-yatak2': n(520, 340, 620, 120), 'A-antre': n(587, 502, 300, 450), 'A-banyo': n(285, 500, 70, 420),
  'B-salon': n(300, 1015, 180, 1300), 'B-balkon': n(260, 1385, 420, 1540), 'B-yatak': n(600, 875, 830, 1010), 'B-antre': n(342, 847, 472, 972), 'B-banyo': n(285, 850, 60, 900), 'B-balkon2': n(1000, 830, 1060, 960), hol: n(440, 780, 400, 600), otopark: n(700, 200, 420, 500),
};
