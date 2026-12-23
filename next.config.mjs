// MOBIL=1: Android/iOS uygulaması için derleme (Capacitor); tarayıcıya özel düğmeler çıkar
// TABAN: site bir alt klasörde yayımlanıyorsa (GitHub Pages: /cevik-yapi)
export default { output: 'export', basePath: process.env.TABAN || '', images: { unoptimized: true }, env: { NEXT_PUBLIC_UYG: process.env.MOBIL ? '' : '1', NEXT_PUBLIC_MOBIL: process.env.MOBIL ? '1' : '' } };
