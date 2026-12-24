'use client';
import { RENKLER, kayit, oyun, yaz } from './oyun';
import { TURLER } from './surus';
import { useEffect, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { bakis, bakisYaz, giris, useS, type Guc, type Zaman } from './store';
import { havaYukle } from './Hava';
import { Logo } from './Marka';
import { anaSayfa } from './gezinti';
import { ASANSOR, DURUM, IKI, MERDIVEN, alani, anahtar, girisi, ilkOda, katAdi, katPlani, nokta, plan, type Daire, type P2 } from './veri';

const yol = (p: P2[]) => 'M' + p.map(q => q.join(',')).join('L') + 'Z', m2 = (v: number) => v.toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' m²';
const orta = (p: P2[]) => { let a = 0, x = 0, y = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const f = p[j][0] * p[i][1] - p[i][0] * p[j][1]; a += f; x += (p[j][0] + p[i][0]) * f; y += (p[j][1] + p[i][1]) * f; } return [x / (3 * a), y / (3 * a)]; };
const KISA: Record<string, string> = { 'Yatak odası 3': 'Yatak 3', 'Dükkân': 'Dükkân', 'Dükkân alt kat': 'Alt kat', 'Giriş holü': 'Giriş', 'Kat holü': 'Hol', 'Ortak teras': 'Teras', 'Salon-mutfak': 'Salon-mutfak', 'Yatak odası': 'Yatak', 'Yatak odası 2': 'Yatak 2', Banyo: 'Banyo', Antre: 'Antre', Balkon: 'Balkon' };

/** daire: plandaki anahtar ("A", "A4"); boşsa bütün kat. merkez: kişiyi izleyen dar harita (uzun bina) */
export function Plan2D({ kat, daire, konum, sec }: { kat: number; daire: Daire | null; konum?: boolean; sec?: (oda: string) => void }) {
  const ok = useRef<SVGGElement>(null), svg = useRef<SVGSVGElement>(null), k = katPlani(kat), tip = daire && anahtar(daire), uzun = IKI && !tip;
  useEffect(() => { if (!konum) return; let id = 0, sx = 1e9, sz = 0; const f = () => { ok.current?.setAttribute('transform', `translate(${giris.x} ${giris.z}) rotate(${-giris.yaw * 57.2958})`); if (uzun && Math.hypot(giris.x - sx, giris.z - sz) > .05) { sx = giris.x; sz = giris.z; svg.current?.setAttribute('viewBox', `${sx - 6.5} ${sz - 6.5} 13 13`); } id = requestAnimationFrame(f); }; f(); return () => cancelAnimationFrame(id); }, [konum, uzun]);
  let kutu = tip === 'A' ? '-6.8 -8.75 13.8 8.85' : tip === 'B' ? '-7 -.35 10.7 9.1' : '-7 -8.8 14 17.6'; if (IKI) { const p = daire ? alani(daire) : null, xs = p?.map(q => q[0]) ?? [-17.8, 19.4], zs = p?.map(q => q[1]) ?? [-5.9, 4.4], x = Math.min(...xs) - .15, z = Math.min(...zs) - .15; kutu = `${x} ${z} ${Math.max(...xs) - x + .15} ${Math.max(...zs) - z + .15}`; }
  return <svg className="plan" ref={svg} viewBox={kutu} role="img" aria-label={tip ? 'Daire planı' : 'Kat planı'}>
    {!IKI && plan.plaka.map((p, i) => <path key={i} d={p.map(yol).join('')} className="p-zemin" />)}
    {k.odalar.map(o => { const g = sec && nokta(o.id, kat) ? () => sec(o.id) : undefined; return <path key={o.id} d={yol(o.p)} className={'p-oda' + (tip && o.daire !== tip ? ' sonuk' : '') + (/Balkon|teras/.test(o.ad) ? ' balkon' : '')} onClick={g} style={g ? { cursor: 'pointer' } : undefined} />; })}
    {MERDIVEN.filter(m => kat >= m.alt && kat <= m.ust).map(m => m.basamak.map((b, i) => <path key={m.alt + '-' + m.delik[0][0] + i} d={yol(b)} className="p-ince" />))}
    {k.duvar.map((p, i) => <path key={i} d={p.map(yol).join('')} className="p-duvar" fillRule="evenodd" />)}
    {k.pencereler.map((p, i) => <path key={i} d={yol(p)} className="p-pencere" />)}
    {k.kapilar.filter(k => k.ac).map(k => { const y = k.mentese![1] === '+' ? 1 : -1, u = k.mentese![0] === 'x' ? [1, 0] : [0, 1], h = [k.c[0] + u[0] * y * k.w / 2, k.c[1] + u[1] * y * k.w / 2], a = [h[0] + k.ac![0] * k.w, h[1] + k.ac![1] * k.w], b = [k.c[0] - u[0] * y * k.w / 2, k.c[1] - u[1] * y * k.w / 2], c = (a[0] - h[0]) * (b[1] - h[1]) - (a[1] - h[1]) * (b[0] - h[0]); return <path key={k.id} d={`M${h}L${a}A${k.w},${k.w} 0 0 ${c > 0 ? 1 : 0} ${b}`} className="p-kapi" />; })}
    {k.odalar.filter(o => (IKI ? !o.id.startsWith('asansor') && KISA[o.ad] : o.etiket && o.id !== 'asansor') && (!tip || o.daire === tip)).map(o => { const [x, y] = orta(o.p), k = o.ad === 'Balkon' || o.ad === 'Antre' || o.ad === 'Banyo'; return <text key={o.id} x={x} y={y} className={k ? 'k' : ''}><tspan x={x}>{KISA[o.ad]}</tspan>{o.etiket && <tspan x={x} dy={tip ? '.42' : '.5'} className="a">{o.etiket.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</tspan>}</text>; })}
    {konum && <g ref={ok}><path d="M0,-.95L.5,.45L0,.18L-.5,.45Z" className="p-ben" /></g>}
  </svg>;
}

const UYG = process.env.NEXT_PUBLIC_UYG === '1';
const Ik = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
const I = { okSol: 'M15 4l-8 8 8 8', okSag: 'M9 4l8 8-8 8', okUst: 'M4 15l8-8 8 8', okAlt: 'M4 9l8 8 8-8', araba: 'M4 16v3M20 16v3M3 16h18v-4l-2-1.5L17 6H7l-2 4.5L3 12zM6.5 13.2h.01M17.5 13.2h.01M5 10.5h14', kamera: 'M3 7h4l2-2h6l2 2h4v12H3zM12 9a4 4 0 100 8 4 4 0 000-8z', yola: 'M4 12a8 8 0 108-8H6M9 1L6 4l3 3', ses: 'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12', sessiz: 'M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5', kupa: 'M7 4h10v5a5 5 0 01-10 0zM7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3M12 14v4M8 20h8', korna: 'M3 10v4h3l9 4V6L6 10zM18 9.5a3.5 3.5 0 010 5', cik: 'M15 5l-7 7 7 7', harita: 'M9 4L3 6.5v13.5L9 17.5l6 2.5 6-2.5V4l-6 2.5zM9 4v13.5M15 6.5V20', ayar: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', kur: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14', ev: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', ust: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', gun: 'M12 7a5 5 0 100 10 5 5 0 000-10zM12 1v2M12 21v2M3 12H1M23 12h-2M5 5L3.6 3.6M20.4 20.4L19 19M19 5l1.4-1.4M3.6 20.4L5 19', dogum: 'M3 18h18M7 18a5 5 0 0110 0M12 9V3M9 6l3-3 3 3M4.5 11.5l1.5 1.2M19.5 11.5L18 12.7', batim: 'M3 18h18M7 18a5 5 0 0110 0M12 3v6M9 6l3 3 3-3M4.5 11.5l1.5 1.2M19.5 11.5L18 12.7', bulut: 'M7 19a4 4 0 01-.5-7.97A5.5 5.5 0 0117 10.5 4.2 4.2 0 0117 19zM9 5.2A4 4 0 0116 6', yagmur: 'M7 15a4 4 0 01-.5-7.97A5.5 5.5 0 0117 6.5 4.2 4.2 0 0117 15M8 18l-1 3M12.5 18l-1 3M17 18l-1 3', sis: 'M4 7h16M6 11h13M3 15h15M7 19h12', simsek: 'M7 14a4 4 0 01-.5-7.97A5.5 5.5 0 0117 5.5 4.2 4.2 0 0118 14M13 10l-3 5h4l-3 6', ay: 'M20 14.5A8.5 8.5 0 119.5 4 7 7 0 0020 14.5z', mob: 'M5 11V7a2 2 0 012-2h10a2 2 0 012 2v4M3 12a2 2 0 014 0v3h10v-3a2 2 0 014 0v6H3zM6 18v2M18 18v2', uc: 'M21 3L3 10.5l7 3.5 3.5 7zM10 14L21 3', yukari: 'M6 15l6-6 6 6', asagi: 'M6 9l6 6 6-6', don: 'M20 12a8 8 0 11-2.5-5.8M20 3v4h-4', x: 'M6 6l12 12M18 6L6 18', liste: 'M4 6h16M4 12h16M4 18h16', bak: 'M12 5v14M5 12h14' };

const ARAC = [['Nissan Sylphy ev 2018', 'Davidson', '26b14a10024e4a3ca5f27af75b0d6d88'], ['Kia Sportage (SL 2011-2014)', 'farhad.Guli', 'f15205a444fb42f7a2ebf6765a36026a'], ['Gourami - Luxury Saloon', 'Fishboe', 'bf29aca039c447ab913608e3f6818875'], ['Mercedes S-class', 'SipanBareyan', '8095e37cc664438d9e0995481280da97'], ['Volvo XC90', 'Staks', '10f799e0228d4720837b10746fb7669b']];
const KISAKAT: Record<string, string> = { Bodrum: 'B', 'Zemin kat': 'Z', Teras: 'T' };
const Nokta = ({ d }: { d: Daire['durum'] }) => <i className={'nk ' + d} aria-hidden />;
function Liste() {
  const { veri, kat, daire, katSec, daireSec, gir, set } = useS(); if (!veri) return null;
  return <section className="liste" aria-label="Kat ve daire seçimi">
    <header><h2>Daireler</h2><button className="ik" aria-label="Kapat" onClick={() => set({ panel: false })}><Ik d={I.x} /></button></header>
    <div className="katlar">{!IKI && [5, 4, 3, 2, 1].map(k => <div key={k} className={'kt' + (kat === k ? ' on' : '')}><button className="kn" onClick={() => { katSec(kat === k ? null : k); if (innerWidth <= 600) set({ panel: false }); }} aria-pressed={kat === k}>{k}. kat{veri.daireler.some(d => d.kat === k && d.deniz) && <small>deniz</small>}</button>{veri.daireler.filter(d => d.kat === k).map(d => <button key={d.kod} className={'dr ' + d.durum} aria-pressed={daire === d.kod} aria-label={`${k}. kat ${veri.tipler[d.tip].ad}, ${DURUM[d.durum]}`} onClick={() => daireSec(d.kod)}><Nokta d={d.durum} />{veri.tipler[d.tip].ad}</button>)}</div>)}
      {IKI && [1, 2].map(g => <div key={g} className="grs"><h3>{g}. giriş</h3>{[5, 4, 3, 2, 1].filter(k => veri.daireler.some(d => d.giris === g && d.kat === k)).map(k => { const l = veri.daireler.filter(d => d.giris === g && d.kat === k); return <div key={k} className={'kt' + (kat === k ? ' on' : '')}><button className="kn" onClick={() => { katSec(kat === k ? null : k); if (innerWidth <= 600) set({ panel: false }); }} aria-pressed={kat === k}>{katAdi(k, g === 2 ? 5 : -5)}</button>{l.map(d => <button key={d.kod} className={'dr ' + d.durum + (l.length === 1 ? ' tek' : '')} aria-pressed={daire === d.kod} aria-label={`${g}. giriş ${d.katAd} ${veri.tipler[d.tip].ad}, ${DURUM[d.durum]}`} onClick={() => daireSec(d.kod)}><Nokta d={d.durum} />{veri.tipler[d.tip].ad}</button>)}</div>; })}</div>)}
      <button className="oto" onClick={() => { set({ panel: false }); if (IKI) gir('teras', 5); else gir('otopark', 0); }}>{IKI ? 'Terası gez' : 'Otoparkı gez'}</button></div>
    <p className="lej">{(['satilik', 'rezerve', 'satildi'] as const).map(d => <span key={d}><Nokta d={d} />{DURUM[d]}</span>)}</p>
    <p className="kucuk">{veri.proje.ornekVeri && 'Durumlar örnektir. '}{IKI ? 'Ölçüler mimari projeden alındı; 3+1 dairelerin iç bölmesi, eşya, çevre ve araçlar temsilîdir.' : 'Ölçüler kat planından alındı; eşya, çevre ve araçlar temsilîdir.'}</p>
    <details className="kucuk"><summary>Kaynaklar</summary><p>Yollar ve bina izleri: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap katkıcıları</a> (ODbL), Microsoft ML Buildings, Overture Maps. Dağlar ve arazi: Copernicus Sentinel verisi (2026, işlendi), Copernicus DEM GLO-30 (© DLR e.V. 2010-2014, © Airbus Defence and Space GmbH 2014-2018; AB ve ESA tarafından Copernicus kapsamında sağlanır), Terrain Tiles (SRTM). Doku ve gökyüzü: Poly Haven (CC0). Araç modelleri (CC BY 4.0, sadeleştirildi): {ARAC.map(([ad, k, id], i) => <span key={id}>{i > 0 && ', '}<a href={'https://sketchfab.com/3d-models/' + id} target="_blank" rel="noreferrer">{ad}</a> – {k}</span>)}.</p></details>
  </section>;
}
function Kart({ d }: { d: Daire }) {
  const { veri, set, gir, kars } = useS(), t = veri!.tipler[d.tip], p = veri!.proje, secili = kars.includes(d.kod);
  const yer = d.katAd ? `${d.giris}. giriş, ${d.katAd.toLocaleLowerCase('tr-TR')}` : `${d.kat}. kat`, yak = t.temsili ? '≈ ' : '', msj = encodeURIComponent(`Merhaba, ${p.ad} ${yer} ${t.ad}${IKI && d.kod === 'D' ? '' : ' daire'} (${d.kod}) hakkında bilgi almak istiyorum.`);
  return <section className="kart" aria-label={`${yer} ${t.ad}`}>
    <header><div><h2>{IKI ? t.ad : `${t.ad}, ${yer}`}</h2>{IKI && <p className="yer">{yer}</p>}<p className="durum"><Nokta d={d.durum} />{DURUM[d.durum]}{p.ornekVeri && ' (örnek)'}</p></div><button className="ik" aria-label="Kapat" onClick={() => set({ daire: null })}><Ik d={I.x} /></button></header>
    <div className="oz"><Plan2D kat={d.kat} daire={d} sec={o => gir(o, d.kat)} />
      <dl><div><dt>Net</dt><dd>{yak}{m2(t.net)}</dd></div>{t.balkon > 0 && <div><dt>Balkon</dt><dd>{m2(t.balkon)}</dd></div>}{t.brut && <div><dt>Brüt</dt><dd>{m2(t.brut)}</dd></div>}{!IKI && <div><dt>Manzara</dt><dd>{d.deniz ? 'Deniz' : 'Çevre'}</dd></div>}{d.fiyat && <div><dt>Fiyat</dt><dd>{d.fiyat}</dd></div>}</dl></div>
    <div className="dg"><button className="ana" onClick={() => gir(ilkOda(d), d.kat)}>{IKI && d.kod === 'D' ? 'Dükkânı gez' : 'Daireyi gez'}</button>{p.whatsapp && <a className="wa" href={`https://wa.me/${p.whatsapp}?text=${msj}`} target="_blank" rel="noreferrer">WhatsApp</a>}{p.telefon && <a href={`tel:${p.telefon}`}>Ara</a>}</div>
    <div className="az"><button onClick={() => set({ kars: secili ? kars.filter(k => k !== d.kod) : [...kars, d.kod].slice(-3) })} aria-pressed={secili}>{secili ? 'Karşılaştırmadan çıkar' : 'Karşılaştır'}</button>{UYG && <button onClick={() => window.print()}>Yazdır</button>}</div>
  </section>;
}
function Kars() {
  const { kars, veri, set, daireSec } = useS(), [ac, setAc] = useState(false); if (kars.length < 2 || !veri) return null; const l = kars.map(k => veri.daireler.find(d => d.kod === k)!);
  if (!ac) return <button className="kars-ac" onClick={() => setAc(true)}>{l.length} daireyi karşılaştır</button>;
  const s: [string, (d: Daire) => string][] = [['Tip', d => veri.tipler[d.tip].ad], ['Kat', d => d.katAd ?? d.kat + '.'], ['Net', d => m2(veri.tipler[d.tip].net)], ['Brüt', d => (veri.tipler[d.tip].brut ? m2(veri.tipler[d.tip].brut!) : '–')], ['Balkon', d => (veri.tipler[d.tip].balkon ? m2(veri.tipler[d.tip].balkon) : '–')], ...(IKI ? [] : [['Deniz', d => (d.deniz ? 'Var' : 'Yok')] as [string, (d: Daire) => string]]), ['Durum', d => DURUM[d.durum]]];
  return <div className="kars" role="dialog" aria-label="Daire karşılaştırma"><header><h2>Karşılaştırma</h2><button className="ik" aria-label="Kapat" onClick={() => setAc(false)}><Ik d={I.x} /></button></header><table><thead><tr><th />{l.map(d => <th key={d.kod}><button onClick={() => { setAc(false); daireSec(d.kod); }}>{d.kod}</button></th>)}</tr></thead><tbody>{s.map(([b, f]) => <tr key={b}><th>{b}</th>{l.map(d => <td key={d.kod}>{f(d)}</td>)}</tr>)}</tbody></table><button onClick={() => { set({ kars: [] }); setAc(false); }}>Listeyi temizle</button></div>;
}
const ANLAR: [Zaman, string, string][] = [['dogum', 'Gün doğumu', I.dogum], ['acik', 'Güneşli', I.gun], ['gunduz', 'Bulutlu', I.bulut], ['sis', 'Sisli', I.sis], ['yagmur', 'Yağmurlu', I.yagmur], ['firtina', 'Fırtınalı', I.simsek], ['batim', 'Gün batımı', I.batim], ['gece', 'Gece', I.ay]];
// Ana ekrana ekleme: Android/masaüstünde tarayıcının kendi penceresi, iPhone/iPad'de iki adımlık tarif
const pencere = () => window as unknown as { __kur?: Event & { prompt: () => void } }; // app/layout.tsx saklar
const ios = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (/mac/i.test(navigator.platform) && navigator.maxTouchPoints > 1), kurulu = () => matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
function Kur() {
  const [tarif, setT] = useState(false); if (!UYG || kurulu() || !(pencere().__kur || ios())) return null;
  return <>{tarif ? <p className="tarif">Safari’de <b>Paylaş</b>’a, sonra <b>Ana Ekrana Ekle</b>’ye dokunun.</p> : <button className="kur" onClick={() => { const k = pencere().__kur; if (k) { k.prompt(); delete pencere().__kur; } setT(!k); }}><Ik d={I.kur} />Uygulama olarak ekle</button>}</>;
}
const GUCLER: [Guc, string, string][] = [['serin', 'Serin', 'Telefon ısınmasın, pil uzun gitsin.'], ['denge', 'Dengeli', 'Net görüntü, telefonu yormaz.'], ['tam', 'En yüksek', 'En iyi görüntü, bütün ayrıntılar açık.']];
/** Tek düğmede toplanan ayarlar: hava ve saat, eşyalar, bakış, görüntü kalitesi */
function Ayarlar() {
  const { zaman, mobilya, donus, mod, guc, set, bak } = useS(), [ac, setAc] = useState(false), r = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!ac) return; const k = (e: Event) => { if (e.type === 'keydown' ? (e as KeyboardEvent).key === 'Escape' : !r.current?.contains(e.target as Node)) setAc(false); }; addEventListener('pointerdown', k); addEventListener('keydown', k); return () => { removeEventListener('pointerdown', k); removeEventListener('keydown', k); }; }, [ac]);
  return <div className="ayar" ref={r}>
    {ac && <div className="menu">
      <div className="anlar" role="group" aria-label="Günün saati ve hava">{ANLAR.map(([k, a, i]) => <button key={k} aria-pressed={k === zaman} onClick={() => set({ zaman: k })}><Ik d={i} />{a}</button>)}</div>
      <button className="esya" role="switch" aria-checked={mobilya} onClick={() => set({ mobilya: !mobilya })}>Eşyalar<i /></button>
      {mod === 'dis' && <div className="bakis"><button onClick={() => { bak('genel'); setAc(false); }}>Bina</button><button onClick={() => { bak('ust'); setAc(false); }}>Üstten</button><button aria-pressed={donus} onClick={() => { set({ donus: !donus }); setAc(false); }}>Döndür</button></div>}
      <div className="guc" role="group" aria-label="Görüntü kalitesi"><span>Görüntü</span><div className="bakis">{GUCLER.map(([k, a]) => <button key={k} aria-pressed={k === guc} onClick={() => set({ guc: k })}>{a}</button>)}</div><small>{GUCLER.find(g => g[0] === guc)![2]}</small></div>
      {mod === 'sur' ? <SurAyar /> : mod !== 'dis' && <BakisAyar />}
      <Kur />
    </div>}
    <button className="ayar-ac" aria-expanded={ac} aria-label="Görünüm ayarları" onClick={() => { if (!ac) ANLAR.forEach(([k], i) => setTimeout(() => havaYukle(k), i * 150)); setAc(!ac); }}><Ik d={I.ayar} />{mod === 'dis' && <span>Görünüm</span>}</button>
  </div>;
}
/** Oyunlardaki gibi: ekranın sol yarısında parmak nereye konursa kol orada çıkar; kısa dokunuş yere dokunma sayılır */
function Joystick() {
  const a = useRef<HTMLDivElement>(null), r = useRef<HTMLDivElement>(null), t = useRef<HTMLDivElement>(null), s = useRef({ id: -1, x: 0, y: 0, ac: false, t0: 0 });
  const g = (e: React.PointerEvent) => {
    const q = s.current; if (e.pointerId !== q.id) return; const R = 52; let x = e.clientX - q.x, y = e.clientY - q.y, l = Math.hypot(x, y); if (!q.ac) { if (l < 7) return; q.ac = true; const k = r.current!, b = a.current!.getBoundingClientRect(); k.style.left = Math.max(4, q.x - b.left - R) + 'px'; k.style.top = q.y - b.top - R + 'px'; k.style.setProperty('bottom', 'auto', 'important'); k.classList.add('ac'); }
    if (l > R * 1.5) { q.x += x * (1 - R * 1.5 / l); q.y += y * (1 - R * 1.5 / l); x = e.clientX - q.x; y = e.clientY - q.y; l = R * 1.5; } // uzaklaşınca kolun ortası da peşinden gelir
    const m = Math.max(R * .8, l); giris.jx = x / m; giris.jy = -y / m; t.current!.style.transform = `translate(${x / m * R * .6}px,${y / m * R * .6}px)`;
  };
  const b = (e?: React.PointerEvent) => { const q = s.current; if (e && e.pointerId !== q.id) return; if (e?.type === 'pointerup' && !q.ac && e.timeStamp - q.t0 < 350) giris.dokun = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]; q.id = -1; q.ac = false; giris.jx = giris.jy = 0; if (t.current) t.current.style.transform = ''; if (r.current) { r.current.removeAttribute('style'); r.current.classList.remove('ac'); } };
  useEffect(() => () => { giris.jx = giris.jy = 0; }, []);
  return <div className="kol" ref={a} onPointerDown={e => { if (s.current.id >= 0) return; s.current = { id: e.pointerId, x: e.clientX, y: e.clientY, ac: false, t0: e.timeStamp }; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={g} onPointerUp={b} onPointerCancel={b}><div className="joy" ref={r} aria-label="Hareket kolu"><div ref={t} /></div></div>;
}
/** Sürüş kontrolü seçimi: kol ya da ok tuşları, direksiyonun tepkisi */
function SurAyar() {
  const { kon, set } = useS(), [, yenile] = useState(0);
  return <div className="guc dok-ayar"><span>Sürüş kontrolü</span><div className="bakis" role="group" aria-label="Sürüş kontrolü">{([['kol', 'Kol'], ['ok', 'Ok tuşları']] as const).map(([k, a]) => <button key={k} aria-pressed={kon === k} onClick={() => { kayit.kon = k; yaz(); set({ kon: k }); }}>{a}</button>)}</div><span>Direksiyon</span><div className="bakis" role="group" aria-label="Direksiyon tepkisi">{['Yumuşak', 'Normal', 'Keskin'].map((a, i) => <button key={a} aria-pressed={kayit.has === i} onClick={() => { kayit.has = i; yaz(); yenile(n => n + 1); }}>{a}</button>)}</div></div>;
}
/** Ok tuşlarıyla direksiyon: parmak kaldırmadan bir oktan öbürüne kayılabilir */
function OkTuslari() {
  const r = useRef<HTMLDivElement>(null), id = useRef(-1), ver = (y: number) => { giris.jx = y; r.current?.children[0].classList.toggle('ac', y < 0); r.current?.children[1].classList.toggle('ac', y > 0); };
  const yon = (e: React.PointerEvent) => { if (e.pointerId !== id.current) return; const k = r.current!.getBoundingClientRect(); ver(e.clientX < k.left + k.width / 2 ? -1 : 1); }, b = (e: React.PointerEvent) => { if (e.pointerId === id.current) { id.current = -1; ver(0); } };
  useEffect(() => () => { giris.jx = 0; }, []);
  return <div ref={r} className="oklar" role="group" aria-label="Direksiyon" onPointerDown={e => { id.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); yon(e); }} onPointerMove={yon} onPointerUp={b} onPointerCancel={b} onContextMenu={e => e.preventDefault()}><button aria-label="Sola"><Ik d={I.okSol} /></button><button aria-label="Sağa"><Ik d={I.okSag} /></button></div>;
}
function BakisAyar() {
  const [, yenile] = useState(0), y = (d: Parameters<typeof bakisYaz>[0]) => { bakisYaz(d); yenile(n => n + 1); };
  return <div className="guc dok-ayar" role="group" aria-label="Dönüş hızı"><span>Dönüş hızı</span><div className="bakis">{['Yavaş', 'Normal', 'Hızlı'].map((a, i) => <button key={a} aria-pressed={bakis.hiz === i} onClick={() => y({ hiz: i })}>{a}</button>)}</div><button className="esya" role="switch" aria-checked={bakis.ters} onClick={() => y({ ters: !bakis.ters })}>Ters bakış<i /></button></div>;
}
type Yer = { id: string; ad: string; kat: number };
const HOL = (x: number) => (IKI ? 'hol' + girisi(x) : 'hol'), as2 = () => ASANSOR.find(a => a.giris === girisi(giris.x))!;
/** Alttaki düğmeler: dairedeyken odaları, holdeyken o kattaki daireler */
function gidilecek(oda: string | null, kat: number, daireler: Daire[]): Yer[] {
  if (!kat || oda === 'onu') return [IKI && girisi(giris.x) === 2 ? { id: 'holG', ad: 'İçeri gir', kat: 2 } : { id: HOL(-9), ad: 'İçeri gir', kat: 1 }];
  const l = katPlani(kat).odalar, o = l.find(q => q.id === oda), hol = { id: HOL(giris.x), ad: 'Kat holü', kat }, asn = { id: 'asansor', ad: 'Asansör', kat }; if (!o) return [];
  if (o.daire) { const s = (q: string) => (/salon|dukkan/.test(q) ? 0 : /yatak/.test(q) ? 1 : /banyo|wc/.test(q) ? 2 : 3), r = l.filter(q => q.daire === o.daire && !q.id.endsWith('antre')).sort((a, b) => s(a.id) - s(b.id)).map(q => ({ id: q.id, ad: q.ad === 'Salon-mutfak' ? 'Salon' : q.ad, kat })); return o.daire === 'D' ? r : [...r, hol]; }
  const g = girisi(giris.x), d = daireler.filter(q => q.kat === kat && q.kod !== 'D' && (!IKI || (q.giris ?? 1) === g)).map(q => ({ id: ilkOda(q), ad: 'Daire ' + q.kod, kat })), t = l.filter(q => q.ad === 'Ortak teras' && q.giris === g).map(q => ({ id: q.id, ad: 'Teras', kat }));
  return [...d, ...t, ...(o.id === hol.id ? [] : [hol]), asn];
}
function YuruArayuz() {
  const { oda, yuruKat, lift, gir, cik, set, isinla } = useS(), dar = () => innerWidth < 900 || innerHeight < 500, [har, setHar] = useState(() => !dar()), [ipucu, setIp] = useState(true), veri = useS(q => q.veri), o = katPlani(yuruKat).odalar.find(q => q.id === oda), as = ASANSOR.find(a => Math.hypot(giris.x - a.p[0], giris.z - a.p[1]) < 1.6) ?? ASANSOR[0];
  useEffect(() => { giris.yurudu = false; const t = setInterval(() => { if (giris.yurudu) { setIp(false); clearInterval(t); } }, 600); return () => clearInterval(t); }, []);
  const yerler = gidilecek(oda, yuruKat, veri?.daireler ?? []), sira = useRef<HTMLDivElement>(null); useEffect(() => { sira.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); }, [oda]);
  const yuru = (y: Yer) => { const p = y.id === 'asansor' ? { x: as2().p[0], z: as2().p[1], yaw: Math.atan2(as2().n[0], as2().n[1]) } : nokta(y.id, y.kat); if (!p) return; if (y.kat !== yuruKat || oda === 'onu') gir(y.id, y.kat); else giris.git = { ...p, yoksa: () => gir(y.id === 'asansor' ? HOL(giris.x) : y.id, y.kat) }; };
  const katGit = (k: number) => { const n = nokta('hol', k); set({ yuruKat: k, isinla: IKI ? { x: as.p[0], z: as.p[1], yaw: 0, kat: k, n: (isinla?.n ?? 0) + 1000 } : { x: n!.x, z: n!.z - 1, yaw: -Math.PI / 2, kat: k, n: (isinla?.n ?? 0) + 1000 } }); };
  return <>
    <button className="cik" onClick={cik} aria-label="Dışarı çık"><Ik d={I.cik} /><span>{oda === 'onu' ? 'Bina önü' : yuruKat ? `${katAdi(yuruKat, giris.x)}${o && o.ad !== 'Ortak teras' ? ', ' + o.ad : ''}` : 'Otopark'}</span></button>
    {yuruKat > 0 && oda !== 'onu' && <div className={'harita' + (har ? '' : ' kapali')}><button className="ik" aria-label={har ? 'Haritayı kapat' : 'Harita'} aria-expanded={har} onClick={() => setHar(!har)}><Ik d={har ? I.x : I.harita} /></button>{har && <Plan2D kat={yuruKat} daire={null} konum sec={k => { gir(k, yuruKat); if (dar()) setHar(false); }} />}</div>}
    {lift && <div className="lift" role="group" aria-label="Asansör">{as.katlar.map(k => { const a = IKI ? katAdi(k, as.p[0]) : k ? `${k}. kat` : 'Zemin'; return <button key={k} disabled={k === yuruKat} aria-label={a} onClick={() => katGit(k)}>{IKI ? KISAKAT[a] ?? a[0] : k || 'Z'}</button>; })}</div>}
    {ipucu && <p className="ipucu"><span className="fare">Alttan oda seçin ya da yere tıklayın. Bakmak için sürükleyin.</span><span className="dok">Sol elle yürüyün, sağ elle bakın. Ya da alttan oda seçin.</span></p>}
    {!!yerler.length && <div className="odalar" ref={sira} role="group" aria-label="Gidilecek yer">{yerler.map(y => <button key={y.id} aria-current={y.id === oda || undefined} onClick={() => yuru(y)}>{y.ad}</button>)}</div>}
    <Joystick />
  </>;
}
// Serbest uçuş: gidilecek yer (x, y, z) ve oradan bakılan nokta
const YER: [string, number[]][] = IKI ? [['Bina', [-34, 24, -46, 0, 5, 0]], ['Kale', [-1800, 215, 2310, -2090, 105, 2430]], ['Ova', [120, 260, 700, 500, -30, 3500]], ['Dağlar', [-600, 420, -3000, -900, 330, -6400]]] : [['Bina', [38, 24, -42, 0, 8, 0]], ['Sahil', [-150, 45, 420, -520, -30, 900]], ['Orman', [120, 70, -160, -60, 30, -900]], ['Dağlar', [-3950, 400, -3650, -6400, 250, -6200]]];
function UcusArayuz() {
  const { cik } = useS(), y = useRef<HTMLSpanElement>(null), [ipucu, setIp] = useState(true);
  useEffect(() => { const t = setTimeout(() => setIp(false), 7000), i = setInterval(() => { if (y.current) y.current.textContent = Math.round(giris.yuk).toLocaleString('tr-TR') + ' m'; }, 200); return () => { clearTimeout(t); clearInterval(i); giris.jz = 0; giris.hedef = null; }; }, []);
  const dg = (k: number) => ({ onPointerDown: (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); giris.jz = k; }, onPointerUp: () => { giris.jz = 0; }, onPointerCancel: () => { giris.jz = 0; }, onContextMenu: (e: React.MouseEvent) => e.preventDefault() });
  return <>
    <button className="cik" onClick={cik} aria-label="Uçuştan çık"><Ik d={I.cik} /><span>Uçuş</span></button>
    <p className="rakim">Rakım <span ref={y}>0 m</span></p>
    <div className="yerler" role="group" aria-label="Uçulacak yer">{YER.map(([a, h]) => <button key={a} onClick={() => { giris.hedef = h; }}>{a}</button>)}</div>
    <div className="yuksel"><button aria-label="Yüksel" {...dg(1)}><Ik d={I.yukari} /></button><button aria-label="Alçal" {...dg(-1)}><Ik d={I.asagi} /></button></div>
    {ipucu && <p className="ipucu"><span className="fare">Uçmak için W A S D, bakmak için sürükleyin, yükselmek için boşluk.</span><span className="dok">Sol elle uçun, sağ elle bakın.</span></p>}
    <Joystick />
  </>;
}
// ——— sürüş: direksiyon solda, pedallar sağda; hız, küçük harita, altın ve yarış
const sure = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
function KucukHarita() {
  const r = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = r.current!, k = c.getContext('2d')!, B = 118, D = Math.min(3, devicePixelRatio || 1); c.width = c.height = B * D; let id = 0;
    const ciz = () => { const q = oyun.q, v = oyun.veri; if (!q || !v) return; const g = 230 + Math.min(200, Math.abs(q.vf) * 6), o = B / 2 / g, y = giris.yaw, C = Math.cos(y), S = Math.sin(y), P = (x: number, z: number) => { const dx = x - q.x, dz = z - q.z; return [B / 2 + (dx * C - dz * S) * o, B * .6 + (dx * S + dz * C) * o] as const; };
      k.setTransform(D, 0, 0, D, 0, 0); k.clearRect(0, 0, B, B); k.save(); k.beginPath(); k.arc(B / 2, B / 2, B / 2, 0, 7); k.clip(); k.fillStyle = '#e8ece6'; k.fillRect(0, 0, B, B); k.lineCap = 'round';
      const R = g * 1.4; for (const [ek, renk] of [[1.6, '#a9b2b8'], [0, '#ffffff']] as const) for (const [a, b] of [[0, 3], [3, 99]]) { k.beginPath(); k.strokeStyle = renk; k.lineWidth = (a ? 4.4 : 2.4) + ek; for (let i = 0; i < v.k.length; i += 3) { const w = v.k[i + 2]; if (w < a || w >= b) continue; const m = v.k[i] * 2, n = v.k[i + 1] * 2, x = v.n[m], z = v.n[m + 1]; if (Math.abs(x - q.x) > R || Math.abs(z - q.z) > R) continue; const s = P(x, z), t = P(v.n[n], v.n[n + 1]); k.moveTo(s[0], s[1]); k.lineTo(t[0], t[1]); } k.stroke(); }
      k.fillStyle = '#e89b00'; for (let i = 0; i < v.altin.length; i += 2) { if (kayit.altin.has(i / 2) || Math.abs(v.altin[i] - q.x) > R || Math.abs(v.altin[i + 1] - q.z) > R) continue; const s = P(v.altin[i], v.altin[i + 1]); k.fillRect(s[0] - 1.2, s[1] - 1.2, 2.4, 2.4); }
      const nk = (x: number, z: number, renk: string, b: number) => { let [a, e] = P(x, z); const dx = a - B / 2, dy = e - B / 2, l = Math.hypot(dx, dy), m = B / 2 - 8; if (l > m) { a = B / 2 + dx / l * m; e = B / 2 + dy / l * m; } k.beginPath(); k.arc(a, e, b, 0, 7); k.fillStyle = renk; k.fill(); k.lineWidth = 1.5; k.strokeStyle = '#fff'; k.stroke(); };
      nk(0, 0, '#1c5a8c', 4.5); const yr = oyun.yaris; if (yr && !yr.bitti) { const p = v.tur[yr.i].p; if (p[yr.sira + 1]) nk(p[yr.sira + 1][0], p[yr.sira + 1][1], '#7fb6e6', 3.5); nk(p[yr.sira][0], p[yr.sira][1], '#ff5320', 5); }
      const s = P(q.x, q.z), a = -q.a + y; k.translate(s[0], s[1]); k.rotate(a); k.beginPath(); k.moveTo(8, 0); k.lineTo(-5, 5); k.lineTo(-2.5, 0); k.lineTo(-5, -5); k.closePath(); k.fillStyle = '#12324a'; k.fill(); k.strokeStyle = '#fff'; k.lineWidth = 1.4; k.stroke(); k.restore(); };
    const f = () => { ciz(); id = window.setTimeout(f, 90); }; f(); return () => clearTimeout(id); }, []);
  return <canvas ref={r} className="kharita" aria-label="Küçük harita" />;
}
function SurArayuz() {
  const { cik, kon } = useS(), h = useRef<HTMLElement>(null), al = useRef<HTMLSpanElement>(null), yr = useRef<HTMLDivElement>(null), ms = useRef<HTMLParagraphElement>(null), [, yenile] = useState(0), [ac, setAc] = useState<'' | 'araba' | 'yaris'>(''), [ip, setIp] = useState(true), [haz, setHaz] = useState(oyun.hazir);
  useEffect(() => { const i = setInterval(() => { const q = oyun.q, v = oyun.veri; setHaz(oyun.hazir); if (!q || !v) return; h.current!.textContent = String(Math.round(Math.hypot(q.vx, q.vz) * 3.6)); al.current!.textContent = `${kayit.altin.size}/${v.altin.length / 2}`; if (Math.abs(q.vf) > 6) setIp(false);
      const y = oyun.yaris, e = yr.current!; e.hidden = !y; if (y) { const T = v.tur[y.i], r = kayit.rekor[T.ad]; e.textContent = y.say > 0 ? String(Math.ceil(Math.min(3, y.say))) : y.bitti ? `${sure(y.t)}${y.yeni ? ' Yeni rekor!' : ` Rekor ${sure(r)}`}` : `${sure(y.t)}  ${y.sira}/${T.p.length}`; e.className = 'yaris' + (y.say > 0 ? ' say' : ''); if (y.bitti && performance.now() - y.bitti > 7000) oyun.yaris = null; }
      const m = ms.current!, a = performance.now() - oyun.mesajT < 2600 && !!oyun.mesaj; m.hidden = !a; if (a) m.textContent = oyun.mesaj; }, 90); return () => { clearInterval(i); oyun.gaz = 0; oyun.el = oyun.korna = false; }; }, []);
  const bas = (f: (v: boolean) => void) => ({ onPointerDown: (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.classList.add('ac'); f(true); }, onPointerUp: (e: React.PointerEvent) => { e.currentTarget.classList.remove('ac'); f(false); }, onPointerCancel: (e: React.PointerEvent) => { e.currentTarget.classList.remove('ac'); f(false); }, onContextMenu: (e: React.MouseEvent) => e.preventDefault() }), pedal = useRef({ g: false, f: false }), ped = (k: 'g' | 'f') => bas(v => { pedal.current[k] = v; oyun.gaz = pedal.current.f ? -1 : pedal.current.g ? 1 : 0; });
  const deg = (f: () => void) => { f(); yaz(); yenile(n => n + 1); };
  return <>
    <button className="cik" onClick={cik} aria-label="Sürüşten çık"><Ik d={I.cik} /><span>Sürüş</span></button>
    <KucukHarita />
    <div className="gosterge"><b ref={h}>0</b><small>km/sa</small><span className="altin"><i /><span ref={al} /></span></div>
    <div ref={yr} className="yaris" hidden aria-live="polite" /><p ref={ms} className="mesaj" hidden role="status" />
    <div className="surdug" role="group" aria-label="Sürüş seçenekleri">
      <button aria-label="Araba seç" aria-expanded={ac === 'araba'} onClick={() => setAc(ac === 'araba' ? '' : 'araba')}><Ik d={I.araba} /></button>
      <button aria-label="Yarışlar" aria-expanded={ac === 'yaris'} onClick={() => setAc(ac === 'yaris' ? '' : 'yaris')}><Ik d={I.kupa} /></button>
      <button aria-label="Kamerayı değiştir" onClick={() => deg(() => { kayit.kam = (kayit.kam + 1) % 4; })}><Ik d={I.kamera} /></button>
      <button aria-label="Yola dön" onClick={() => { oyun.istek = { don: true }; }}><Ik d={I.yola} /></button>
      <button aria-label={kayit.ses ? 'Sesi kapat' : 'Sesi aç'} onClick={() => deg(() => { kayit.ses = !kayit.ses; })}><Ik d={kayit.ses ? I.ses : I.sessiz} /></button>
    </div>
    {ac === 'araba' && <div className="surpanel" role="group" aria-label="Araba"><div className="bakis">{TURLER.map((t, i) => <button key={t.ad} aria-pressed={kayit.tip === i} onClick={() => deg(() => { kayit.tip = i; })}>{t.ad}</button>)}</div><div className="renkler">{RENKLER.map((r, i) => <button key={r} aria-label={['Beyaz', 'Siyah', 'Kırmızı', 'Lacivert', 'Gri', 'Altın'][i]} aria-pressed={kayit.renk === i} style={{ background: r }} onClick={() => deg(() => { kayit.renk = i; })} />)}</div></div>}
    {ac === 'yaris' && <div className="surpanel" role="group" aria-label="Yarışlar">{oyun.veri?.tur.map((t, i) => <button key={t.ad} className="tur" onClick={() => { setAc(''); oyun.istek = { tur: i }; }}><b>{t.ad}</b><span>{(t.boy / 1000).toFixed(1).replace('.', ',')} km{kayit.rekor[t.ad] ? `, rekor ${sure(kayit.rekor[t.ad])}` : ''}</span></button>)}<p>Yarışı bırakmak için yola dön düğmesine basın.</p></div>}
    <div className="pedal"><button className="elfr" aria-label="El freni" {...bas(v => { oyun.el = v; })}>El freni</button><button className="korna" aria-label="Korna" {...bas(v => { oyun.korna = v; })}><Ik d={I.korna} /></button><button className="fren" aria-label="Fren ve geri" {...ped('f')}>{kon === 'ok' ? <Ik d={I.okAlt} /> : 'Fren'}</button><button className="gaz" aria-label="Gaz" {...ped('g')}>{kon === 'ok' ? <Ik d={I.okUst} /> : 'Gaz'}</button></div>
    {!haz && <p className="mesaj">Harita hazırlanıyor</p>}
    {ip && haz && <p className="ipucu"><span className="fare">W gaz, S fren ve geri, A D direksiyon, boşluk el freni, C kamera, R yola dön.</span><span className="dok">Sol elle direksiyon, sağ elle gaz ve fren. Durunca fren geri gider. Kontrolleri ayarlardan değiştirebilirsiniz.</span></p>}
    {kon === 'ok' ? <OkTuslari /> : <Joystick />}
  </>;
}
export default function Arayuz() {
  const { veri, mod, panel, set, hazir, daire, gir, ucus, surus } = useS(), { progress } = useProgress(), d = veri?.daireler.find(q => q.kod === daire);
  useEffect(() => { if (innerWidth > 900 && innerHeight > 560) set({ panel: true }); }, [set]);
  return <div className={'ui ' + mod}>
    {!hazir && <div className="yukle"><div><Logo /><div className="cubuk"><i style={{ width: Math.max(6, progress) + '%' }} /></div><p>3B model yükleniyor</p></div></div>}
    {veri && mod === 'dis' && <>
      <h1 className="marka"><button aria-label="Ana sayfaya dön" onClick={anaSayfa}><Ik d={I.cik} /><Logo /></button></h1>
      {(d || panel) && <aside className={'panel' + (d ? ' kartli' : '')}>{d ? <Kart d={d} /> : <Liste />}</aside>}
      <Kars /></>}
    {mod === 'yuru' && <YuruArayuz key="y" />}
    {mod === 'uc' && <UcusArayuz key="u" />}
    {mod === 'sur' && <SurArayuz key="s" />}
    <nav className="arac" aria-label="Menü">{mod === 'dis' && <button className="dl" aria-expanded={panel} onClick={() => set({ panel: d ? true : !panel, daire: null })}>Daireler</button>}{mod === 'dis' && <button className="gez" aria-label="İçeriyi gez" onClick={() => { const v = d ?? veri?.daireler.find(q => q.kod === (IKI ? 'A6' : '5A')); if (v) gir(ilkOda(v), v.kat); }}><Ik d={I.ev} />Gez</button>}{mod === 'dis' && <button className="gez" aria-label="Serbest uçuş" onClick={ucus}><Ik d={I.uc} />Uç</button>}{mod === 'dis' && <button className="gez" aria-label="Araba sür" onClick={surus}><Ik d={I.araba} />Sür</button>}<Ayarlar /></nav>
  </div>;
}
