'use client';
import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { giris, useS, type Kalite } from './store';
// Kare döngüsü: hareket varken tam hız, dururken 30/15 kare (pil ve ısı). Hareket halinde ölçülen kare süresine göre kalite basamağı değişir.
const BASAMAK: [Kalite, number][] = [['dusuk', .8], ['dusuk', 1], ['orta', 1.2], ['orta', 1.5], ['yuksek', 1.5], ['yuksek', 2]];
export default function Dongu() {
  const get = useThree(s => s.get);
  useEffect(() => {
    let son = performance.now(), ciz = 0, once = 0, id = 0, top = 0, say = 0, iyi = 0, tavan = 5, kotu = 0, onceki = 0, dur = false, bekle = performance.now() + 3500;
    const q = new URLSearchParams(location.search).get('kalite'), mobil = matchMedia('(pointer: coarse)').matches; let b = q ? { dusuk: 1, orta: 3, yuksek: 5 }[q] ?? 4 : mobil ? 3 : 4; const ilk = b; if (q) dur = true;
    const uygula = () => { const [k, d] = BASAMAK[b]; get().setDpr(Math.min(d, Math.max(1, devicePixelRatio), b < 1 ? .8 : 9)); if (useS.getState().kalite !== k) useS.getState().set({ kalite: k }); top = say = 0; bekle = performance.now() + 1500; };
    uygula();
    if (location.hash === '#test') (window as unknown as { __r3: typeof get }).__r3 = get;
    const canli = () => { son = performance.now(); }, olay = ['pointerdown', 'pointermove', 'wheel', 'keydown', 'keyup', 'resize'] as const; olay.forEach(e => addEventListener(e, canli, { passive: true })); const cikar = useS.subscribe(canli);
    const olc = (ms: number) => {
      if (dur || ms > 400) return; top += ms; if (++say < 45) return; const ort = top / say; top = say = 0;
      if (ort > 24) { // yavaş: basamak düş; iki düşüş de işe yaramazsa sınır cihazın kendisindedir (ör. pil tasarrufu)
        kotu = onceki && ort > onceki * .93 ? kotu + 1 : 0; if (kotu >= 2) { b = Math.min(ilk, b + 2); dur = true; return uygula(); }
        onceki = ort; iyi = 0; if (b > 0) { b = Math.max(0, b - (ort > 48 ? 2 : 1)); tavan = b; uygula(); }
      } else { onceki = 0; kotu = 0; if (ort < 17.8 && b < tavan) { if (++iyi >= 4) { iyi = 0; b++; uygula(); } } else iyi = 0; }
    };
    const f = (t: number) => {
      id = requestAnimationFrame(f); const o = useS.getState(), bos = performance.now() - son, akt = bos < 2600 || o.donus || !o.hazir || Math.abs(giris.jx) + Math.abs(giris.jy) > .01;
      if (!akt && t - ciz < (bos > 9000 ? 62 : 30)) { once = 0; return; }
      ciz = t; get().advance(t / 1000); if (akt && once && o.hazir && t > bekle) olc(t - once); once = akt ? t : 0;
    };
    id = requestAnimationFrame(f);
    return () => { cancelAnimationFrame(id); olay.forEach(e => removeEventListener(e, canli)); cikar(); };
  }, [get]);
  return null;
}
