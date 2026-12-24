// Gezme: oda düğmesine/yere dokununca bulunan yol gerçekten yürünebiliyor mu (iki proje, her daire ve oda)
import test from 'node:test'; import assert from 'node:assert'; import { rolldown } from 'rolldown'; import fs from 'node:fs';
for (const [id, dosya] of [['cevik-yapi', 'plan'], ['saricalar', 'saricalar']]) {
  globalThis.__proje = { id, plan: JSON.parse(fs.readFileSync(`data/${dosya}.json`)) }; const b = await rolldown({ input: { f: 'src/fizik.ts', v: 'src/veri.ts' } }), { output } = await b.generate({ format: 'esm', dir: '.ara_' + id }), K = `.ara_${id}`; fs.mkdirSync(K, { recursive: true }); for (const o of output) fs.writeFileSync(`${K}/${o.fileName}`, o.code); const F = await import(`../${K}/f.js`), V = await import(`../${K}/v.js`); fs.rmSync(K, { recursive: true });
  const yuru = (q, yol) => { for (const [x, z] of yol) for (let i = 0; i < 900 && Math.hypot(x - q.x, z - q.z) > .1; i++) { const d = Math.hypot(x - q.x, z - q.z), s = Math.min(.05, d); F.adimla(q, (x - q.x) / d * s, (z - q.z) / d * s, true); } };
  test(`${id}: düğmeyle her odaya yürünür`, () => {
    let sayi = 0, sure = 0; const hata = [];
    for (const k of id === 'saricalar' ? [1, 2, 3, 4, 5] : [3]) { const l = V.katPlani(k).odalar;
      for (const g of id === 'saricalar' ? [1, 2] : [1]) { const hol = V.nokta(id === 'saricalar' ? 'hol' + g : 'hol', k); if (!hol) continue; const lift = V.ASANSOR.find(a => a.giris === g), h = l.filter(o => o.daire && (id !== 'saricalar' || (o.daire[0] === 'A' ? 1 : o.daire[0] === 'B' ? 2 : 0) === g) || (o.ad === 'Ortak teras' && o.giris === g)).map(o => [o.id, V.nokta(o.id, k)]); h.push(['asansor', { x: lift.p[0], z: lift.p[1] }]);
        for (const [ad, n] of h) for (const [a, c, y] of [[hol, n, 'gidiş'], [n, hol, 'dönüş']]) { const q = { x: a.x, z: a.z, y: V.katKot(k), dis: false, kat: k }, t = performance.now(), yol = F.yolBul(q, c.x, c.z, true, .3); sure = Math.max(sure, performance.now() - t); sayi++; if (!yol) { hata.push(`${k} ${ad} ${y}: yol yok`); continue; } yuru(q, yol); const m = Math.hypot(q.x - c.x, q.z - c.z); if (m > .35) hata.push(`${k} ${ad} ${y}: ${m.toFixed(2)} m kaldı`); } } }
    console.log(id, sayi, 'yol, en uzun hesap', sure.toFixed(0), 'ms'); assert.deepEqual(hata, []); assert.ok(sayi > 10);
  });
}
