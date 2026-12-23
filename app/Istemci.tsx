'use client';
import dynamic from 'next/dynamic';
const Showroom = dynamic(() => import('../src/Showroom'), { ssr: false, loading: () => <h1 style={{ font: '600 32px system-ui', padding: 32 }}>Çevik Yapı</h1> });
export default function Istemci() { return <Showroom />; }
