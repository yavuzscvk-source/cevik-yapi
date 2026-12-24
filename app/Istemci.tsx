'use client';
import { useEffect } from 'react';
import Uygulama from '../src/Uygulama';
import { acikProje, anaSayfa } from '../src/gezinti';
// Android geri tuşu: açık olanı kapatır, gezerken dışarı çıkar, sonra ana sayfaya döner, orada uygulamayı küçültür
const mobilGeri = async () => {
  const [{ App }, { useS }] = await Promise.all([import('@capacitor/app'), import('../src/store')]);
  App.addListener('backButton', () => { const s = useS.getState(); if (!acikProje()) App.minimizeApp(); else if (s.mod === 'yuru') s.cik(); else if (s.daire) s.daireSec(null); else if (s.panel) s.set({ panel: false }); else if (s.kat) s.katSec(null); else anaSayfa(); });
};
export default function Istemci() {
  // çevrimdışı kopya: sayfa açıldıktan sonra kurulur, 3B yüklemeyle yarışmaz; bekleyen yeni sürüm varsa açılışta ona geçilir
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_MOBIL === '1') { mobilGeri(); return; } // mağaza uygulaması: dosyalar zaten telefonda
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return; const s = navigator.serviceWorker; let t = 0;
    const eski = !!s.controller; let yenilendi = false; s.addEventListener('controllerchange', () => { if (eski && !yenilendi) { yenilendi = true; location.reload(); } });
    // yeni sürüm hazır olunca ana sayfadaysak hemen, 3B açıksa ana sayfaya dönünce geçilir
    let r: ServiceWorkerRegistration | undefined; const gec = () => { if (eski && r?.waiting && !acikProje()) r.waiting.postMessage('gec'); }, izle = () => r?.installing?.addEventListener('statechange', gec);
    s.getRegistration().then(q => { if (q?.waiting && eski) { q.waiting.postMessage('gec'); return; } t = window.setTimeout(() => s.register('./sw.js').then(k => { r = k; izle(); k.addEventListener('updatefound', izle); gec(); return k.update(); }).catch(() => undefined), eski && !acikProje() ? 1500 : 12000); }).catch(() => undefined);
    addEventListener('popstate', gec); addEventListener('hashchange', gec);
    return () => { clearTimeout(t); removeEventListener('popstate', gec); removeEventListener('hashchange', gec); };
  }, []);
  return <Uygulama />;
}
