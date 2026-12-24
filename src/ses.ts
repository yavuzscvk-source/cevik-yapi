import { kayit, oyun } from './oyun';
// Motor, lastik, rüzgâr, korna ve altın sesi: dosya yok, hepsi tarayıcıda üretilir. Yalnız sürerken açık.
let k: AudioContext | null = null, ana: GainNode, m1: OscillatorNode, m2: OscillatorNode, sz: BiquadFilterNode, mg: GainNode, ln: GainNode, rg: GainNode, kg: GainNode;
export function sesAc() {
  try {
    if (!k) {
      k = new AudioContext(); ana = k.createGain(); ana.gain.value = 0; ana.connect(k.destination); const osc = (t: OscillatorType, f: number, b: AudioNode) => { const o = k!.createOscillator(); o.type = t; o.frequency.value = f; o.connect(b); o.start(); return o; }, gn = (v: number, b: AudioNode) => { const g = k!.createGain(); g.gain.value = v; g.connect(b); return g; };
      mg = gn(.12, ana); sz = k.createBiquadFilter(); sz.type = 'lowpass'; sz.frequency.value = 400; sz.connect(mg); m1 = osc('sawtooth', 55, sz); m2 = osc('square', 27, gn(.5, sz));
      const b = k.createBuffer(1, k.sampleRate * 2, k.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const gur = (f: number, q: number, h: GainNode) => { const s = k!.createBufferSource(), z = k!.createBiquadFilter(); s.buffer = b; s.loop = true; z.type = 'bandpass'; z.frequency.value = f; z.Q.value = q; s.connect(z).connect(h); s.start(); }; ln = gn(0, ana); gur(1500, 5, ln); rg = gn(0, ana); gur(420, .5, rg); kg = gn(0, ana); osc('square', 392, kg); osc('square', 494, kg);
    }
    void k.resume();
  } catch { k = null; }
}
export const sesKapat = () => { if (k) { ana.gain.setTargetAtTime(0, k.currentTime, .05); setTimeout(() => void k?.suspend(), 250); } };
let vites = 0;
export function sesGuncelle(hiz: number, kay: number, toprak: boolean) {
  if (!k) return; const t = k.currentTime, v = Math.abs(hiz), S = [0, 7, 14, 22, 31, 42, 90]; ana.gain.setTargetAtTime(kayit.ses ? .55 : 0, t, .08); if (v > S[vites + 1] && vites < 5) vites++; else if (vites && v < S[vites] - 2) vites--;
  const d = Math.min(1.15, (v - S[vites] * .72) / (S[vites + 1] - S[vites] * .72)), f = 34 + 78 * Math.max(0, d) + (oyun.gaz > 0 ? 5 : 0); m1.frequency.setTargetAtTime(f * 1.5, t, .06); m2.frequency.setTargetAtTime(f * .75, t, .06); sz.frequency.setTargetAtTime(260 + 900 * Math.max(0, d) + (oyun.gaz > 0 ? 500 : 0), t, .06); mg.gain.setTargetAtTime(.07 + (oyun.gaz > 0 ? .07 : 0), t, .08);
  ln.gain.setTargetAtTime(toprak ? 0 : Math.min(.16, Math.max(0, kay - 1.6) * .035), t, .05); rg.gain.setTargetAtTime(Math.min(.2, v / 260 + (toprak ? v / 90 : 0)), t, .1); kg.gain.setTargetAtTime(oyun.korna ? .06 : 0, t, .01);
}
/** Kısa sesler: altın (çınlama), kapı, çarpma */
export function cal(ad: 'altin' | 'kapi' | 'carp', g = 1) {
  if (!k || !kayit.ses) return; const t = k.currentTime, o = k.createOscillator(), h = k.createGain(); h.connect(ana); o.connect(h); o.type = ad === 'carp' ? 'triangle' : 'sine'; const f = ad === 'altin' ? [988, 1319] : ad === 'kapi' ? [659, 988] : [120, 45]; o.frequency.setValueAtTime(f[0], t); o.frequency.setValueAtTime(f[1], t + (ad === 'carp' ? .05 : .07)); h.gain.setValueAtTime((ad === 'carp' ? .8 : .22) * Math.min(1, g), t); h.gain.exponentialRampToValueAtTime(.001, t + (ad === 'kapi' ? .5 : .3)); o.start(t); o.stop(t + .55);
}
