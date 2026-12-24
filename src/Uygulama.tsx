'use client';
import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import projeler from '../data/projeler.json';
import { Logo } from './Marka';
import { acikProje, projeyeGit } from './gezinti';
import { planAl, type Kimlik } from './proje';
import './stil.css'; import './ana.css';

type Proje = { id: string; ad: string; ek?: string; konum?: string; metin: string; yakinda?: boolean; kapak?: string[]; daireler?: string[][]; foto?: string[][] };
// Sahne tek projeyle kurulur: önce planı iner, sonra kodu. Başka proje açılırsa sayfa yenilenir (adres sonu o projeyi gösterir).
let kim: Kimlik | null = null, soz: ReturnType<typeof yukle> | null = null;
// modeller sahne kodunu beklemeden inmeye başlar
const onIndir = (id: Kimlik) => { for (const a of id === 'saricalar' ? ['saricalar/cevre', 'saricalar/kat', 'saricalar/cati', 'araba'] : ['cevre', 'kat', 'zemin', 'cati', 'araba']) { const l = document.createElement('link'); l.rel = 'preload'; l.as = 'fetch'; l.crossOrigin = 'anonymous'; l.href = `./model/${a}.glb`; document.head.append(l); } };
const yukle = (id: Kimlik) => (onIndir(id), planAl(id)).then(() => import('./Showroom'));
const indir = (id: Kimlik) => { kim ??= id; return (soz ??= yukle(kim).catch(e => { soz = null; throw e; })); }, Showroom = lazy(() => indir(acikProje() ?? kim ?? 'cevik-yapi'));

/** 3B kodu inemezse (bağlantı koptu) boş ekran yerine yeniden deneme düğmesi */
class Yakala extends Component<{ children: ReactNode }, { hata: boolean }> {
  state = { hata: false };
  static getDerivedStateFromError() { return { hata: true }; }
  render() { return this.state.hata ? <main className="yok"><h1>3B gezi açılamadı</h1><p>İnternet bağlantınızı kontrol edip yeniden deneyin.</p><button className="dugme" onClick={() => location.reload()}>Yeniden dene</button></main> : this.props.children; }
}
function Kart({ p, ilk }: { p: Proje; ilk: boolean }) {
  if (p.yakinda) return <section className="sirada"><h2>{p.ad}</h2><p>{p.metin}</p></section>;
  const ac = () => projeyeGit(p.id);
  return <article className="proje">
    <button className="kapak" onClick={ac} aria-label={`${p.ad} projesini 3B gez`} tabIndex={-1}><img src={`./foto/${p.kapak![0]}.webp`} alt={p.kapak![1]} width={1200} height={1500} fetchPriority={ilk ? 'high' : undefined} loading={ilk ? undefined : 'lazy'} /></button>
    <div className="bilgi">
      <h1 aria-label={p.ad}><Logo />{p.ek && <span>{p.ek}</span>}</h1><p className="konum">{p.konum}</p><p className="metin">{p.metin}</p>
      <button className="dugme" onClick={ac}>3B gez</button>
      <dl>{p.daireler!.map(([t, m]) => <div key={t}><dt>{t}</dt><dd>{m}</dd></div>)}</dl>
    </div>
    <ul className="serit" aria-label="Görseller" tabIndex={0}>{p.foto!.map(([f, a]) => <li key={f}><img src={`./foto/${f}.webp`} alt="" width={640} height={800} loading="lazy" /><span>{a}</span></li>)}</ul>
  </article>;
}
export default function Uygulama() {
  const [acik, setAcik] = useState<string | null>(null), [kuruldu, setK] = useState(false), ana = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const oku = () => { const p = acikProje(); if (p && kim && kim !== p) { location.reload(); return; } if (p) kim ??= p; setAcik(p); if (p) setK(true); }; oku();
    addEventListener('hashchange', oku); addEventListener('popstate', oku);
    // ana sayfa okunurken 3B kodu arkada iner; veri tasarrufu açıksa beklenir
    const b = (navigator as unknown as { connection?: { saveData?: boolean } }).connection, t = b?.saveData ? 0 : window.setTimeout(() => { indir('cevik-yapi').catch(() => undefined); }, 1500);
    return () => { removeEventListener('hashchange', oku); removeEventListener('popstate', oku); clearTimeout(t); };
  }, []);
  // 3B bir kez kurulur, ana sayfaya dönünce yalnız durur (store `ara`): ikinci açılış beklemeden gelir
  return <>
    <div className="anasayfa" ref={ana} hidden={!!acik}>
      <header><Logo /></header>
      <main>{(projeler as Proje[]).map((p, i) => <Kart key={p.id} p={p} ilk={!i} />)}</main>
      <footer>Görseller 3B modelden alındı. Eşyalar, araçlar ve çevre temsilîdir.</footer>
    </div>
    {kuruldu && <div className={acik ? undefined : 'arkada'} inert={!acik}><Yakala><Suspense fallback={<div className="yukle"><div><Logo /><div className="cubuk"><i style={{ width: '4%' }} /></div><p>3B model yükleniyor</p></div></div>}><Showroom ara={!acik} /></Suspense></Yakala></div>}
  </>;
}
