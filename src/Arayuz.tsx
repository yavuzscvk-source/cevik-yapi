'use client';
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
const I = { cik: 'M15 5l-7 7 7 7', harita: 'M9 4L3 6.5v13.5L9 17.5l6 2.5 6-2.5V4l-6 2.5zM9 4v13.5M15 6.5V20', ayar: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', kur: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14', ev: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', ust: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', gun: 'M12 7a5 5 0 100 10 5 5 0 000-10zM12 1v2M12 21v2M3 12H1M23 12h-2M5 5L3.6 3.6M20.4 20.4L19 19M19 5l1.4-1.4M3.6 20.4L5 19', dogum: 'M3 18h18M7 18a5 5 0 0110 0M12 9V3M9 6l3-3 3 3M4.5 11.5l1.5 1.2M19.5 11.5L18 12.7', batim: 'M3 18h18M7 18a5 5 0 0110 0M12 3v6M9 6l3 3 3-3M4.5 11.5l1.5 1.2M19.5 11.5L18 12.7', bulut: 'M7 19a4 4 0 01-.5-7.97A5.5 5.5 0 0117 10.5 4.2 4.2 0 0117 19zM9 5.2A4 4 0 0116 6', yagmur: 'M7 15a4 4 0 01-.5-7.97A5.5 5.5 0 0117 6.5 4.2 4.2 0 0117 15M8 18l-1 3M12.5 18l-1 3M17 18l-1 3', sis: 'M4 7h16M6 11h13M3 15h15M7 19h12', simsek: 'M7 14a4 4 0 01-.5-7.97A5.5 5.5 0 0117 5.5 4.2 4.2 0 0118 14M13 10l-3 5h4l-3 6', ay: 'M20 14.5A8.5 8.5 0 119.5 4 7 7 0 0020 14.5z', mob: 'M5 11V7a2 2 0 012-2h10a2 2 0 012 2v4M3 12a2 2 0 014 0v3h10v-3a2 2 0 014 0v6H3zM6 18v2M18 18v2', uc: 'M21 3L3 10.5l7 3.5 3.5 7zM10 14L21 3', yukari: 'M6 15l6-6 6 6', asagi: 'M6 9l6 6 6-6', don: 'M20 12a8 8 0 11-2.5-5.8M20 3v4h-4', x: 'M6 6l12 12M18 6L6 18', liste: 'M4 6h16M4 12h16M4 18h16', bak: 'M12 5v14M5 12h14' };

const ARAC = [['Nissan Sylphy ev 2018', 'Davidson', '26b14a10024e4a3ca5f27af75b0d6d88'], ['Kia Sportage (SL 2011-2014)', 'farhad.Guli', 'f15205a444fb42f7a2ebf6765a36026a'], ['Gourami - Luxury Saloon', 'Fishboe', 'bf29aca039c447ab913608e3f6818875'], ['Mercedes S-class', 'SipanBareyan', '8095e37cc664438d9e0995481280da97']];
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
const GUCLER: [Guc, string, string][] = [['serin', 'Serin', 'Telefon ısınmasın, pil uzun gitsin.'], ['denge', 'Dengeli', 'Net görüntü, telefonu yormaz.'], ['tam', 'En yüksek', 'En iyi görüntü. Telefonu ısıtabilir.']];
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
      {mod !== 'dis' && <BakisAyar />}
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
export default function Arayuz() {
  const { veri, mod, panel, set, hazir, daire, gir, ucus } = useS(), { progress } = useProgress(), d = veri?.daireler.find(q => q.kod === daire);
  useEffect(() => { if (innerWidth > 900 && innerHeight > 560) set({ panel: true }); }, [set]);
  return <div className={'ui ' + mod}>
    {!hazir && <div className="yukle"><div><Logo /><div className="cubuk"><i style={{ width: Math.max(6, progress) + '%' }} /></div><p>3B model yükleniyor</p></div></div>}
    {veri && mod === 'dis' && <>
      <h1 className="marka"><button aria-label="Ana sayfaya dön" onClick={anaSayfa}><Ik d={I.cik} /><Logo /></button></h1>
      {(d || panel) && <aside className={'panel' + (d ? ' kartli' : '')}>{d ? <Kart d={d} /> : <Liste />}</aside>}
      <Kars /></>}
    {mod === 'yuru' && <YuruArayuz key="y" />}
    {mod === 'uc' && <UcusArayuz key="u" />}
    <nav className="arac" aria-label="Menü">{mod === 'dis' && <button className="dl" aria-expanded={panel} onClick={() => set({ panel: d ? true : !panel, daire: null })}>Daireler</button>}{mod === 'dis' && <button className="gez" aria-label="İçeriyi gez" onClick={() => { const v = d ?? veri?.daireler.find(q => q.kod === (IKI ? 'A6' : '5A')); if (v) gir(ilkOda(v), v.kat); }}><Ik d={I.ev} />Gez</button>}{mod === 'dis' && <button className="gez" aria-label="Serbest uçuş" onClick={ucus}><Ik d={I.uc} />Uç</button>}<Ayarlar /></nav>
  </div>;
}
