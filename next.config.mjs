// TABAN: site bir alt klasörde yayımlanıyorsa (GitHub Pages: /cevik-yapi)
export default { output: 'export', basePath: process.env.TABAN || '', images: { unoptimized: true }, env: { NEXT_PUBLIC_UYG: '1' } };
