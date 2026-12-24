// Sarıcalar: katlar arası yürüyüş, duvar geçirmezlik ve odalara erişim (src/fizik.ts + data/saricalar.json)
import test from 'node:test'; import assert from 'node:assert'; import { rolldown } from 'rolldown'; import fs from 'node:fs';
const plan = JSON.parse(fs.readFileSync('data/saricalar.json')); globalThis.__proje = { id: 'saricalar', plan };
const b = await rolldown({ input: 'src/fizik.ts' }); const { output } = await b.generate({ format: 'esm' }); fs.writeFileSync('.ara_fizik2.mjs', output[0].code); const F = await import('../../.ara_fizik2.mjs'); fs.rmSync('.ara_fizik2.mjs');
const kot0 = k => plan.kot.ilk + (k - 1) * plan.kot.kat, katBul = y => [1, 2, 3, 4, 5].reduce((a, k) => Math.abs(kot0(k) - y) < Math.abs(kot0(a) - y) ? k : a, 1), orta = p => [p.reduce((a, v) => a + v[0], 0) / p.length, p.reduce((a, v) => a + v[1], 0) / p.length];
const ic = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const adim = (q, dx, dz) => F.adimla(Object.assign(q, { dis: q.dis ?? false, kat: q.kat ?? 1 }), dx, dz, false);
const git = (q, [x, z]) => { for (let i = 0; i < 500 && Math.hypot(x - q.x, z - q.z) > .06; i++) { const d = Math.hypot(x - q.x, z - q.z), s = Math.min(.05, d); adim(q, (x - q.x) / d * s, (z - q.z) / d * s); } return Math.hypot(x - q.x, z - q.z); };
for (const [n, m] of plan.merdiven.entries()) test(`merdiven ${n + 1}: ${m.alt}. düzeyden ${m.ust}. düzeye çıkılır, inilir`, () => {
  const yol = m.basamak.map(orta), q = { x: yol[0][0], z: yol[0][1], y: kot0(m.alt) };
  for (let k = m.alt; k < m.ust; k++) { for (const [i, p] of yol.entries()) assert.ok(git(q, p) < .2, `${k} çıkış, basamak ${i}: ${q.x.toFixed(2)},${q.z.toFixed(2)},${q.y.toFixed(2)}`); const s = yol.at(-1), t = yol.at(-2); for (let i = 0; i < 14; i++) adim(q, (s[0] - t[0]) * .2, (s[1] - t[1]) * .2); assert.ok(Math.abs(q.y - kot0(k + 1)) < .2, `kot ${q.y} / ${kot0(k + 1)}`); if (k + 1 < m.ust) { q.x = yol[0][0]; q.z = yol[0][1]; q.y = kot0(k + 1); } }
  q.y = kot0(m.ust); [q.x, q.z] = yol.at(-1); for (const p of [...yol].reverse()) assert.ok(git(q, p) < .2, 'iniş'); assert.ok(q.y < kot0(m.ust - 1) + .3, `iniş kotu ${q.y}`);
});
test('odalarda rastgele yürüyünce bina dışına çıkılmaz', () => { let s = 7; const r = () => (s = s * 48271 % 2147483647) / 2147483647; const kotu = [];
  for (const [i, K] of plan.katlar.entries()) for (const o of K.odalar) { let [x, z] = orta(o.p), n = 0; while (!ic(x, z, o.p) && n++ < 300) { const a = o.p[n % o.p.length], b = o.p[(n * 3 + 1) % o.p.length]; x = (a[0] + b[0]) / 2 + (r() - .5) * .6; z = (a[1] + b[1]) / 2 + (r() - .5) * .6; } if (!ic(x, z, o.p)) continue; const q = { x, z, y: kot0(i + 1) }; let a = r() * 6.28; for (let t = 0; t < 900; t++) { if (r() < .03) a = r() * 6.28; adim(q, Math.cos(a) * .06, Math.sin(a) * .06); } const k = plan.katlar[katBul(q.y) - 1]; if (q.x < -18.6 || q.x > 20 || q.z < -9 || q.z > 5.6 || !k) kotu.push(`${i + 1} ${o.id} → ${q.x.toFixed(2)},${q.z.toFixed(2)}`); }
  assert.deepEqual(kotu, []); });
test('her odaya kapılardan girilir', () => { const kotu = [], A = .1; // 10 cm ızgarada taşma: duvar ve sabit donanım engel
  for (const [i, K] of plan.katlar.entries()) { const e = F.engeller(i + 1), S = [...e.kat, ...e.sabit], boş = (x, z) => S.every(([a, b, c, d]) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - u * t, z - b - v * t) > .195; }); const gor = new Set(), g = (x, z) => x + ',' + z, sira = [];
    for (const m of plan.merdiven) if (i + 1 >= m.alt && i + 1 <= m.ust) for (const p of [m.basamak[0], m.basamak.at(-1)]) { const [x, z] = orta(p); for (let a = -12; a <= 12; a++) for (let c = -12; c <= 12; c++) { const u = Math.round(x / A) + a, v = Math.round(z / A) + c; if (!gor.has(g(u, v)) && K.odalar.some(o => /hol|^D-/.test(o.id) && ic(u * A, v * A, o.p)) && boş(u * A, v * A)) { gor.add(g(u, v)); sira.push([u, v]); } } }
    while (sira.length) { const [x, z] = sira.pop(); for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + a, v = z + c; if (gor.has(g(u, v)) || Math.abs(u) > 220 || Math.abs(v) > 90 || !boş(u * A, v * A)) continue; gor.add(g(u, v)); sira.push([u, v]); } }
    for (const o of K.odalar) { if (/asansor|lift|kabin|otopark/i.test(o.id)) continue; let var_ = false; for (const k of gor) { const [x, z] = k.split(',').map(v => v * A); if (ic(x, z, o.p)) { var_ = true; break; } } if (!var_) kotu.push(`${i + 1}. düzey ${o.id}`); } }
  assert.deepEqual(kotu, []); });

test('dışarı çıkış: avlu kapısı, 2. giriş ve dükkândan sokağa yürünür, geri girilir', () => {
  const b = fs.readFileSync('public/model/saricalar/yer.bin'); F.yerAl(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); F.avluKapi.ac = 1; const yuru = (q, l, ad) => { for (const p of l) assert.ok(git(q, p) < .3, `${ad} → ${p}: ${q.x.toFixed(2)},${q.z.toFixed(2)},${q.y.toFixed(2)} dis ${q.dis}`); };
  const S = [-10.3, -11], q = { x: -9, z: -3, y: -2 }; yuru(q, [[-10.3, -5], [-10.3, -8], S], 'rampa'); assert.ok(q.dis && Math.abs(q.y + 1.66) < .2, `sokak kotu ${q.y}`); yuru(q, [[-10.3, -8], [-10.3, -5], [-9, -3]], 'rampa dönüş'); assert.ok(!q.dis && q.y === -2);
  F.avluKapi.ac = 0; git(q, S); assert.ok(q.z > -5.8, 'kapı kapalıyken geçilmez'); F.avluKapi.ac = 1; yuru(q, [[-10.3, -5], [-10.3, -8], S, [7, -11], [6.9, -8], [6.9, -4.7], [.57, -4.7], [.57, -3.2]], '2. giriş'); assert.ok(!q.dis && q.y === 1, `kot ${q.y}`);
  const d = { x: 16.6, z: 2.95, y: 4 }; yuru(d, [[17.5, 2.95], [21, 3.2]], 'dükkân'); assert.ok(d.dis); yuru(d, [[17.5, 2.95], [16.6, 2.95]], 'dükkân dönüş'); assert.ok(!d.dis);
});
