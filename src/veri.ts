import { proje } from './proje';
export type P2 = [number, number];
export type Oda = { id: string; daire: string | null; giris?: number | null; ad: string; etiket: number | null; olculen: number; temsili?: number; p: P2[] };
export type Kapi = { id: string; tip: string; y: number; r: P2[]; c: P2; u: P2; w: number; t: number; mentese?: string; ac?: P2; sabit?: number };
/** Bir katın planı */
export type KatPlan = { odalar: Oda[]; duvar: P2[][][]; engel: P2[][][]; kapilar: Kapi[]; pencereler: P2[][]; korkuluk: P2[][]; ayakSabit: P2[][]; ayakMob: P2[][]; sinir?: P2[][] };
export type Merdiven = { alt: number; ust: number; delik: P2[]; basamak: P2[][]; ic: P2[] };
type Ortak = { kot: { ilk: number; kat: number; sayi: number; tavan: number; doseme: number }; daireAlani: Record<string, P2[] | { kat: number; p: P2[] }>; tablolar: [string, number, number, number, number, number, number, number][]; agaclar: [string, number, number, number, number, number][]; yollar: { d400: [number, number, number][]; sokak: [number, number, number][]; yan?: number; akan?: number }; parkEden: number[][]; lambaU: [number, number, number][]; deniz: number; komsu: number[][]; lambaS: [number, number, number][] };
/** Birinci proje: tek kat planı, 5 katta aynı; altta otopark */
export type Plan1 = Ortak & KatPlan & { plaka: P2[][][]; basamak: P2[][]; basamakIc: P2[]; delik: P2[]; kolon: P2[][]; zeminEngel: P2[][][]; bahceYolu: { araclar: (number | string)[][]; y: number[][] }; bahce: { x0: number; z0: number; x1: number; z1: number; kapi: [number, number] } };
type Plan2 = Ortak & { katlar: KatPlan[]; katAd: (([string | null, string | null]) | null)[]; merdiven: Merdiven[]; tabela: [number, number, number] };
export const IKI = proje.id === 'saricalar';
export const plan = proje.plan as Plan1, plan2 = proje.plan as Plan2, ortak = proje.plan as Ortak;
export const MODEL = IKI ? './model/saricalar/' : './model/', DOKU = IKI ? 'saricalar/' : '';
export type Durum = 'satilik' | 'rezerve' | 'satildi';
/** kat: döşeme düzeni (ikinci projede iki giriş aynı düzeni paylaşır), katAd: o girişteki adı */
export type Daire = { kod: string; kat: number; tip: string; durum: Durum; fiyat: string | null; deniz?: boolean; giris?: number; no?: number; katAd?: string };
export type Tip = { ad: string; oda: string; net: number; balkon: number; brut: number | null; cephe: string; temsili?: boolean };
export type Veri = { proje: { ad: string; konum: string; ornekVeri: boolean; whatsapp: string; telefon: string }; tipler: Record<string, Tip>; daireler: Daire[] };
export const DURUM: Record<Durum, string> = { satilik: 'Satılık', rezerve: 'Rezerve', satildi: 'Satıldı' };
/** En alt düzey: birinci projede 0 (otopark), ikincide 1 (bodrum) */
export const ALT = IKI ? 1 : 0, UST = 5;
export const katKot = (k: number) => (k <= 0 ? 0 : ortak.kot.ilk + (k - 1) * ortak.kot.kat);
export const katBul = (y: number) => { let b = ALT; for (let k = 1; k <= UST; k++) if (Math.abs(katKot(k) - y) < Math.abs(katKot(b) - y)) b = k; return b; };
export const katPlani = (k: number): KatPlan => (IKI ? plan2.katlar[Math.max(1, k) - 1] : plan);
export const MERDIVEN: Merdiven[] = IKI ? plan2.merdiven : [{ alt: 0, ust: 5, delik: plan.delik, basamak: plan.basamak, ic: plan.basamakIc }];
export const icinde = (x: number, z: number, p: P2[]) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if (b > z !== e > z && x < ((d - a) * (z - b)) / (e - b) + a) c = !c; } return c; };
/** Dairenin plandaki anahtarı (birinci projede tip, ikincide daire kodu) ve seçim alanı */
export const anahtar = (d: Daire) => (IKI ? d.kod : d.tip);
export const alani = (d: Daire): P2[] => { const a = ortak.daireAlani[anahtar(d)]; return Array.isArray(a) ? a : a.p; };
/** Açık havadaki yer mi? (balkon, teras, giriş yolu) */
export const disarida = (oda: string | null) => !!oda && /balkon|teras|otopark|yol|onu/.test(oda);
/** İki girişten hangisi: dilatasyon x = −0,3 */
export const girisi = (x: number) => (IKI && x > -.3 ? 2 : 1);
export const katAdi = (k: number, x = 0) => (IKI ? plan2.katAd[k]?.[girisi(x) - 1] ?? `${k}. düzey` : k ? `${k}. kat` : 'Otopark');
// plan santimetresi → sahne metresi (model/plan.mjs ile aynı)
export const px = (x: number, z: number): P2 => [(x - 632) / 100, (z - 762) / 100];
/** Asansörler: önünde beklenen yer, duvarın dışa bakan yönü, uğradığı katlar */
export const ASANSOR: { p: P2; n: P2; katlar: number[]; giris: number }[] = IKI
  ? [1, 2].map(g => { const c = plan2.katlar[2].kapilar.find(k => k.id === 'asansor' + g)!.c; return { p: [c[0], c[1] - .55] as P2, n: [0, -1] as P2, katlar: g === 1 ? [1, 2, 3, 4, 5] : [2, 3, 4, 5], giris: g }; })
  : [{ p: [plan.kapilar.find(k => k.id === 'asansor')!.c[0] - .4, plan.kapilar.find(k => k.id === 'asansor')!.c[1]], n: [-1, 0], katlar: [0, 1, 2, 3, 4, 5], giris: 1 }];
type Nokta = { x: number; z: number; yaw: number };
const n = (x: number, z: number, bx: number, bz: number) => { const a = px(x, z), b = px(bx, bz); return { x: a[0], z: a[1], yaw: Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])) }; };
/** Bir katta asansörden yürünerek varılan yerler; src/fizik.ts doldurur (o bu dosyayı içe aktardığı için tersi olmaz) */
let erisim: (kat: number) => ((x: number, z: number) => boolean) | null = () => null;
export const erisimAl = (f: typeof erisim) => { erisim = f; };
/** Eşyaya ve duvara değmeyen, odayı boydan boya gören duruş noktası */
function durus(o: Oda, k: KatPlan, kat: number): Nokta {
  const p = o.p, S: number[][] = []; for (const q of [p, ...k.ayakSabit, ...k.ayakMob]) q.forEach((a, i) => { const b = q[(i + 1) % q.length]; S.push([a[0], a[1], b[0], b[1]]); });
  const uz = (x: number, z: number, s: number[]) => { const dx = s[2] - s[0], dz = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - s[0] - t * dx, z - s[1] - t * dz); }, engel = [...k.ayakSabit, ...k.ayakMob], KP = k.kapilar.filter(d => d.ac).map(d => { const y = d.mentese![1] === '+' ? 1 : -1, u = d.mentese![0] === 'x' ? [1, 0] : [0, 1], hx = d.c[0] + u[0] * y * d.w / 2, hz = d.c[1] + u[1] * y * d.w / 2; return [hx, hz, hx + d.ac![0] * d.w, hz + d.ac![1] * d.w]; });
  const xs = p.map(q => q[0]), zs = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs); 
  const acik = erisim(kat), bir = !!acik && (() => { for (let x = x0; x < x1; x += .15) for (let z = z0; z < z1; z += .15) if (icinde(x, z, p) && acik(x, z)) return true; return false; })(), kapali = (x: number, z: number) => bir && !acik!(x, z); // kapıdan yürünerek varılamayan köşeye (yatakla dolap arası) kimse bırakılmaz
  let en = { s: -1, x: (x0 + x1) / 2, z: (z0 + z1) / 2, yaw: 0 };
  for (let i = 1; i < 14; i++) for (let j = 1; j < 14; j++) { const x = x0 + (x1 - x0) * i / 14, z = z0 + (z1 - z0) * j / 14; if (kapali(x, z) || !icinde(x, z, p) || engel.some(e => icinde(x, z, e)) || KP.some(s => uz(x, z, s) < .7)) continue; const pay = Math.min(...S.map(s => uz(x, z, s))); if (pay < .26) continue;
    for (let a = 0; a < 16; a++) { const y = a / 16 * Math.PI * 2, dx = -Math.sin(y), dz = -Math.cos(y); let L = 0; while (L < 12 && icinde(x + dx * (L + .2), z + dz * (L + .2), p)) L += .2; let g = 0, dar = 9; for (const e of [-.62, -.3, .3, .62]) { const ex = -Math.sin(y + e), ez = -Math.cos(y + e); let q = 0; while (q < 12 && icinde(x + ex * (q + .3), z + ez * (q + .3), p)) q += .3; g += q; dar = Math.min(dar, q); } const s = Math.min(L, 6) + g * .2 + Math.min(dar, 2.4) * 1.6 + Math.min(pay, .5) * 1.5; if (s > en.s) en = { s, x, z, yaw: y }; } }
  return { x: en.x, z: en.z, yaw: en.yaw };
}
// Işınlanma noktaları: konum ve bakış
export const NOKTA: Record<string, Nokta> = IKI ? {} : {
  'A-salon': n(775, 450, 1000, 280), 'A-balkon': n(1135, 560, 1290, 330), 'A-yatak1': n(385, 330, 200, 90), 'A-yatak2': n(520, 340, 620, 120), 'A-antre': n(588, 440, 330, 465), 'A-banyo': n(285, 500, 70, 420),
  'B-salon': n(300, 1015, 180, 1300), 'B-balkon': n(260, 1385, 420, 1540), 'B-yatak': n(600, 875, 830, 1010), 'B-antre': n(345, 850, 500, 915), 'B-banyo': n(285, 850, 60, 900), 'B-balkon2': n(1000, 830, 1060, 960), hol: n(440, 780, 400, 600), otopark: n(700, 200, 420, 500),
};
/** Odanın duruş noktası; ikinci projede ilk istendiğinde hesaplanır */
export const nokta = (id: string, kat: number): Nokta | null => { const a = IKI ? kat + id : id; if (NOKTA[a]) return NOKTA[a]; if (!IKI) return null; const k = katPlani(kat), o = k.odalar.find(q => q.id === id); return o && !id.startsWith('asansor') ? (NOKTA[a] = durus(o, k, kat)) : null; };
/** Dairenin gezmeye başlanan odası */
export const ilkOda = (d: Daire) => (IKI && d.kod === 'D' ? 'D-dukkan' : anahtar(d) + '-salon');
/** Yağmurun girmediği hacimler: taban çokgeni ve üst kot */
export const ORTU: { p: P2[]; y: number }[] = IKI ? [{ p: [[-17.8, -4.2], [-13.9, -4.2], [-13.9, -5.6], [-9.1, -5.6], [-4.4, -5.6], [-4.4, -4.1], [-.3, -4.1], [-.3, 4.4], [-17.8, 4.4]], y: 9.95 }, { p: [[-.3, -5.1], [19.3, -5], [19.3, 4.4], [-.3, 4.4]], y: 13 }] : [{ p: plan.plaka[0][0], y: 18.2 }];
