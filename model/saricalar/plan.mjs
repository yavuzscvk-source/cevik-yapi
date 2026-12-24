// MİMARİ VERİ — ikinci proje (Sarıcalar, Silifke; ada 459 parsel 17). Uygulama projesindeki ölçüler, santimetre.
// x: doğu, z: güney; sıfır A aksı × 7 aksı (1. girişin güneybatı köşesi). Sahne ortası: x 1790, z −450. y = 0: bina sıfırı (paftada 69,50).
// Kaynak: L3 (1. giriş 1. kat + 2. giriş zemin) mimari kat planından; diğer katların dış hattı ve taşıyıcısı kalıp planından. İçi paftada çizilmeyen yerler `temsili: 1`.
export const S = 100, OX = 1790, OZ = -450;
export const m = ([x, z]) => [(x - OX) / S, (z - OZ) / S];
export const R = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** Ortak kat düzeni: iki girişin döşemeleri aynı kotlarda. kot(k) = −2 + 3(k−1) */
export const KOT = { ilk: -2, kat: 3, sayi: 5, doseme: .35, tavan: 2.65 };
export const kot = k => KOT.ilk + (k - 1) * KOT.kat;
// a→b dış kenarı üzerinde, t0'dan başlayan g genişliğinde 20 cm'lik duvar boşluğu (iç taraf: hattın sağı, z aşağı iken)
const kenar = ([ax, az], [bx, bz], t0, g, k = 20.6) => { const L = Math.hypot(bx - ax, bz - az), u = [(bx - ax) / L, (bz - az) / L], n = [-u[1], u[0]], p = (t, d) => [ax + u[0] * t + n[0] * d, az + u[1] * t + n[1] * d]; return [p(t0, -.3), p(t0 + g, -.3), p(t0 + g, k), p(t0, k)]; };
const kos = (p, ek) => p.map(o => ({ ...o, ...ek }));

// ——— kolonlar ve perdeler
const KOL1 = [R(0, -30, 60, 0), R(12, -505, 72, -475), R(22, -887, 82, -857), R(355, -887, 415, -857), R(615, -60, 645, 0), R(615, -430, 675, -400), R(865, -870, 895, -810), R(855, -430, 915, -400), R(895, -260, 920, 0), R(1110, -260, 1135, 0), R(1075, -430, 1135, -400), R(1345, -850, 1405, -820), R(1725, -830, 1755, -770), R(1695, -505, 1755, -475), R(1695, -30, 1755, 0)];
const KOL2 = [R(1765, -60, 1795, 0), R(1765, -510, 1795, -450), R(2305, -816, 2335, -756), R(2310, -430, 2370, -400), R(2310, -30, 2370, 0), R(2590, -260, 2615, 0), R(2625, -805, 2655, -745), R(2770, -430, 2830, -400), R(2805, -260, 2830, 0), R(2980, -703, 3010, -643), R(3340, -430, 3410, -400)];

// ——— 1. giriş, normal kat dairesi (batı 2+1 ve doğu 2+1)
const bati = (d, bodrum) => [
  ...(bodrum ? [{ id: 'salon', ad: 'Salon-mutfak', tip: 'salon', temsili: 1, p: [[40, -848], [600, -848], [600, -430], [415, -430], [415, -485], [32, -485]] }]
    : [{ id: 'yatak1', ad: 'Yatak odası', tip: 'parke', etiket: 13.91, p: [[40, -867], [405, -867], [405, -485], [32, -485]] }, { id: 'salon', ad: 'Salon-mutfak', tip: 'salon', etiket: 25.9, p: R(415, -1000, 870, -430) }]),
  { id: 'banyo', ad: 'Banyo', tip: 'islak', etiket: 4.29, p: [[32, -475], [275, -475], [275, -280], [99, -280], [99, -350], [28, -350]] },
  { id: 'antre', ad: 'Antre', tip: 'seramik', etiket: bodrum ? null : 6.26, p: [[285, -475], [405, -475], [405, -420], [615, -420], [615, -280], [545, -280], [545, -210], [405, -210], [405, -280], [285, -280]] },
  { id: 'yatak2', ad: bodrum ? 'Yatak odası' : 'Yatak odası 2', tip: 'parke', etiket: 13.21, p: [[26, -270], [395, -270], [395, -200], [615, -200], [615, -20], [21, -20]] }].map(o => ({ ...o, id: d + '-' + o.id, daire: d }));
const batiKapi = (d, bodrum) => kos([
  ...(bodrum ? [] : [{ id: 'bk', g: 200, y: 220, tip: 'surme', sabit: -1, r: R(113, -887, 313, -867) }, { id: 'bk2', g: 90, y: 220, tip: 'balkon', yon: [-1, 0], r: R(395, -990, 415, -900) }, { id: 'k1', g: 90, y: 210, tip: 'ic', r: R(305, -485, 395, -475), mentese: 'x+', ac: [0, -1] }]),
  { id: 'k2', g: 90, y: 210, tip: 'ic', r: R(440, -430, 530, -420), mentese: 'x-', ac: [0, -1] }, { id: 'k3', g: 80, y: 210, tip: 'ic', r: R(275, -370, 285, -290), mentese: 'z+', ac: [-1, 0] },
  { id: 'k4', g: 90, y: 210, tip: 'ic', r: R(295, -280, 385, -270), mentese: 'x+', ac: [0, 1] }, { id: 'giris', g: 100, y: 210, tip: 'giris', r: R(615, -390, 635, -290), mentese: 'z-', ac: [-1, 0] }], { daire: d }).map(k => ({ ...k, id: d + '-' + k.id }));
const dogu = (d, zem) => [
  { id: 'salon', ad: 'Salon-mutfak', tip: 'salon', etiket: zem ? null : 25.22, p: zem ? [[890, -848], [1345, -830], [1345, -430], [890, -430]] : R(890, -985, 1345, -430) },
  { id: 'yatak1', ad: 'Yatak odası', tip: 'parke', etiket: zem ? null : 12.92, p: zem ? [[1355, -829], [1735, -811], [1735, -485], [1355, -485]] : R(1355, -830, 1735, -485) },
  { id: 'banyo', ad: 'Banyo', tip: 'islak', etiket: 4.39, p: [[1485, -475], [1735, -475], [1735, -350], [1665, -350], [1665, -280], [1485, -280]] },
  { id: 'antre', ad: 'Antre', tip: 'seramik', etiket: 6.4, p: [[1135, -420], [1355, -420], [1355, -475], [1475, -475], [1475, -280], [1275, -280], [1275, -210], [1135, -210]] },
  { id: 'yatak2', ad: 'Yatak odası 2', tip: 'parke', etiket: 13.91, p: [[1135, -200], [1285, -200], [1285, -270], [1735, -270], [1735, -20], [1135, -20]] }].map(o => ({ ...o, id: d + '-' + o.id, daire: d }));
const doguKapi = (d, zem) => kos([
  ...(zem ? [] : [{ id: 'bk', g: 200, y: 220, tip: 'surme', sabit: 1, r: R(1455, -850, 1655, -830) }, { id: 'bk2', g: 90, y: 220, tip: 'balkon', yon: [1, 0], r: R(1345, -975, 1365, -885) }]),
  { id: 'k1', g: 90, y: 210, tip: 'ic', r: R(1370, -485, 1460, -475), mentese: 'x-', ac: [0, -1] }, { id: 'k2', g: 90, y: 210, tip: 'ic', r: R(1230, -430, 1320, -420), mentese: 'x+', ac: [0, -1] },
  { id: 'k3', g: 80, y: 210, tip: 'ic', r: R(1475, -370, 1485, -290), mentese: 'z+', ac: [1, 0] }, { id: 'k4', g: 90, y: 210, tip: 'ic', r: R(1295, -280, 1385, -270), mentese: 'x-', ac: [0, 1] },
  { id: 'giris', g: 100, y: 210, tip: 'giris', r: R(1115, -390, 1135, -290), mentese: 'z-', ac: [1, 0] }], { daire: d }).map(k => ({ ...k, id: d + '-' + k.id }));
const HOL1 = { id: 'hol1', giris: 1, ad: 'Kat holü', tip: 'hol', p: [[635, -400], [1115, -400], [1115, -260], [895, -260], [895, -20], [635, -20]] }, LIFT1 = { id: 'asansor1', giris: 1, ad: 'Asansör', tip: 'kabin', p: R(920, -235, 1110, -25) };
const LK1 = { id: 'asansor1', giris: 1, g: 100, y: 210, tip: 'asansor', r: R(965, -260, 1065, -235) }, MP1 = { id: 'mp1', g: 140, y: 100, r: R(695, -20, 835, 0) };
const BLK_B = d => ({ id: d + '-balkon', daire: d, ad: 'Balkon', etiket: 5.17, p: [[32, -887], [35, -1030], [395, -1030], [395, -887]], dis: [[22, -887], [25, -1040], [405, -1040], [405, -1020], [395, -1020], [395, -887]], ray: 3 });
const BLK_D = d => ({ id: d + '-balkon', daire: d, ad: 'Balkon', etiket: 4.94, p: R(1365, -980, 1745, -850), dis: [[1365, -990], [1755, -990], [1755, -850], [1365, -850]], ray: 3 });
const PB = d => [{ id: d + '-ps', g: 200, y: 220, fr: 1, r: R(540, -1020, 740, -1000) }, { id: d + '-pg', g: 200, y: 220, fr: 1, r: R(267, -20, 467, 0) }], PD = d => [{ id: d + '-ps', g: 200, y: 220, fr: 1, r: R(1023, -1005, 1223, -985) }, { id: d + '-pg', g: 200, y: 220, fr: 1, r: R(1295, -20, 1495, 0) }];
const FR = (x0, x1, z0, z1) => R(x0 - 20, z0, x1 + 20, z1); // pencere önü çıkıntısı 240×20
const FR1B = [FR(540, 740, -1040, -1019), FR(267, 467, -1, 20)], FR1D = [FR(1023, 1223, -1025, -1004), FR(1295, 1495, -1, 20)];

// ——— 2. giriş, batı dairesi (paftada çizili 1+1; zeminde ve üst katlarda aynı)
const bati2 = d => [
  { id: 'salon', ad: 'Salon-mutfak', tip: 'salon', etiket: 22.13, p: [[1785, -955], [2085, -955], [2085, -790], [2310, -790], [2310, -460], [1785, -460]] }, { id: 'yatak', ad: 'Yatak odası', tip: 'parke', etiket: 11.79, p: R(1785, -450, 2060, -20) },
  { id: 'antre', ad: 'Antre', tip: 'seramik', etiket: 5.27, p: [[2070, -450], [2310, -450], [2310, -280], [2240, -280], [2240, -210], [2070, -210]] }, { id: 'banyo', ad: 'Banyo', tip: 'islak', etiket: 4.32, p: R(2070, -200, 2310, -20) }].map(o => ({ ...o, id: d + '-' + o.id, daire: d }));
const bati2Kapi = d => kos([
  { id: 'bk', g: 180, y: 220, tip: 'surme', sabit: 1, r: R(2113, -810, 2293, -790) }, { id: 'k1', g: 90, y: 210, tip: 'ic', r: R(2060, -370, 2070, -280), mentese: 'z-', ac: [-1, 0] }, { id: 'k2', g: 90, y: 210, tip: 'ic', r: R(2140, -460, 2230, -450), mentese: 'x+', ac: [0, -1] },
  { id: 'k3', g: 80, y: 210, tip: 'ic', r: R(2080, -210, 2160, -200), mentese: 'x-', ac: [0, 1] }, { id: 'giris', g: 100, y: 210, tip: 'giris', r: R(2310, -390, 2330, -290), mentese: 'z-', ac: [-1, 0] }], { daire: d }).map(k => ({ ...k, id: d + '-' + k.id }));
const P2W = d => [{ id: d + '-pm', g: 110, y: 100, r: R(1880, -975, 1990, -955) }, { id: d + '-pg', g: 200, y: 220, fr: 1, r: R(1833, -20, 2033, 0) }, { id: d + '-pb', g: 60, y: 60, r: R(2100, -20, 2160, 0) }];
const HOL2 = { id: 'hol2', giris: 2, ad: 'Kat holü', tip: 'hol', p: [[2330, -400], [2810, -400], [2810, -260], [2590, -260], [2590, -20], [2330, -20]] }, LIFT2 = { id: 'asansor2', giris: 2, ad: 'Asansör', tip: 'kabin', p: R(2615, -235, 2805, -25) };
const LK2 = { id: 'asansor2', giris: 2, g: 100, y: 210, tip: 'asansor', r: R(2660, -260, 2760, -235) }, MP2 = { id: 'mp2', g: 140, y: 100, r: R(2390, -20, 2530, 0) };
// 2. giriş üst katların doğu dairesi: dış hat kalıp planından, iç bölme temsilî
const N1 = [2854, -948], N2 = [3443, -657], N3 = [3621, -420], N4 = [3739, -112];
const dogu2 = d => [
  { id: 'salon', ad: 'Salon-mutfak', tip: 'salon', p: [[2345, -935], [2665, -935], [2849.8, -928], [2990, -858.4], [2990, -420], [2345, -420]] }, { id: 'yatak1', ad: 'Yatak odası', tip: 'parke', p: [[3000, -420], [3000, -853.5], [3429.5, -641.3], [3595.8, -420]] },
  { id: 'antre', ad: 'Antre', tip: 'seramik', p: R(2830, -410, 3390, -290) }, { id: 'banyo', ad: 'Banyo', tip: 'islak', p: R(2840, -280, 3030, -20) }, { id: 'yatak2', ad: 'Yatak odası 2', tip: 'parke', p: R(3040, -280, 3390, -20) },
  { id: 'yatak3', ad: 'Yatak odası 3', tip: 'parke', p: [[3400, -410], [3602.5, -410], [3719, -107], [3719, -20], [3400, -20]] }].map(o => ({ ...o, id: d + '-' + o.id, daire: d, temsili: 1 }));
const dogu2Kapi = d => kos([
  { id: 'giris', g: 100, y: 210, tip: 'giris', r: R(2810, -390, 2830, -290), mentese: 'z-', ac: [1, 0] }, { id: 'k1', g: 90, y: 210, tip: 'ic', r: R(2840, -420, 2930, -410), mentese: 'x-', ac: [0, -1] }, { id: 'k2', g: 90, y: 210, tip: 'ic', r: R(3120, -420, 3210, -410), mentese: 'x-', ac: [0, -1] },
  { id: 'k3', g: 80, y: 210, tip: 'ic', r: R(2850, -290, 2930, -280), mentese: 'x-', ac: [0, 1] }, { id: 'k4', g: 90, y: 210, tip: 'ic', r: R(3060, -290, 3150, -280), mentese: 'x-', ac: [0, 1] }, { id: 'k5', g: 90, y: 210, tip: 'ic', r: R(3390, -400, 3400, -310), mentese: 'z-', ac: [1, 0] }], { daire: d }).map(k => ({ ...k, id: d + '-' + k.id }));
const P2D = d => [{ id: d + '-p1', g: 200, y: 220, fr: 1, r: R(2420, -955, 2620, -935) }, { id: d + '-p2', g: 150, y: 140, r: kenar([2665, -955], N1, 18, 150) }, { id: d + '-p3', g: 200, y: 140, r: kenar(N1, N2, 330, 200) }, { id: d + '-p4', g: 160, y: 140, r: kenar(N2, N3, 70, 160) }, { id: d + '-p5', g: 140, y: 140, r: kenar(N3, N4, 120, 140) },
  { id: d + '-p6', g: 200, y: 220, fr: 1, r: R(3180, -20, 3380, 0) }, { id: d + '-p7', g: 60, y: 60, r: R(2905, -20, 2965, 0) }];
const BLK2 = (d, k) => ({ id: d + '-balkon', daire: d, ad: 'Balkon', etiket: 3.29, p: R(2105, -960, k ? 2325 : 2325, -810), dis: k ? [[2105, -970], [2325, -970], [2325, -810], [2105, -810]] : [[2105, -970], [2335, -970], [2335, -816], [2335, -810], [2105, -810]], ray: k ? 2 : 3 });

// ——— kat kat: dış hat (zarf), odalar, kapılar, pencereler, balkonlar, kolonlar
const ARA = z => R(1754.5, z, 1765.5, 0); // iki giriş arasındaki 10 cm dilatasyon: tek kütle gibi kapatılır
const DIS1 = [[0, 0], [6, -270], [8, -340], [12, -505], [22, -887], [395, -887], [395, -1020], [890, -1020], [890, -1005], [1365, -1005], [1365, -850], [1755, -850], [1755, 0]];
const DIS1Z = [[0, 0], [6, -270], [8, -340], [12, -505], [22, -887], [395, -887], [395, -1020], [890, -1020], [890, -868], [1405, -848], [1755, -831], [1755, 0]];
const DIS1B = [[0, 0], [6, -270], [8, -340], [12, -505], [22, -868], [620, -868], [620, -645], [1330, -645], [1330, -852], [1755, -831], [1755, 0]];
const DIS2 = [[1765, 0], [1765, -975], [2105, -975], [2105, -810], [2335, -810], [2335, -816], [2816, -800], [3344, -538], [3440, -411], [3590, -213], [3590, 0]];
const DIS2U = [[1765, 0], [1765, -975], [2105, -975], [2105, -810], [2325, -810], [2325, -955], [2665, -955], N1, N2, N3, N4, [3739, 0]];
const DIS2B = [[1765, 0], [1765, -830], [2335, -830], [2335, -816], [2816, -800], [3344, -538], [3440, -411], [3590, -213], [3590, 0]];
const DUK_IC = [[2350, -795.5], [2811, -779.4], [3330.6, -522], [3424, -399], [3570, -206], [3570, -20], [2830, -20], [2830, -430], [2330, -430], [2330, -790]];
const DUKKAN = R(2330, -530, 2728, -430);
export const KATLAR = [null,
  { ad: ['Bodrum', null], dis: [DIS1B], kol: KOL1, balkon: [{ id: 'otopark', giris: 1, ad: 'Otopark girişi', tip: 'otopark', p: [[620, -868], [1330, -852], [1330, -645], [620, -645]] }],
    oda: [...bati('A1', 1), { id: 'hol1', giris: 1, ad: 'Giriş holü', tip: 'hol', temsili: 1, p: [[635, -625], [1115, -625], [1115, -260], [895, -260], [895, -20], [635, -20]] }, LIFT1, { id: 'depo1', giris: 1, ad: 'Ortak alan', tip: 'hol', temsili: 1, p: [[1135, -625], [1350, -625], [1350, -830], [1735, -812], [1735, -20], [1135, -20]] }],
    kapi: [...batiKapi('A1', 1), LK1, { id: 'bina1', giris: 1, g: 140, y: 220, tip: 'bina', yon: [0, 1], r: R(760, -645, 900, -625) }, { id: 'depo1', giris: 1, g: 100, y: 210, tip: 'ic', r: R(1115, -390, 1135, -290), mentese: 'z-', ac: [1, 0] }],
    pen: [{ id: 'A1-p1', g: 140, y: 140, r: R(130, -868, 270, -848) }, { id: 'A1-p2', g: 140, y: 140, r: R(380, -868, 520, -848) }, { id: 'A1-pg', g: 200, y: 220, fr: 1, r: R(267, -20, 467, 0) }, MP1], fr: [FR1B[1]] },
  { ad: ['Zemin kat', 'Bodrum'], dis: [DIS1Z, DIS2B, ARA(-831)], kol: [...KOL1, ...KOL2], balkon: [BLK_B('A2')],
    oda: [...bati('A2'), ...dogu('A3', 1), HOL1, LIFT1, { id: 'holG', giris: 2, ad: 'Giriş holü', tip: 'hol', temsili: 1, p: [[1785, -810], [2310, -810], [2310, -280], [2070, -280], [2070, -450], [1785, -450]] }, { id: 'depo2', giris: 2, ad: 'Ortak alan', tip: 'hol', temsili: 1, p: [[1785, -430], [2050, -430], [2050, -260], [2310, -260], [2310, -20], [1785, -20]] }, HOL2, LIFT2, { id: 'D-alt', daire: 'D', ad: 'Dükkân alt kat', tip: 'dukkan', p: DUK_IC }],
    kapi: [...batiKapi('A2'), ...doguKapi('A3', 1), LK1, LK2, { id: 'bina2', giris: 2, g: 150, y: 220, tip: 'bina', yon: [0, 1], r: R(1810, -830, 1960, -810) }, { id: 'hol2', giris: 2, g: 100, y: 210, tip: 'giris', r: R(2310, -390, 2330, -290), mentese: 'z-', ac: [-1, 0] }, { id: 'depo2', giris: 2, g: 90, y: 210, tip: 'ic', r: R(1940, -450, 2030, -430), mentese: 'x-', ac: [0, 1] }],
    pen: [...PB('A2'), { id: 'A3-ps', g: 200, y: 220, fr: 1, r: kenar([890, -868], [1405, -848], 133, 200, 20) }, { id: 'A3-py', g: 200, y: 140, r: kenar([1405, -848], [1755, -831], 50, 200, 20) }, { id: 'A3-pg', g: 200, y: 220, fr: 1, r: R(1295, -20, 1495, 0) }, MP1, MP2, { id: 'g2p', g: 160, y: 110, r: R(2060, -830, 2220, -810) }, { id: 'D-p1', g: 160, y: 60, r: kenar([2335, -816], [2816, -800], 120, 160) }],
    fr: [...FR1B, [[1003, -884], [1243, -875], [1243, -853], [1003, -862]], FR1D[1]] },
  { ad: ['1. kat', 'Zemin kat'], dis: [DIS1, DIS2, ARA(-850)], kol: [...KOL1, ...KOL2], balkon: [BLK_B('A4'), BLK_D('A5'), BLK2('B1')], delik: [DUKKAN],
    oda: [...bati('A4'), ...dogu('A5'), HOL1, LIFT1, ...bati2('B1'), HOL2, LIFT2, { id: 'D-dukkan', daire: 'D', ad: 'Dükkân', tip: 'dukkan', p: DUK_IC, cik: [R(2320, -800, 2450, -616)] }, { id: 'D-wc', daire: 'D', ad: 'WC', tip: 'islak', etiket: 1.83, p: [[2332, -795.6], [2440, -792], [2440, -626], [2332, -626]] }],
    kapi: [...batiKapi('A4'), ...doguKapi('A5'), ...bati2Kapi('B1'), LK1, LK2, { id: 'D-wck', daire: 'D', g: 80, y: 210, tip: 'ic', r: R(2440, -711, 2450, -631), mentese: 'z-', ac: [-1, 0] }, { id: 'D-giris', daire: 'D', g: 180, y: 240, tip: 'surme', sabit: 1, r: R(3570, -207, 3590, -27) }],
    pen: [...PB('A4'), ...PD('A5'), ...P2W('B1'), MP1, MP2, { id: 'D-vitrin', g: 236, y: 250, vitrin: 1, r: kenar([3440, -411], [3590, -213], 6, 236) }, { id: 'D-pw', g: 60, y: 60, r: R(2358, -816.4, 2418, -793) }, { id: 'D-p2', g: 220, y: 200, vitrin: 1, r: kenar([2816, -800], [3344, -538], 180, 220) }], fr: [...FR1B, ...FR1D, FR(1833, 2033, -1, 20)] },
  { ad: ['2. kat', '1. kat'], dis: [DIS1, DIS2U, ARA(-850)], kol: [...KOL1, ...KOL2], balkon: [BLK_B('A6'), BLK_D('A7'), BLK2('B2', 1)],
    oda: [...bati('A6'), ...dogu('A7'), HOL1, LIFT1, ...bati2('B2'), ...dogu2('B3'), HOL2, LIFT2], kapi: [...batiKapi('A6'), ...doguKapi('A7'), ...bati2Kapi('B2'), ...dogu2Kapi('B3'), LK1, LK2],
    pen: [...PB('A6'), ...PD('A7'), ...P2W('B2'), ...P2D('B3'), MP1, MP2], fr: [...FR1B, ...FR1D, FR(1833, 2033, -1, 20), FR(2420, 2620, -975, -954), FR(3180, 3380, -1, 20)] },
  { ad: ['Teras', '2. kat'], dis: [R(615, -430, 1135, 0), DIS2U], kol: [R(615, -60, 645, 0), R(615, -430, 675, -400), R(855, -430, 915, -400), R(895, -260, 920, 0), R(1110, -260, 1135, 0), R(1075, -430, 1135, -400), ...KOL2], balkon: [BLK2('B4', 1), { id: 'teras', giris: 1, ad: 'Ortak teras', tip: 'teras', p: [[18, -18], [24, -270], [30, -505], [41, -870], [44, -1022], [388, -1022], [388, -1002], [872, -1002], [872, -987], [1737, -987], [1737, -18]] }],
    oda: [HOL1, LIFT1, ...bati2('B4'), ...dogu2('B5'), HOL2, LIFT2], kapi: [LK1, { id: 'terasK', giris: 1, g: 100, y: 210, tip: 'giris', r: R(700, -430, 800, -400), mentese: 'x+', ac: [0, -1] }, ...bati2Kapi('B4'), ...dogu2Kapi('B5'), LK2],
    pen: [...P2W('B4'), ...P2D('B5'), MP1, MP2], fr: [FR(1833, 2033, -1, 20), FR(2420, 2620, -975, -954), FR(3180, 3380, -1, 20)] }];
// 1. giriş terasının döşemesi (altındaki katın balkonları dahil)
export const TERAS = [[0, 0], [6, -270], [8, -340], [12, -505], [22, -887], [25, -1040], [405, -1040], [405, -1020], [890, -1020], [890, -1005], [1365, -1005], [1365, -990], [1755, -990], [1755, 0]];
// Merdiven: 17 rıht (17,6/28,7), güneyde dönel. 1. giriş; 2. giriş 16,95 m doğuda aynı.
const cev = ([u, v]) => [635 + v * 1.04, -270 + u * .969]; // u: çıkış yönü, v: genişlik
const D0 = [[0, 0], [29, 0], [58, 0], [98, 0], [141, 0], [187, 0], [248, 0], [258, 66], [258, 121], [258, 177], [248, 250], [187, 250], [141, 250], [98, 250], [58, 250], [29, 250], [0, 250]];
const I0 = [[0, 119], [29, 119], [58, 119], [74, 119], [90, 119], [104, 119], [118, 119], [130, 121], [136, 125], [130, 129], [118, 131], [104, 131], [90, 131], [74, 131], [58, 131], [29, 131], [0, 131]];
const kay = p => p.map(([x, z]) => [x + 1695, z]), DD = D0.map(cev), II = I0.map(cev), dz = Array.from({ length: 17 }, (_, i) => 2330 + 398 * i / 16);
export const MERDIVENLER = [{ id: 'm1', alt: 1, ust: 5, delik: R(635, -270, 895, -20), dis: DD, ic: II }, { id: 'm2', alt: 2, ust: 5, delik: R(2330, -270, 2590, -20), dis: kay(DD), ic: kay(II) }, { id: 'dm', alt: 2, ust: 3, delik: DUKKAN, dis: dz.map(x => [x, -530]), ic: dz.map(x => [x, -430]), duz: 1 }];
/** Daire seçim alanları: kod → [kat, çokgen] */
const AB = [[12, -8], [20, -480], [28, -1032], [880, -1032], [880, -410], [625, -410], [625, -8]], AD = [[880, -1012], [1355, -1012], [1355, -985], [1748, -985], [1748, -8], [1125, -8], [1125, -410], [880, -410]], BB = [[1772, -8], [1772, -968], [2322, -968], [2322, -8]], BD = [[2335, -948], [2665, -948], [2852, -941], [3439, -651], [3615, -417], [3732, -110], [3732, -8], [2820, -8], [2820, -410], [2335, -410]];
export const DAIRELER = { A1: [1, [[12, -8], [20, -480], [28, -860], [612, -860], [612, -410], [625, -410], [625, -8]]], A2: [2, AB], A3: [2, [[880, -862], [1405, -842], [1748, -826], [1748, -8], [1125, -8], [1125, -410], [880, -410]]], A4: [3, AB], A5: [3, AD], A6: [4, AB], A7: [4, AD], B1: [3, BB], B2: [4, BB], B3: [4, BD], B4: [5, BB], B5: [5, BD],
  D: [3, [[2335, -806], [2816, -792], [3338, -533], [3582, -211], [3582, -8], [2840, -8], [2840, -440], [2335, -440]]] };
export const PARSEL = [[0, 300], [38, -1402], [1287, -1358], [2486, -1310], [2941, -1295], [3673, -936], [4090, -380], [4101, 300]];
