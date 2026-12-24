// Bu dosya telefonda plan inmeden yüklenir (app/Istemci.tsx): veri.ts'e bağlı hiçbir modülü doğrudan içe aktarma (model/acilis.test.mjs)
import { create } from 'zustand';
import type { Veri } from './veri';
export type Zaman = 'dogum' | 'acik' | 'gunduz' | 'sis' | 'yagmur' | 'firtina' | 'batim' | 'gece';
export type Kalite = 'yuksek' | 'orta' | 'dusuk';
export type Guc = 'serin' | 'denge' | 'tam';
type S = {
  veri: Veri | null; mod: 'dis' | 'yuru' | 'uc' | 'sur'; kat: number | null; daire: string | null; mobilya: boolean; zaman: Zaman; donus: boolean; kalite: Kalite; guc: Guc; hazir: boolean; ara: boolean; uzakta: boolean; kon: 'kol' | 'ok';
  oda: string | null; yuruKat: number; lift: boolean; panel: boolean; kars: string[]; kamera: { tip: 'genel' | 'kat' | 'ust'; n: number };
  isinla: { x: number; z: number; yaw: number; kat: number; n: number } | null;
  set: (p: Partial<S>) => void; katSec: (k: number | null) => void; daireSec: (k: string | null) => void; gir: (oda: string, kat: number) => void; ucus: () => void; surus: () => void; cik: () => void; bak: (t: 'genel' | 'kat' | 'ust') => void;
};
let say = 0;
export const useS = create<S>((set, get) => ({
  veri: null, mod: 'dis', kat: null, daire: null, mobilya: true, zaman: 'gunduz', donus: false, kalite: 'yuksek', guc: 'denge', hazir: false, ara: false, uzakta: false, kon: 'kol', oda: null, yuruKat: 0, lift: false, panel: false, kars: [], kamera: { tip: 'genel', n: 0 }, isinla: null,
  set: p => set(p),
  katSec: k => set({ kat: k, daire: null, mod: 'dis', donus: false, kamera: { tip: k === null ? 'genel' : 'kat', n: ++say } }),
  daireSec: kod => { const d = get().veri?.daireler.find(q => q.kod === kod); if (!d) return set({ daire: null }); const once = get().kat; set({ daire: kod, kat: d.kat, mod: 'dis', donus: false, kamera: { tip: 'kat', n: once === d.kat ? get().kamera.n : ++say } }); },
  gir: (oda, kat) => import('./veri').then(({ nokta }) => { const p = nokta(oda, kat); if (p) set({ mod: 'yuru', kat: null, donus: false, panel: false, yuruKat: kat, isinla: { ...p, kat, n: ++say } }); }),
  ucus: () => set({ mod: 'uc', kat: null, daire: null, donus: false, panel: false, lift: false, oda: null, yuruKat: 0 }),
  surus: () => set({ mod: 'sur', kat: null, daire: null, donus: false, panel: false, lift: false, oda: null, yuruKat: 0 }),
  cik: () => { const k = get().oda === 'onu' ? 0 : get().yuruKat; set({ mod: 'dis', kat: k || null, lift: false, oda: null, kamera: { tip: k ? 'kat' : 'genel', n: ++say } }); },
  bak: t => set({ mod: 'dis', kamera: { tip: t, n: ++say }, donus: false, ...(t === 'kat' ? {} : { kat: null, daire: null }) }),
}));
// kare hızında okunan girişler (React dışı)
// jx/jy: yürüme kolu, bx/by: parmağın ya da farenin kaydırdığı piksel, dokun: dokunulan nokta (ekran, -1..1)
// jz: uçuşta yüksel/alçal; hedef: uçuşta gidilecek nokta (x, y, z, bakılan x, y, z); yuk/hiz: uçuş göstergesi
/** Bakış ayarı (telefonda saklanır): hız 0 yavaş, 1 normal, 2 hızlı; ters: görüntü parmağı izler */
const bakisOku = () => { try { const [h, t] = (localStorage.getItem('bakis') ?? '1,0').split(','); return { hiz: +h || 0, ters: t === '1' }; } catch { return { hiz: 1, ters: false }; } };
export const bakis = bakisOku();
export const bakisYaz = (d: Partial<typeof bakis>) => { Object.assign(bakis, d); try { localStorage.setItem('bakis', `${bakis.hiz},${bakis.ters ? 1 : 0}`); } catch { /* yok say */ } };
export const giris = { jz: 0, hedef: null as number[] | null, git: null as { x: number; z: number; yaw: number; yoksa: () => void } | null, yurudu: false, oto: false, yuk: 0, jx: 0, jy: 0, bx: 0, by: 0, surukle: false, dokun: null as [number, number] | null, x: 0, z: 0, yaw: 0 };
