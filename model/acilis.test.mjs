// Plan inmeden yüklenen dosyalar (ana sayfa, geri tuşu, durum) veri.ts'e doğrudan bağlanmamalı: bağlanırsa 3B hiç açılmaz.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
const kok = path.join(import.meta.dirname, '..'), bul = y => ['.ts', '.tsx', ''].map(u => y + u).find(q => fs.existsSync(q) && fs.statSync(q).isFile());
const bagli = y => [...fs.readFileSync(y, 'utf8').matchAll(/^(?:import|export)\s+(?!type\b)[^;]*?from\s+'(\.[^']+)'|;\s*import\s+(?!type\b)[^;]*?from\s+'(\.[^']+)'/gm)].map(m => bul(path.join(path.dirname(y), m[1] ?? m[2]))).filter(q => q && /\.tsx?$/.test(q));
for (const bas of ['app/Istemci.tsx', 'src/Uygulama.tsx', 'src/store.ts']) test('açılış: ' + bas + ' plandan önce yüklenebilir', () => {
  const gor = new Map([[path.join(kok, bas), []]]); for (const [y, iz] of gor) for (const q of bagli(y)) if (!gor.has(q)) gor.set(q, [...iz, path.basename(y)]);
  const v = gor.get(path.join(kok, 'src/veri.ts')); assert.equal(v, undefined, 'veri.ts erken yükleniyor: ' + v?.join(' → '));
});
