import test from 'node:test'; import assert from 'node:assert/strict';
import { odalar, balkonlar, plan2D, duvar } from './kat.mjs'; import { alan } from './geo.mjs'; import { AYAK_SABIT, AYAK_MOB, AYAK_KOSE, } from './mobilya.mjs'; import { rk } from './kat.mjs'; import { m, KOT } from './plan.mjs';
test('oda alanları plan etiketine ±%4 uyuyor', () => { for (const o of [...odalar, ...balkonlar]) if (o.etiket) { const f = o.alan / o.etiket - 1; console.log(o.id.padEnd(10), o.etiket, o.alan.toFixed(2), (f * 100).toFixed(1) + '%'); assert.ok(Math.abs(f) < .04, o.id + ' ' + f); } });
test('kotlar planla aynı', () => { assert.deepEqual([0, 1, 2, 3, 4].map(k => +(KOT.ilk + k * KOT.kat).toFixed(2)), [2.72, 5.72, 8.72, 11.72, 14.72]); });
for (const mob of [false, true]) test(`kat holünden her odaya yürünebiliyor (mobilya: ${mob})`, () => {
  const d = plan2D(), R = .2, seg = []; const ek = p => p.forEach((a, i) => seg.push([a, p[(i + 1) % p.length]]));
  d.engel.flat().forEach(r => ek(r.slice(0, -1))); d.korkuluk.forEach(k => k.slice(1).forEach((b, i) => seg.push([k[i], b])));
  for (const k of d.kapilar) if (k.tip === 'surme') seg.push(surme(k));
  const kutu = rk([...AYAK_SABIT, ...(mob ? AYAK_MOB : [])]); if (mob) AYAK_KOSE.forEach(p => kutu.push(p.map(m))); kutu.forEach(ek);
  const uz = (p, [a, b]) => { const x = b[0] - a[0], z = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * z) / (x * x + z * z))); return Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * z); };
  const st = .06, g = new Set(), q = [m([335, 918]).map(v => Math.round(v / st))]; g.add(q[0].join());
  while (q.length) { const c = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [c[0] + a, c[1] + b], k = n.join(), p = n.map(v => v * st); if (g.has(k) || Math.abs(p[0]) > 9 || Math.abs(p[1]) > 10 || seg.some(s => uz(p, s) < R)) continue; g.add(k); q.push(n); } }
  const pts = [...g].map(k => k.split(',').map(v => v * st)), ins = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  for (const o of d.odalar) if (o.id !== 'asansor') { const n = pts.filter(p => ins(p, o.p)).length * st * st; console.log('  ', o.id, n.toFixed(1), 'm² yürünebilir'); assert.ok(n > .5, o.id + ' ulaşılamıyor'); }
  assert.ok(!pts.some(p => Math.abs(p[0]) > 8.5 || Math.abs(p[1]) > 9.5), 'binadan dışarı çıkılıyor');
});
export const surme = k => { const s = k.sabit ?? (k.id[0] === 'A' ? -1 : 1), a = s * .0, b = s * k.w / 2; return [[k.c[0] + k.u[0] * a, k.c[1] + k.u[1] * a], [k.c[0] + k.u[0] * b, k.c[1] + k.u[1] * b]]; };
