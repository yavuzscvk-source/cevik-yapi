import type { Metadata, Viewport } from 'next';
export const metadata: Metadata = { title: 'Çevik Yapı | Susanoğlu 3B daire gezisi', description: 'Çevik Yapı, Susanoğlu: 5 katlı, 10 daireli binayı telefonunuzdan veya bilgisayarınızdan 3 boyutlu gezin. 2+1 ve 1+1 daireler, son 3 kat deniz manzaralı.' };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 1, viewportFit: 'cover', themeColor: '#f3f1ed' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="tr"><head><link rel="icon" href="./simge.svg" type="image/svg+xml" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" /><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600&display=swap" /></head><body>{children}</body></html>;
}
