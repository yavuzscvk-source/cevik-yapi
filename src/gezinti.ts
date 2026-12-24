import { kimlik, proje } from './proje';
// Ana sayfa ↔ proje geçişi adres sonuyla (#cevik-yapi, #saricalar) yapılır: bağlantı paylaşılabilir, telefonun geri hareketi ana sayfaya döner
let icten = false;
/** Açık proje; ana sayfadaysa null */
export const acikProje = () => kimlik(location.hash);
export const projeyeGit = (id: string) => { icten = true; location.hash = id; };
/** Bellekte başka projenin sahnesi varsa sayfa bir kez yenilenir */
export const baskaProje = (id: string) => proje.plan !== null && proje.id !== id;
export const anaSayfa = () => { if (icten) { icten = false; history.back(); return; } history.replaceState(null, '', location.pathname + location.search); dispatchEvent(new PopStateEvent('popstate')); };
