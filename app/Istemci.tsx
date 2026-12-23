'use client';
import dynamic from 'next/dynamic';
import { useEffect } from 'react';
const Showroom = dynamic(() => import('../src/Showroom'), { ssr: false, loading: () => <h1 style={{ font: '600 32px system-ui', padding: 32 }}>Çevik Yapı</h1> });
// Android geri tuşu: açık olanı kapatır, gezerken dışarı çıkar, en sonda uygulamayı küçültür
const mobilGeri = async () => {
  const [{ App }, { useS }] = await Promise.all([import('@capacitor/app'), import('../src/store')]);
  App.addListener('backButton', () => { const s = useS.getState(); if (s.mod === 'yuru') s.cik(); else if (s.daire) s.daireSec(null); else if (s.panel) s.set({ panel: false }); else if (s.kat) s.katSec(null); else App.minimizeApp(); });
};
export default function Istemci() {
  // çevrimdışı kopya: sayfa açıldıktan sonra kurulur, 3B yüklemeyle yarışmaz; bekleyen yeni sürüm varsa açılışta ona geçilir
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_MOBIL === '1') { mobilGeri(); return; } // mağaza uygulaması: dosyalar zaten telefonda
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return; const s = navigator.serviceWorker; let t = 0;
    const eski = !!s.controller; let yenilendi = false; s.addEventListener('controllerchange', () => { if (eski && !yenilendi) { yenilendi = true; location.reload(); } });
    s.getRegistration().then(r => { if (r?.waiting && eski) r.waiting.postMessage('gec'); else t = window.setTimeout(() => s.register('./sw.js').catch(() => undefined), 12000); }).catch(() => undefined);
    return () => clearTimeout(t);
  }, []);
  return <Showroom />;
}
