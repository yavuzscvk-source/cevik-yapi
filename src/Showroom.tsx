'use client';
import { useEffect, useState } from 'react';
import Sahne from './Sahne'; import Arayuz from './Arayuz'; import { useS } from './store'; import { IKI, type Veri } from './veri'; import { TEST } from './proje'; import { kayit } from './oyun';
useS.setState({ kon: kayit.kon });
export default function Showroom({ ara = false }: { ara?: boolean }) {
  const [gl, setGl] = useState(true), [hata, setHata] = useState(false);
  useEffect(() => { useS.getState().set({ ara }); }, [ara]);
  useEffect(() => {
    try { if (!document.createElement('canvas').getContext('webgl2')) setGl(false); } catch { setGl(false); }
    const al = (kalan: number) => { fetch(IKI ? './veri/saricalar.json' : './veri/daireler.json').then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then((veri: Veri) => useS.getState().set({ veri })).catch(() => { if (kalan) setTimeout(al, 1500, kalan - 1); else setHata(true); }); }; al(3);
    if (process.env.NODE_ENV !== 'production' || TEST()) (window as unknown as { __s: typeof useS }).__s = useS;
  }, []);
  if (!gl) return <main className="yok"><h1>3B görünüm açılamadı</h1><p>Tarayıcınız WebGL 2 desteklemiyor ya da kapalı. Güncel Safari veya Chrome ile yeniden deneyin.</p></main>;
  if (hata) return <main className="yok"><h1>3B gezi açılamadı</h1><p>İnternet bağlantınızı kontrol edip yeniden deneyin.</p><button className="dugme" onClick={() => location.reload()}>Yeniden dene</button></main>;
  return <main className="kok"><Sahne /><Arayuz /></main>;
}
