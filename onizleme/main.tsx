import { createRoot } from 'react-dom/client';
import Showroom from '../src/Showroom';
// claude.ai sayfası yalnız metin/görüntü türlerini sunuyor: .glb/.hdr/.bin dosyaları base64 JSON olarak yayımlanır (vite.config.mjs), burada çözülür
const asil = window.fetch.bind(window);
window.fetch = async (g, a) => {
  const u = typeof g === 'string' ? g : g instanceof URL ? g.href : g.url;
  if (!/\.(glb|hdr|bin)$/.test(u)) return asil(g, a);
  const y = await asil(u + '.json'); if (!y.ok) return y;
  const m = atob(await y.json()), b = new Uint8Array(m.length); for (let i = 0; i < m.length; i++) b[i] = m.charCodeAt(i);
  return new Response(b, { headers: { 'content-length': String(b.length) } });
};
createRoot(document.getElementById('r')!).render(<Showroom />);
