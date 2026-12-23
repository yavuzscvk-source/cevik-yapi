// out/ içindeki dosyaların özetini çıkarıp out/sw.js üretir (npm run build'in son adımı)
import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto';
const DISARI = /(^|\/)(sw\.js|404\.html|_not-found.*|\.nojekyll|.*\.txt|.*\.map)$/;
const gez = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? gez(path.join(d, f.name)) : path.join(d, f.name));
fs.copyFileSync('uygulama/gizlilik.html', 'out/gizlilik.html'); // App Store'un istediği sayfa
const l = gez('out').map(f => path.relative('out', f).split(path.sep).join('/')).filter(y => !DISARI.test(y)).sort();
const d = Object.fromEntries(l.map(y => [y, createHash('sha256').update(fs.readFileSync('out/' + y)).digest('hex').slice(0, 10)]));
const s = fs.readFileSync('uygulama/sw.js', 'utf8'); if (!s.includes('DOSYA = {}')) throw new Error('sw.js: DOSYA tablosu bulunamadı');
fs.writeFileSync('out/sw.js', s.replace('DOSYA = {}', () => 'DOSYA = ' + JSON.stringify(d))); fs.writeFileSync('out/.nojekyll', '');
console.log(`sw.js: ${l.length} dosya, ${(l.reduce((t, y) => t + fs.statSync('out/' + y).size, 0) / 1e6).toFixed(1)} MB`);
