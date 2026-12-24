// Haritada iç içe geçen araç, ağaç, lamba, bina ve yol kalmaz
import test from 'node:test'; import assert from 'node:assert/strict'; import { cakis } from './cakis.mjs';
for (const [ad, yol] of [['Susanoğlu', './cevre.mjs'], ['Sarıcalar', './saricalar/cevre.mjs']]) test(`iç içe geçme yok: ${ad}`, async () => {
  const m = await import(yol); m.cevre(); const k = Object.entries(cakis(m, m.UZAKSERIT)).filter(([, v]) => v.n); assert.deepEqual(k.map(([a, v]) => `${a} ${v.n} ${JSON.stringify(v.ornek)}`), []);
});
