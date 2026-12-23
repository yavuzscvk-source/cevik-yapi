'use client';
import { useEffect, useState } from 'react';
import Sahne from './Sahne'; import Arayuz from './Arayuz'; import { useS } from './store'; import type { Veri } from './veri'; import './stil.css';
export default function Showroom() {
  const [gl, setGl] = useState(true);
  useEffect(() => {
    try { if (!document.createElement('canvas').getContext('webgl2')) setGl(false); } catch { setGl(false); }
    fetch('./veri/daireler.json').then(r => r.json()).then((veri: Veri) => useS.getState().set({ veri }));
    if (process.env.NODE_ENV !== 'production' || location.hash === '#test') (window as unknown as { __s: typeof useS }).__s = useS;
  }, []);
  if (!gl) return <main className="yok"><h1>3B görünüm açılamadı</h1><p>Tarayıcınız WebGL 2 desteklemiyor ya da kapalı. Güncel Safari veya Chrome ile yeniden deneyin.</p></main>;
  return <main className="kok"><Sahne /><Arayuz /></main>;
}
