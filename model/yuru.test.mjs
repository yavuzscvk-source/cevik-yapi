// Yürüme mantığını (src/fizik.ts) gerçek plan verisiyle sınar
import test from 'node:test'; import assert from 'node:assert'; import { rolldown } from 'rolldown'; import fs from 'node:fs';
globalThis.__proje = { id: 'cevik-yapi', plan: JSON.parse(fs.readFileSync('data/plan.json')) }; const b = await rolldown({ input: 'src/fizik.ts' }); const { output } = await b.generate({ format: 'esm' }); fs.writeFileSync('.ara_fizik.mjs', output[0].code); const F = await import('../.ara_fizik.mjs'); fs.rmSync('.ara_fizik.mjs');
const plan = JSON.parse(fs.readFileSync('data/plan.json')), E = { zemin: F.engeller(0).kat, kat: F.engeller(3).kat, sabit: F.engeller(3).sabit }, kot0 = k => k ? 2.72 + (k - 1) * 3 : 0;
const katBul = y => [0, 1, 2, 3, 4, 5].reduce((a, k) => Math.abs(kot0(k) - y) < Math.abs(kot0(a) - y) ? k : a, 0);
const adim = (q, dx, dz) => { const l = katBul(q.y) === 0 ? [E.zemin] : [E.kat, E.sabit]; for (const [a, c] of [[dx, dz], [dx, 0], [0, dz]]) { const p = { x: q.x + a, z: q.z + c }; l.forEach(k => F.it(p, k)); const y = F.kot(p.x, p.z, q.y); if (y === null) continue; Object.assign(q, p, { y }); return; } };
const git = (q, [x, z]) => { for (let i = 0; i < 400 && Math.hypot(x - q.x, z - q.z) > .06; i++) { const d = Math.hypot(x - q.x, z - q.z), s = Math.min(.06, d); adim(q, (x - q.x) / d * s, (z - q.z) / d * s); } return Math.hypot(x - q.x, z - q.z); };
const orta = p => { const n = p.length; return [p.reduce((a, v) => a + v[0], 0) / n, p.reduce((a, v) => a + v[1], 0) / n]; };
test('merdivenle zeminden 5. kata çıkılır ve geri inilir', () => {
  const yol = plan.basamak.map(orta), hol = [(430 - 632) / 100, (610 - 762) / 100], q = { x: hol[0], z: hol[1], y: 0 };
  for (let k = 0; k < 5; k++) { for (const p of yol) assert.ok(git(q, p) < .15, `kat ${k} basamak ${yol.indexOf(p)} konum ${q.x.toFixed(2)},${q.z.toFixed(2)},${q.y.toFixed(2)}`); assert.ok(git(q, hol) < .1); assert.ok(Math.abs(q.y - kot0(k + 1)) < .01, `kat ${k + 1} kotu ${q.y}`); }
  for (let k = 5; k > 0; k--) { for (const p of [...yol].reverse()) assert.ok(git(q, p) < .15, `iniş ${k}`); git(q, hol); assert.ok(Math.abs(q.y - kot0(k - 1)) < .01, `iniş kotu ${q.y}`); }
});
test('son katta boşluğa, zeminde merdiven altına girilmez', () => { const yol = plan.basamak.map(orta); let q = { x: -2, z: -2.1, y: kot0(5) }; git(q, yol[0]); git(q, yol[2]); assert.ok(q.y > kot0(5) - .01); q = { x: -2, z: -2.1, y: 0 }; git(q, yol[15]); git(q, yol[13]); assert.ok(q.y < .4); });
test('rastgele yürüyüşte duvardan geçilmez', () => {
  let s = 5; const r = () => (s = s * 48271 % 2147483647) / 2147483647, ic = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  const bina = plan.plaka[0][0]; for (let n = 0; n < 60; n++) { const o = plan.odalar.filter(o => o.daire)[n % 12] ?? plan.odalar[0], [x, z] = orta(o.p), q = { x, z, y: kot0(3) }; if (!ic(x, z, o.p)) continue; let a = r() * 6.28; for (let i = 0; i < 1500; i++) { if (r() < .03) a = r() * 6.28; adim(q, Math.cos(a) * .065, Math.sin(a) * .065); } const kat = katBul(q.y); if (kat > 0) assert.ok(ic(q.x, q.z, bina), `dışarı çıktı ${o.id} ${q.x.toFixed(2)},${q.z.toFixed(2)}`); }
});
test('bahçe kapısından merdivene yol açıktır; araçların içinde kalınmaz', () => {
  const y = (q, h) => { for (let i = 0; i < 600 && Math.hypot(h[0] - q.x, h[1] - q.z) > .08; i++) { const d = Math.hypot(h[0] - q.x, h[1] - q.z), p = { x: q.x + (h[0] - q.x) / d * .05, z: q.z + (h[1] - q.z) / d * .05 }; for (const c of [...F.PARKLI, GELEN]) F.arac(p, c[0], c[1], c[2]); F.it(p, E.zemin); q.x = p.x; q.z = p.z; } return Math.hypot(h[0] - q.x, h[1] - q.z); };
  const GELEN = [2.12, -5, -Math.PI / 2], q = { x: -.9, z: -14 }; assert.ok(y(q, [-1.4, -4]) < .1, 'yaya yolu'); assert.ok(y(q, [-2.09, -1.8]) < .1, 'merdiven kapısı');
  for (const c of [...F.PARKLI, GELEN]) for (let i = 0; i < 40; i++) { const p = { x: c[0] + (i % 8 - 3.5) * .22, z: c[1] + (Math.floor(i / 8) - 2) * .9 }; for (let k = 0; k < 6; k++) { F.arac(p, c[0], c[1], c[2]); F.it(p, E.zemin); } assert.ok(!F.arac({ ...p }, c[0], c[1], c[2] ) || Math.abs(p.x - c[0]) > .9, `araç içinde ${p.x},${p.z}`); }
});
