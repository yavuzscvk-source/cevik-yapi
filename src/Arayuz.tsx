'use client';
import { useEffect, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { giris, useS, type Zaman } from './store';
import { havaYukle } from './Hava';
import { LOGO } from './logo';
import { DURUM, NOKTA, plan, type Daire, type P2 } from './veri';

const yol = (p: P2[]) => 'M' + p.map(q => q.join(',')).join('L') + 'Z', m2 = (v: number) => v.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' m²';
const orta = (p: P2[]) => { let a = 0, x = 0, y = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const f = p[j][0] * p[i][1] - p[i][0] * p[j][1]; a += f; x += (p[j][0] + p[i][0]) * f; y += (p[j][1] + p[i][1]) * f; } return [x / (3 * a), y / (3 * a)]; };
const KISA: Record<string, string> = { 'Salon-mutfak': 'Salon-mutfak', 'Yatak odası': 'Yatak', 'Yatak odası 2': 'Yatak 2', Banyo: 'Banyo', Antre: 'Antre', Balkon: 'Balkon' };

export function Plan2D({ tip, konum, sec }: { tip: 'A' | 'B' | null; konum?: boolean; sec?: (oda: string) => void }) {
  const ok = useRef<SVGGElement>(null);
  useEffect(() => { if (!konum) return; let id = 0; const f = () => { ok.current?.setAttribute('transform', `translate(${giris.x} ${giris.z}) rotate(${-giris.yaw * 57.2958})`); id = requestAnimationFrame(f); }; f(); return () => cancelAnimationFrame(id); }, [konum]);
  const kutu = tip === 'A' ? '-6.8 -8.75 13.8 8.85' : tip === 'B' ? '-7 -.35 10.7 9.1' : '-7 -8.8 14 17.6';
  return <svg className="plan" viewBox={kutu} role="img" aria-label={tip ? `${tip === 'A' ? '2+1' : '1+1'} daire planı` : 'Kat planı'}>
    {plan.plaka.map((p, i) => <path key={i} d={p.map(yol).join('')} className="p-zemin" />)}
    {plan.odalar.map(o => <path key={o.id} d={yol(o.p)} className={'p-oda' + (tip && o.daire !== tip ? ' sonuk' : '') + (o.ad === 'Balkon' ? ' balkon' : '')} onClick={sec && NOKTA[o.id] ? () => sec(o.id) : undefined} style={sec && NOKTA[o.id] ? { cursor: 'pointer' } : undefined} />)}
    {plan.basamak.map((b, i) => <path key={i} d={yol(b)} className="p-ince" />)}
    {plan.duvar.map((p, i) => <path key={i} d={p.map(yol).join('')} className="p-duvar" fillRule="evenodd" />)}
    {plan.pencereler.map((p, i) => <path key={i} d={yol(p)} className="p-pencere" />)}
    {plan.kapilar.filter(k => k.ac).map(k => { const y = k.mentese![1] === '+' ? 1 : -1, u = k.mentese![0] === 'x' ? [1, 0] : [0, 1], h = [k.c[0] + u[0] * y * k.w / 2, k.c[1] + u[1] * y * k.w / 2], a = [h[0] + k.ac![0] * k.w, h[1] + k.ac![1] * k.w], b = [k.c[0] - u[0] * y * k.w / 2, k.c[1] - u[1] * y * k.w / 2], c = (a[0] - h[0]) * (b[1] - h[1]) - (a[1] - h[1]) * (b[0] - h[0]); return <path key={k.id} d={`M${h}L${a}A${k.w},${k.w} 0 0 ${c > 0 ? 1 : 0} ${b}`} className="p-kapi" />; })}
    {plan.odalar.filter(o => o.etiket && o.id !== 'asansor' && (!tip || o.daire === tip)).map(o => { const [x, y] = orta(o.p), k = o.ad === 'Balkon' || o.ad === 'Antre' || o.ad === 'Banyo'; return <text key={o.id} x={x} y={y} className={k ? 'k' : ''}><tspan x={x}>{KISA[o.ad]}</tspan><tspan x={x} dy={tip ? '.42' : '.5'} className="a">{o.etiket!.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</tspan></text>; })}
    {konum && <g ref={ok}><path d="M0,-.95L.5,.45L0,.18L-.5,.45Z" className="p-ben" /></g>}
  </svg>;
}

const Logo = () => <svg className="logo" viewBox={LOGO.kutu} role="img" aria-label="Çevik Yapı"><path d={LOGO.yazi} fillRule="evenodd" fill="#111" /><rect x={LOGO.kare[0]} y={LOGO.kare[1]} width={LOGO.kare[2]} height={LOGO.kare[3]} fill="#e04a29" /></svg>;
const Ik = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
const I = { ev: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', ust: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', gun: 'M12 7a5 5 0 100 10 5 5 0 000-10zM12 1v2M12 21v2M3 12H1M23 12h-2M5 5L3.6 3.6M20.4 20.4L19 19M19 5l1.4-1.4M3.6 20.4L5 19', dogum: 'M3 18h18M7 18a5 5 0 0110 0M12 9V3M9 6l3-3 3 3M4.5 11.5l1.5 1.2M19.5 11.5L18 12.7', batim: 'M3 18h18M7 18a5 5 0 0110 0M12 3v6M9 6l3 3 3-3M4.5 11.5l1.5 1.2M19.5 11.5L18 12.7', bulut: 'M7 19a4 4 0 01-.5-7.97A5.5 5.5 0 0117 10.5 4.2 4.2 0 0117 19zM9 5.2A4 4 0 0116 6', yagmur: 'M7 15a4 4 0 01-.5-7.97A5.5 5.5 0 0117 6.5 4.2 4.2 0 0117 15M8 18l-1 3M12.5 18l-1 3M17 18l-1 3', ay: 'M20 14.5A8.5 8.5 0 119.5 4 7 7 0 0020 14.5z', mob: 'M5 11V7a2 2 0 012-2h10a2 2 0 012 2v4M3 12a2 2 0 014 0v3h10v-3a2 2 0 014 0v6H3zM6 18v2M18 18v2', don: 'M20 12a8 8 0 11-2.5-5.8M20 3v4h-4', x: 'M6 6l12 12M18 6L6 18', liste: 'M4 6h16M4 12h16M4 18h16', bak: 'M12 5v14M5 12h14' };

function Satir({ d }: { d: Daire }) { const { daire, daireSec, veri } = useS(); return <button className={'dr ' + d.durum} aria-pressed={daire === d.kod} onClick={() => daireSec(d.kod)}><b>{veri!.tipler[d.tip].ad}</b><span>{DURUM[d.durum]}</span></button>; }
function Liste() {
  const { veri, kat, katSec, gir, set } = useS(); if (!veri) return null;
  return <div className="liste" role="group" aria-label="Kat ve daire seçimi">
    {[5, 4, 3, 2, 1].map(k => <div key={k} className={'kt' + (kat === k ? ' on' : '')}><button className="kn" onClick={() => katSec(kat === k ? null : k)} aria-pressed={kat === k}>{k}. kat{k >= 3 && <i>deniz</i>}</button>{veri.daireler.filter(d => d.kat === k).map(d => <Satir key={d.kod} d={d} />)}</div>)}
    <div className="kt"><button className="kn">Zemin</button><button className="dr oto" onClick={() => { set({ panel: false }); gir('otopark', 0); }}><b>Açık otopark</b><span>Yürüyerek gez</span></button></div>
  </div>;
}
function Kart({ d }: { d: Daire }) {
  const { veri, set, gir, kars } = useS(), t = veri!.tipler[d.tip], p = veri!.proje, secili = kars.includes(d.kod);
  const msj = encodeURIComponent(`Merhaba, ${p.ad} ${d.kat}. kat ${t.ad} daire (${d.kod}) hakkında bilgi almak istiyorum.`);
  return <section className="kart" aria-label={`${d.kat}. kat ${t.ad}`}>
    <header><div><h2>{t.ad} daire, {d.kat}. kat</h2><p className={'durum ' + d.durum}>{DURUM[d.durum]}{p.ornekVeri && ' (örnek)'}</p></div><button className="ik" aria-label="Kapat" onClick={() => set({ daire: null })}><Ik d={I.x} /></button></header>
    <Plan2D tip={d.tip} sec={o => gir(o, d.kat)} />
    <dl><div><dt>Odalar toplamı</dt><dd>{m2(t.net)}</dd></div><div><dt>Balkon</dt><dd>{m2(t.balkon)}</dd></div>{t.brut && <div><dt>Brüt</dt><dd>{m2(t.brut)}</dd></div>}<div><dt>Manzara</dt><dd>{d.deniz ? 'Deniz' : 'Çevre'}</dd></div>{d.fiyat && <div><dt>Fiyat</dt><dd>{d.fiyat}</dd></div>}</dl>
    <p className="kucuk">{t.oda}. {t.cephe}.</p>
    <div className="dg"><button className="ana" onClick={() => gir(d.tip + '-salon', d.kat)}>Daireyi gez</button><button onClick={() => set({ kars: secili ? kars.filter(k => k !== d.kod) : [...kars, d.kod].slice(-3) })} aria-pressed={secili}>{secili ? 'Karşılaştırmada' : 'Karşılaştır'}</button>{p.whatsapp && <a className="wa" href={`https://wa.me/${p.whatsapp}?text=${msj}`} target="_blank" rel="noreferrer">WhatsApp</a>}{p.telefon && <a href={`tel:${p.telefon}`}>Ara</a>}{process.env.NEXT_PUBLIC_YAZDIR === '1' && <button onClick={() => window.print()}>Föyü yazdır / PDF</button>}</div>
  </section>;
}
function Kars() {
  const { kars, veri, set, daireSec } = useS(), [ac, setAc] = useState(false); if (kars.length < 2 || !veri) return null; const l = kars.map(k => veri.daireler.find(d => d.kod === k)!);
  if (!ac) return <button className="kars-ac" onClick={() => setAc(true)}>{l.length} daireyi karşılaştır</button>;
  const s: [string, (d: Daire) => string][] = [['Tip', d => veri.tipler[d.tip].ad], ['Kat', d => d.kat + '.'], ['Odalar', d => m2(veri.tipler[d.tip].net)], ['Balkon', d => m2(veri.tipler[d.tip].balkon)], ['Deniz', d => (d.deniz ? 'Var' : 'Yok')], ['Durum', d => DURUM[d.durum]]];
  return <div className="kars" role="dialog" aria-label="Daire karşılaştırma"><header><h2>Karşılaştırma</h2><button className="ik" aria-label="Kapat" onClick={() => setAc(false)}><Ik d={I.x} /></button></header><table><thead><tr><th />{l.map(d => <th key={d.kod}><button onClick={() => { setAc(false); daireSec(d.kod); }}>{d.kod}</button></th>)}</tr></thead><tbody>{s.map(([b, f]) => <tr key={b}><th>{b}</th>{l.map(d => <td key={d.kod}>{f(d)}</td>)}</tr>)}</tbody></table><button onClick={() => { set({ kars: [] }); setAc(false); }}>Listeyi temizle</button></div>;
}
const ANLAR: [Zaman, string, string][] = [['dogum', 'Gün doğumu', I.dogum], ['acik', 'Güneşli', I.gun], ['gunduz', 'Parçalı bulutlu', I.bulut], ['yagmur', 'Yağmurlu', I.yagmur], ['batim', 'Gün batımı', I.batim], ['gece', 'Gece', I.ay]];
function Saat() {
  const { zaman, set } = useS(), [ac, setAc] = useState(false), r = useRef<HTMLDivElement>(null), [, ad, ik] = ANLAR.find(a => a[0] === zaman)!;
  useEffect(() => { if (!ac) return; const k = (e: Event) => { if (!r.current?.contains(e.target as Node) || (e as KeyboardEvent).key === 'Escape') setAc(false); }; addEventListener('pointerdown', k); addEventListener('keydown', k); return () => { removeEventListener('pointerdown', k); removeEventListener('keydown', k); }; }, [ac]);
  return <div className="saat" ref={r}>{ac && <div className="anlar" role="group" aria-label="Günün saati ve hava">{ANLAR.map(([k, a, i]) => <button key={k} aria-pressed={k === zaman} onClick={() => { set({ zaman: k }); setAc(false); }}><Ik d={i} />{a}</button>)}</div>}<button aria-expanded={ac} aria-label={`Saat ve hava: ${ad}`} onClick={() => { if (!ac) ANLAR.forEach(([k], i) => setTimeout(() => havaYukle(k), i * 150)); setAc(!ac); }}><Ik d={ik} /><span>{zaman === 'gunduz' ? 'Bulutlu' : ad}</span></button></div>;
}
function Joystick() {
  const r = useRef<HTMLDivElement>(null), t = useRef<HTMLDivElement>(null), id = useRef(-1);
  const g = (e: React.PointerEvent) => { if (e.pointerId !== id.current) return; const b = r.current!.getBoundingClientRect(), R = b.width / 2; let x = (e.clientX - b.left - R) / (R * .72), y = (e.clientY - b.top - R) / (R * .72); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } giris.jx = x; giris.jy = -y; t.current!.style.transform = `translate(${x * R * .55}px,${y * R * .55}px)`; };
  const b = () => { id.current = -1; giris.jx = giris.jy = 0; if (t.current) t.current.style.transform = ''; }; useEffect(() => b, []);
  return <div className="joy" ref={r} aria-label="Yürüme kolu" onPointerDown={e => { id.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); g(e); }} onPointerMove={g} onPointerUp={b} onPointerCancel={b}><div ref={t} /></div>;
}
function YuruArayuz() {
  const { oda, yuruKat, lift, gir, cik, set, isinla } = useS(), [har, setHar] = useState(true), [ipucu, setIp] = useState(true), o = plan.odalar.find(q => q.id === oda), tip = o?.daire ?? null;
  useEffect(() => { const t = setTimeout(() => setIp(false), 7000); return () => clearTimeout(t); }, []);
  useEffect(() => { if (innerWidth < 760 && innerHeight < 700) setHar(false); }, []);
  const katGit = (k: number) => { const n = NOKTA.hol; set({ yuruKat: k, isinla: { x: n.x, z: n.z - 1, yaw: -Math.PI / 2, kat: k, n: (isinla?.n ?? 0) + 1000 } }); };
  return <>
    <div className="yer"><button className="cik" onClick={cik}>Dışarı çık</button><p><b>{yuruKat ? `${yuruKat}. kat` : 'Zemin'}{tip ? `, ${tip === 'A' ? '2+1' : '1+1'}` : ''}</b>{o ? o.ad : yuruKat ? '' : 'Açık otopark'}</p></div>
    {yuruKat > 0 && <div className={'harita' + (har ? '' : ' kapali')}>{har && <Plan2D tip={null} konum sec={k => gir(k, yuruKat)} />}<button onClick={() => setHar(!har)}>{har ? 'Haritayı gizle' : 'Harita'}</button></div>}
    {lift && <div className="lift" role="group" aria-label="Asansör"><span>Asansör</span>{[0, 1, 2, 3, 4, 5].map(k => <button key={k} disabled={k === yuruKat} onClick={() => katGit(k)}>{k || 'Z'}</button>)}</div>}
    {ipucu && <p className="ipucu"><span className="fare">W A S D ile yürüyün, fareyi basılı tutup bakın.{yuruKat > 0 && ' Haritada odaya tıklayarak ışınlanın.'}</span><span className="dok">Soldaki kolla yürüyün, ekranı kaydırarak bakın.{yuruKat > 0 && ' Haritada odaya dokunarak ışınlanın.'}</span></p>}
    <Joystick />
  </>;
}
export default function Arayuz() {
  const s = useS(), { veri, mod, panel, set, mobilya, donus, hazir, bak } = s, { progress } = useProgress(), d = veri?.daireler.find(q => q.kod === s.daire);
  return <div className={'ui ' + mod}>
    {!hazir && <div className="yukle"><div><Logo /><div className="cubuk"><i style={{ width: Math.max(6, progress) + '%' }} /></div><p>3B model yükleniyor</p></div></div>}
    {veri && mod === 'dis' && <>
      <aside className={'panel' + (panel ? ' acik' : '') + (d ? ' kartli' : '')}>
        <div className="bas"><div><h1 className="gizli">{veri.proje.ad}</h1><Logo /><p>{veri.proje.konum}. 5 kat, 10 daire.</p></div><button className="mob-ac" onClick={() => set({ panel: !panel, daire: null })} aria-expanded={panel}>{panel ? 'Kapat' : 'Daireler'}</button></div>
        <div className="govde">{d ? <Kart d={d} /> : <><Liste /><p className="kucuk">Satış durumları örnektir. İç mekân, cephe ve çevre tasarımı temsilidir; oda ölçüleri mimari plandan alınmıştır.</p></>}</div>
      </aside><Kars /></>}
    {mod === 'yuru' && <YuruArayuz key="y" />}
    <nav className="arac" aria-label="Görünüm">
      {mod === 'dis' && <><button onClick={() => bak('genel')}><Ik d={I.ev} /><span>Bina</span></button><button onClick={() => bak('ust')}><Ik d={I.ust} /><span>Üstten</span></button><button aria-pressed={donus} onClick={() => set({ donus: !donus })}><Ik d={I.don} /><span>Tanıtım</span></button></>}
      <Saat />
      <button aria-pressed={mobilya} onClick={() => set({ mobilya: !mobilya })}><Ik d={I.mob} /><span>{mobilya ? 'Mobilyalı' : 'Boş'}</span></button>
    </nav>
  </div>;
}
