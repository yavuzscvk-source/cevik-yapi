'use client';
import { useEffect } from 'react';
import { useStore } from '@react-three/fiber';
import { giris, useS, type Guc, type Kalite } from './store';
import { TEST } from './proje';
import { efekt } from './Efekt';
// Kare döngüsü. Hareket halinde cihazın kaldırdığı en yüksek basamak aranır; kamera durunca aynı sahne ekranın kendi çözünürlüğünde, kare sayısı giderek azaltılarak çizilir (net görüntü, serin telefon).
// Görüntü ayarı (guc): serin = hareketteyken 30 kare ve küçük çizim; denge = telefonda “yüksek”e kendiliğinden çıkılmaz, uzun süre gezilirse hareketteki çözünürlük biraz iner; tam = bütün ayrıntı açık; telefonda hareket ederken çözünürlük en çok 2,2 olur ve ısındıkça iner (3 kat çözünürlük iPhone 16 Pro Max'i bile ısıtıp kastırıyordu). Üçünde de duran görüntü tam çözünürlüktedir.
const TUM: [Kalite, number][] = [['dusuk', .8], ['dusuk', 1], ['orta', 1.25], ['orta', 1.6], ['orta', 2], ['orta', 2.5], ['yuksek', 2.5], ['yuksek', 3]];
export default function Dongu() {
  const depo = useStore(), get = depo.getState;
  useEffect(() => {
    const ekran = Math.min(3, Math.max(1, devicePixelRatio)), alan = () => innerWidth * innerHeight, BASAMAK = TUM.map(([k, d]) => [k, Math.min(d, ekran)] as const).filter(([k, d], i, l) => !i || k !== l[i - 1][0] || d !== l[i - 1][1]), tepe = BASAMAK.length - 1, son1 = (k: Kalite) => BASAMAK.map(q => q[0]).lastIndexOf(k), ilkY = BASAMAK.findIndex(([k]) => k === 'yuksek');
    const q = new URLSearchParams(location.search).get('kalite'), mobil = matchMedia('(pointer: coarse)').matches;
    // telefon: hareket ederken de ekranın ~%83'ü çizilir (düşük çözünürlük hareket bulanıklığı gibi görünüyordu); yetişemeyen cihazda basamak kendiliğinden iner
    let b = q ? { dusuk: son1('dusuk'), orta: BASAMAK.findIndex(([k, d]) => k === 'orta' && d >= Math.min(1.6, ekran)), yuksek: tepe }[q] ?? ilkY : 0, ilk = 0, guc: Guc = 'denge'; const sec = (g: Guc) => { guc = g; ilk = b = g === 'serin' ? BASAMAK.reduce((a, [k, d], i) => (k === 'orta' && d <= 1.6 ? i : a), 0) : g === 'denge' && mobil ? son1('orta') : ilkY; tavan = g === 'tam' || (g === 'denge' && !mobil) ? tepe : b; kotu = onceki = iyi = isi = 0; dur = false; bekleyen = true; };
    let bekleyen = false, cizimde = false, son = performance.now(), ciz = 0, once = 0, id = 0, top = 0, say = 0, iyi = 0, tavan = tepe, isi = 0, kotu = 0, onceki = 0, dur = !!q, bekle = son + 3500, kim = son, net = false, dokun = false, yavas = false, saat: ReturnType<typeof setTimeout> | 0 = 0, uyku = 0; const K = new Float64Array(8);
    // tuval sabit kalır; hareketteyken yalnız sahne daha düşük çözünürlükte çizilip keskinleştirilerek büyütülür
    const tuval = () => Math.min(ekran, Math.max(1, Math.sqrt(6.5e6 / alan())), BASAMAK[b][0] === 'dusuk' ? 2 : 9), yuruyen = () => Math.min((mobil && guc === 'tam' ? Math.min(useS.getState().mod === 'sur' ? 1.8 : 2.2, BASAMAK[b][1]) : BASAMAK[b][1]) * (mobil && !q && guc !== 'serin' ? (isi > 75 && guc === 'tam' ? .68 : isi > 50 ? .76 : isi > 25 ? .82 : isi > 8 ? .88 : .94) : 1), tuval(), Math.max(1, Math.sqrt(5e6 / alan()))), duran = () => Math.min(tuval(), Math.max(2.6, BASAMAK[b][1] * 1.75)), olcek = () => { efekt.net = net; efekt.olcek = Math.min(1, (net ? duran() : yuruyen()) / tuval()); };
    // Tuval boyutu değişince görüntü silinir. Basamak bu yüzden karenin sonunda değil, bir sonraki karenin başında, çizimden hemen önce değiştirilir (yoksa bir kare simsiyah kalır).
    const uygula = () => { bekleyen = false; net = false; get().setDpr(tuval()); olcek(); const k = BASAMAK[b][0]; if (useS.getState().kalite !== k) useS.getState().set({ kalite: k }); top = say = 0; bekle = performance.now() + 1500; };
    const netlik = (n: boolean) => { if (net === n) return; net = n; olcek(); top = say = 0; bekle = performance.now() + 250; };
    if (!q) { let g: string | null = null; try { g = localStorage.getItem('guc'); } catch { /* gizli sekme */ } sec(g === 'serin' || g === 'tam' ? g : 'denge'); useS.getState().set({ guc }); }
    uygula();
    if (TEST()) (window as unknown as { __r3: typeof get }).__r3 = get;
    const canli = () => { son = performance.now(); if (saat) { clearTimeout(saat); saat = 0; id = requestAnimationFrame(f); } }, bas = () => { canli(); dokun = true; }, birak = () => { canli(); dokun = false; };
    const olay = [['pointerdown', bas], ['pointerup', birak], ['pointercancel', birak], ['pointermove', canli], ['wheel', canli], ['keydown', canli], ['keyup', canli], ['resize', () => { canli(); bekleyen = true; }]] as const; olay.forEach(([e, f]) => addEventListener(e, f, { passive: true })); const cikar = useS.subscribe(s => { canli(); if (!q && s.guc !== guc) { sec(s.guc); try { localStorage.setItem('guc', s.guc); } catch { /* gizli sekme */ } } });
    // Pencere/adres çubuğu boyu değişince de aynı anda yeniden çiz
    const boy = depo.subscribe((a, o) => { if ((a.size.width !== o.size.width || a.size.height !== o.size.height) && !cizimde) { cizimde = true; a.advance(performance.now() / 1000); cizimde = false; } });
    // kamera oynadı mı?
    const oynadi = () => { const c = get().camera, y = [c.position.x, c.position.y, c.position.z, c.quaternion.x, c.quaternion.y, c.quaternion.z, c.quaternion.w]; let f = 0; for (let i = 0; i < 7; i++) { f = Math.max(f, Math.abs(y[i] - K[i])); K[i] = y[i]; } return f > 4e-5; };
    const olc = (ms: number) => {
      if (dur || ms > 400) return; top += ms; if (++say < 45) return; const ort = top / say; top = say = 0;
      if (ort > (guc === 'serin' || yavas ? 42 : 21)) { // yavaş: basamak düş; iki düşüş de işe yaramazsa sınır cihazın kendisindedir (ör. pil tasarrufu)
        kotu = onceki && ort > onceki * .93 ? kotu + 1 : 0; if (kotu >= 2) { b = Math.min(ilk, b + 2); dur = true; bekleyen = true; return; }
        onceki = ort; iyi = 0; if (b > 0) { b = Math.max(0, b - (ort > 48 ? 2 : 1)); tavan = b; bekleyen = true; }
      } else { onceki = 0; kotu = 0; if (guc !== 'serin' && !yavas && ort < 17.8 && b < tavan) { if (++iyi >= 3) { iyi = 0; b++; bekleyen = true; } } else iyi = 0; }
    };
    // Seyrek çizilirken ekran her tazelendiğinde boşuna uyanılmaz: sıradaki kareye kadar uyunur, dokununca hemen uyanılır (canli)
    const f = (t: number) => { uyku = 0; kare(t); if (uyku > 60) saat = setTimeout(() => { saat = 0; id = requestAnimationFrame(f); }, uyku - 18); else id = requestAnimationFrame(f); };
    const kare = (t: number) => {
      const o = useS.getState(), an = performance.now(), bos = an - son, akt = !net && (bos < 2600 || o.donus || Math.abs(giris.jx) + Math.abs(giris.jy) + Math.abs(giris.jz) > .01 || !!giris.hedef || giris.oto);
      // 120 Hz ekranda 60 kare yeter; kendi kendine dönerken telefonda 30. Kamera dururken kıpırdayan tek şey trafik, deniz ve yağmurdur: önce 24, sonra 12, uzun süre dokunulmazsa 2 kare; daire içinde daha da az. Telefonda 16 → 10 → 5 → 2 kare (2 / 6 / 15 sn). Telefonda aralıksız ~50 sn gezilirse hareket de 30 kareye iner, soğuyunca 60'a döner; araba sürerken 60 kare korunur, ısındıkça çözünürlük iner.
      const ic = o.mod === 'yuru' && o.yuruKat > 0, ak = guc === 'serin' || (yavas = mobil && guc === 'denge' && isi > (yavas ? 30 : 50) && o.mod !== 'sur') ? 29 : 10.5, ara = dokun ? ak : akt ? (mobil && o.donus && bos > 400 ? 29 : ak) : guc === 'tam' && !mobil ? 30 : guc === 'denge' && !mobil ? (bos > 45000 ? 490 : bos > 12000 ? (ic ? 240 : 80) : ic ? 95 : 39) : bos > 15000 ? 490 : bos > 6000 ? (ic ? 490 : 200) : bos > 2000 ? (ic ? 330 : 100) : ic || guc === 'serin' ? 120 : 62;
      if (o.ara) { once = 0; son = an; uyku = 300; return; } // ana sayfa açık: 3B durur, telefon ısınmaz
      if (!o.hazir) { son = an; bekle = an + 1500; return; } // yükleme ekranının arkasında çizilmez: erken çizim her gölgelendiriciyi sırayla bekletiyordu; ilk kareyi Sahne.tsx `Hazir` çizer
      if (t - ciz < ara) { if (!akt) once = 0; return; }
      if (net ? dokun || an - kim < 60 : o.hazir && !o.donus && !dokun && an - kim > 160 && an > bekle - 1350 && (BASAMAK[b][0] === 'orta' || duran() > yuruyen() * 1.05)) netlik(!net);
      if (bekleyen) uygula(); isi = Math.max(0, Math.min(90, isi + (net ? -.35 : 1) * Math.min(.5, (t - ciz) / 1000))); ciz = t; cizimde = true; get().advance(t / 1000); cizimde = false; if (oynadi()) { kim = performance.now(); son = kim; } else if (o.hazir && net && !dokun) uyku = ara;
      if (akt && ara === ak && once && o.hazir && t > bekle) olc(t - once); once = akt ? t : 0;
    };
    id = requestAnimationFrame(f);
    return () => { cancelAnimationFrame(id); if (saat) clearTimeout(saat); olay.forEach(([e, f]) => removeEventListener(e, f)); cikar(); boy(); };
  }, [depo]); // eslint-disable-line
  return null;
}
