// Ana sayfa ↔ proje geçişi adres sonuyla (#cevik-yapi) yapılır: bağlantı paylaşılabilir, telefonun geri hareketi ana sayfaya döner
let icten = false;
/** Açık proje; ana sayfadaysa null. `#test` çekim ve ölçüm betikleri içindir, doğrudan 3B'yi açar. */
export const acikProje = () => { const h = location.hash.slice(1); return h === 'test' ? 'cevik-yapi' : h === 'cevik-yapi' ? h : null; };
export const projeyeGit = (id: string) => { icten = true; location.hash = id; };
export const anaSayfa = () => { if (icten) { icten = false; history.back(); return; } history.replaceState(null, '', location.pathname + location.search); dispatchEvent(new PopStateEvent('popstate')); };
