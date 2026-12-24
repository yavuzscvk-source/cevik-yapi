import react from '@vitejs/plugin-react';
import fs from 'fs';
// Tek klasörlük statik önizleme (onizleme-cikti/)
const paket = { name: 'paket', closeBundle() { for (const k of ['model', 'model/saricalar', 'doku']) for (const f of fs.readdirSync('onizleme-cikti/' + k)) if (/\.(glb|hdr|bin)$/.test(f)) { const y = `onizleme-cikti/${k}/${f}`; fs.writeFileSync(y + '.json', JSON.stringify(fs.readFileSync(y).toString('base64'))); fs.rmSync(y); } } };
export default { root: 'onizleme', base: './', publicDir: '../public', plugins: [react(), paket], define: { 'process.env.NEXT_PUBLIC_UYG': '"0"', 'process.env.NODE_ENV': '"production"' }, build: { outDir: '../onizleme-cikti', emptyOutDir: true, chunkSizeWarningLimit: 3000 } };
