'use client';
import { useEffect } from 'react';
import { useStore } from '@react-three/fiber';
import { giris, useS, type Kalite } from './store';
import { efekt } from './Efekt';
// Kare döngüsü. Hareket halinde cihazın kaldırdığı en yüksek basamak aranır; kamera durunca aynı sahne ekranın kendi çözünürlüğünde, 30/15 kare ile çizilir (net görüntü, düşük pil).
const TUM: [Kalite, number][] = [['dusuk', .8], ['dusuk', 1], ['orta', 1.25], ['orta', 1.6], ['orta', 2], ['orta', 2.5], ['yuksek', 2.5], ['yuksek', 3]];
export default function Dongu() {
  const depo = useStore(), get = depo.getState;
  useEffect(() => {
    const ekran = Math.min(3, Math.max(1, devicePixelRatio)), alan = () => innerWidth * innerHeight, BASAMAK = TUM.map(([k, d]) => [k, Math.min(d, ekran)] as const).filter(([k, d], i, l) => !i || k !== l[i - 1][0] || d !== l[i - 1][1]), tepe = BASAMAK.length - 1, son1 = (k: Kalite) => BASAMAK.map(q => q[0]).lastIndexOf(k), ilkY = BASAMAK.findIndex(([k]) => k === 'yuksek');
    const q = new URLSearchParams(location.search).get('kalite'), mobil = matchMedia('(pointer: coarse)').matches;
    // telefon: hareket ederken de ekranın ~%83'ü çizilir (düşük çözünürlük hareket bulanıklığı gibi görünüyordu); yetişemeyen cihazda basamak kendiliğinden iner
    let b = q ? { dusuk: son1('dusuk'), orta: BASAMAK.findIndex(([k, d]) => k === 'orta' && d >= Math.min(1.6, ekran)), yuksek: tepe }[q] ?? ilkY : mobil ? son1('orta') : ilkY; const ilk = b;
    let bekleyen = false, cizimde = false, son = performance.now(), ciz = 0, once = 0, id = 0, top = 0, say = 0, iyi = 0, tavan = tepe, kotu = 0, onceki = 0, dur = !!q, bekle = son + 3500, kim = son, net = false, dokun = false; const K = new Float64Array(8);
    // tuval sabit kalır; hareketteyken yalnız sahne daha düşük çözünürlükte çizilip keskinleştirilerek büyütülür
    const tuval = () => Math.min(ekran, Math.max(1, Math.sqrt(6.5e6 / alan())), BASAMAK[b][0] === 'dusuk' ? 1.5 : 9), yuruyen = () => Math.min(BASAMAK[b][1], tuval(), Math.max(1, Math.sqrt(5e6 / alan()))), duran = () => Math.min(tuval(), yuruyen() * 1.75), olcek = () => { efekt.net = net; efekt.olcek = Math.min(1, (net ? duran() : yuruyen()) / tuval()); };
    // Tuval boyutu değişince görüntü silinir. Basamak bu yüzden karenin sonunda değil, bir sonraki karenin başında, çizimden hemen önce değiştirilir (yoksa bir kare simsiyah kalır).
    const uygula = () => { bekleyen = false; net = false; get().setDpr(tuval()); olcek(); const k = BASAMAK[b][0]; if (useS.getState().kalite !== k) useS.getState().set({ kalite: k }); top = say = 0; bekle = performance.now() + 1500; };
    const netlik = (n: boolean) => { if (net === n) return; net = n; olcek(); top = say = 0; bekle = performance.now() + 250; };
    uygula();
    if (location.hash === '#test') (window as unknown as { __r3: typeof get }).__r3 = get;
    const canli = () => { son = performance.now(); }, bas = () => { canli(); dokun = true; }, birak = () => { canli(); dokun = false; };
    const olay = [['pointerdown', bas], ['pointerup', birak], ['pointercancel', birak], ['pointermove', canli], ['wheel', canli], ['keydown', canli], ['keyup', canli], ['resize', () => { canli(); bekleyen = true; }]] as const; olay.forEach(([e, f]) => addEventListener(e, f, { passive: true })); const cikar = useS.subscribe(canli);
    // Pencere/adres çubuğu boyu değişince de aynı anda yeniden çiz
    const boy = depo.subscribe((a, o) => { if ((a.size.width !== o.size.width || a.size.height !== o.size.height) && !cizimde) { cizimde = true; a.advance(performance.now() / 1000); cizimde = false; } });
    // kamera oynadı mı?
    const oynadi = () => { const c = get().camera, y = [c.position.x, c.position.y, c.position.z, c.quaternion.x, c.quaternion.y, c.quaternion.z, c.quaternion.w]; let f = 0; for (let i = 0; i < 7; i++) { f = Math.max(f, Math.abs(y[i] - K[i])); K[i] = y[i]; } return f > 4e-5; };
    const olc = (ms: number) => {
      if (dur || ms > 400) return; top += ms; if (++say < 45) return; const ort = top / say; top = say = 0;
      if (ort > 24) { // yavaş: basamak düş; iki düşüş de işe yaramazsa sınır cihazın kendisindedir (ör. pil tasarrufu)
        kotu = onceki && ort > onceki * .93 ? kotu + 1 : 0; if (kotu >= 2) { b = Math.min(ilk, b + 2); dur = true; bekleyen = true; return; }
        onceki = ort; iyi = 0; if (b > 0) { b = Math.max(0, b - (ort > 48 ? 2 : 1)); tavan = b; bekleyen = true; }
      } else { onceki = 0; kotu = 0; if (ort < 17.8 && b < tavan) { if (++iyi >= 3) { iyi = 0; b++; bekleyen = true; } } else iyi = 0; }
    };
    const f = (t: number) => {
      id = requestAnimationFrame(f); const o = useS.getState(), an = performance.now(), bos = an - son, akt = !net && (bos < 2600 || o.donus || !o.hazir || Math.abs(giris.jx) + Math.abs(giris.jy) > .01);
      if (t - ciz < (akt || dokun ? 10.5 : bos > 9000 ? 62 : 30)) { if (!akt) once = 0; return; } // 120 Hz ekranda 60 kare yeter
      if (net ? dokun || an - kim < 60 : o.hazir && !o.donus && !dokun && an - kim > 160 && an > bekle - 1350 && (BASAMAK[b][0] === 'orta' || duran() > yuruyen() * 1.05)) netlik(!net);
      if (bekleyen) uygula(); ciz = t; cizimde = true; get().advance(t / 1000); cizimde = false; if (oynadi()) { kim = performance.now(); son = kim; }
      if (akt && once && o.hazir && t > bekle) olc(t - once); once = akt ? t : 0;
    };
    id = requestAnimationFrame(f);
    return () => { cancelAnimationFrame(id); olay.forEach(([e, f]) => removeEventListener(e, f)); cikar(); boy(); };
  }, [depo]); // eslint-disable-line
  return null;
}
