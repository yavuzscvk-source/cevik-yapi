// Açık projenin kimliği ve planı. 3B sahne tek projeyle kurulur; başka proje açılınca sayfa yenilenir (bellekte tek sahne kalır).
export type Kimlik = 'cevik-yapi' | 'saricalar';
export const KIMLIKLER: Kimlik[] = ['cevik-yapi', 'saricalar'];
// Sınamalar planı `globalThis.__proje` ile verir (model/yuru.test.mjs)
export const proje: { id: Kimlik; plan: unknown } = (globalThis as unknown as { __proje?: { id: Kimlik; plan: unknown } }).__proje ?? { id: 'cevik-yapi', plan: null };
/** Adres sonundaki kimlik; `#test` ve `#test-saricalar` çekim ve ölçüm betikleri içindir */
export const kimlik = (h: string): Kimlik | null => { h = h.replace(/^#/, '').replace(/^test-?/, m => (m === 'test' ? 'cevik-yapi' : '')); return (KIMLIKLER as string[]).includes(h) ? (h as Kimlik) : null; };
export const TEST = () => location.hash.startsWith('#test');
/** Planı indirir; sahne modülleri yüklenmeden önce çağrılır */
export async function planAl(id: Kimlik) { const p = id === 'saricalar' ? await import('../data/saricalar.json') : await import('../data/plan.json'); proje.id = id; proje.plan = p.default; }
