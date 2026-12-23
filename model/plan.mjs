// MİMARİ VERİ — onaylı "1. KAT PLANI" (1/50) paftasındaki yazılı ölçüler, santimetre.
// Kat +2.72 … +14.72: 5 kat aynı kabul edildi. x: doğu, z: güney. Sıfır: 1 nolu dairenin banyo dış köşesi / kuzey cephe.
export const S = 100, OX = 632, OZ = 762; // cm → m; bina ortası sahnenin ortası
export const m = ([x, z]) => [(x - OX) / S, (z - OZ) / S];
const R = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export const KOT = { zemin: 0, ilk: 2.72, kat: 3.0, sayi: 5, doseme: 0.35, tavan: 2.65 };

// tip: parke | islak | seramik | hol | kabin | saft. etiket: paftada yazan m²
export const ODALAR = [
  { id: 'A-yatak1', daire: 'A', ad: 'Yatak odası', tip: 'parke', etiket: 10.21, p: R(140, 20, 430, 375) },
  { id: 'A-yatak2', daire: 'A', ad: 'Yatak odası 2', tip: 'parke', etiket: 9.22, p: R(440, 20, 695, 375) },
  { id: 'A-salon', daire: 'A', ad: 'Salon-mutfak', tip: 'salon', etiket: 23.11, p: [[705, 150], [956, 150], [1075, 212], [1075, 775], [735, 775], [735, 535], [627, 535], [627, 385], [705, 385]] },
  { id: 'A-antre', daire: 'A', ad: 'Antre', tip: 'seramik', etiket: 4.46, p: R(320, 385, 617, 535) },
  { id: 'A-banyo', daire: 'A', ad: 'Banyo', tip: 'islak', etiket: 4.35, p: R(20, 385, 310, 535) },
  { id: 'B-banyo', daire: 'B', ad: 'Banyo', tip: 'islak', etiket: 4.57, p: R(0, 825, 305, 975) },
  { id: 'B-antre', daire: 'B', ad: 'Antre', tip: 'seramik', etiket: 2.96, p: R(315, 825, 515, 975) },
  { id: 'B-salon', daire: 'B', ad: 'Salon-mutfak', tip: 'salon', etiket: 17.40, p: R(0, 985, 515, 1325) },
  { id: 'B-yatak', daire: 'B', ad: 'Yatak odası', tip: 'parke', etiket: 12.25, p: [[525, 795], [950, 795], [950, 980], [877, 1095], [525, 1095]] },
  { id: 'hol', daire: null, ad: 'Kat holü', tip: 'hol', p: R(100, 555, 505, 805) },
  { id: 'asansor', daire: null, ad: 'Asansör', tip: 'kabin', etiket: 3.99, p: R(525, 560, 715, 770) },
  { id: 'saft1', daire: null, ad: 'Aydınlık', tip: 'saft', p: R(30, 565, 80, 625) },
  { id: 'saft2', daire: null, ad: 'Aydınlık', tip: 'saft', p: R(30, 732, 80, 795) },
];

// p: iç alan, dis: 10 cm parapet dahil dış hat (ilk ve son nokta duvarda)
export const BALKONLAR = [
  { id: 'A-balkon', daire: 'A', ad: 'Balkon', etiket: 7.33, p: [[1095, 210], [1136.6, 210], [1275, 282], [1275, 531], [1166.4, 696], [1095, 696]],
    dis: [[1095, 200], [1139, 200], [1285, 276], [1285, 534], [1172, 706], [1095, 706]] },
  { id: 'B-balkon', daire: 'B', ad: 'Balkon', etiket: 8.80, p: [[525, 1345], [525, 1461], [471, 1515], [44, 1515], [-10, 1461], [-10, 1345]],
    dis: [[535, 1345], [535, 1465], [475, 1525], [40, 1525], [-20, 1465], [-20, 1345]] },
  { id: 'B-balkon2', daire: 'B', ad: 'Yatak odası balkonu', etiket: 1.19, p: [[1057, 795], [1057, 864], [984, 978], [970, 978], [970, 795]],
    dis: [[1067, 795], [1067, 867], [990, 988], [970, 988], [970, 795]] },
];

export const DIS = [[120, 0], [715, 0], [715, 130], [960.7, 130], [1095, 200], [1095, 795], [970, 795], [970, 985.8], [888, 1115],
  [535, 1115], [535, 1345], [-20, 1345], [-20, 805], [20, 805], [20, 722], [80, 722], [80, 635], [20, 635], [20, 555], [0, 555], [0, 365], [120, 365]];

// Paftada taralı gösterilen 25 cm'lik kolon ve perdeler
export const KOLONLAR = [R(120, 130, 145, 305), R(680, 160, 705, 335), R(1075, 373, 1100, 443), R(80, 535, 255, 560), R(505, 535, 735, 560),
  R(505, 770, 735, 795), R(833, 770, 903, 795), R(80, 800, 255, 825), R(505, 940, 530, 1115), R(510, 1275, 535, 1345), R(80, 1320, 150, 1345), R(705, 1090, 775, 1115)];

// Kapılar: g/y paftada yazan cm. mentese: menteşe tarafı, ac: açılış yönü (paftadaki yay)
export const KAPILAR = [
  { id: 'A-giris', daire: 'A', g: 100, y: 210, tip: 'giris', r: R(373, 535, 473, 555), mentese: 'x-', ac: [0, -1] },
  { id: 'A-k1', daire: 'A', g: 90, y: 210, tip: 'ic', r: R(326, 375, 416, 385), mentese: 'x+', ac: [0, -1] },
  { id: 'A-k2', daire: 'A', g: 90, y: 210, tip: 'ic', r: R(451, 375, 541, 385), mentese: 'x-', ac: [0, -1] },
  { id: 'A-k3', daire: 'A', g: 80, y: 210, tip: 'ic', r: R(310, 430, 320, 510), mentese: 'z+', ac: [-1, 0] },
  { id: 'A-k4', daire: 'A', g: 90, y: 210, tip: 'ic', r: R(617, 395, 627, 485), mentese: 'z-', ac: [1, 0] },
  { id: 'A-bk', daire: 'A', g: 200, y: 220, tip: 'surme', sabit: -1, r: R(1075, 461, 1095, 661) },
  { id: 'B-giris', daire: 'B', g: 100, y: 210, tip: 'giris', r: R(395, 805, 495, 825), mentese: 'x+', ac: [0, 1] },
  { id: 'B-k1', daire: 'B', g: 80, y: 210, tip: 'ic', r: R(305, 835, 315, 915), mentese: 'z-', ac: [-1, 0] },
  { id: 'B-k2', daire: 'B', g: 90, y: 210, tip: 'ic', r: R(515, 835, 525, 925), mentese: 'z-', ac: [1, 0] },
  { id: 'B-k3', daire: 'B', g: 90, y: 210, tip: 'ic', r: R(325, 975, 415, 985), mentese: 'x+', ac: [0, 1] },
  { id: 'B-bk', daire: 'B', g: 180, y: 220, tip: 'surme', sabit: -1, r: R(150, 1325, 330, 1345) },
  { id: 'B-bk2', daire: 'B', g: 160, y: 220, tip: 'surme', sabit: 1, r: R(950, 805, 970, 965) },
  { id: 'asansor', daire: null, g: 100, y: 210, tip: 'asansor', r: R(505, 615, 525, 715) },
];
// denizlik yüksekliği paftada yazmıyor: 220 cm lento varsayıldı (220 − pencere yüksekliği)
export const PENCERELER = [
  { id: 'A-p1', g: 140, y: 140, r: R(210, 0, 350, 20) },
  { id: 'A-p2', g: 140, y: 140, r: R(508, 0, 648, 20) },
  { id: 'A-p3', g: 140, y: 140, r: R(768, 130, 908, 150) },
  { id: 'A-p4', g: 60, y: 60, r: R(0, 430, 20, 490) },
  { id: 'M-p', g: 80, y: 110, r: R(80, 640, 100, 720) },
  { id: 'S-p1', g: 60, y: 100, r: R(80, 565, 100, 625) },
  { id: 'S-p2', g: 60, y: 100, r: R(80, 735, 100, 795) },
  { id: 'B-p1', g: 60, y: 60, r: R(-20, 870, 0, 930) },
  { id: 'B-p2', g: 140, y: 140, r: R(-20, 1090, 0, 1230) },
  { id: 'B-p3', g: 100, y: 100, r: R(515, 1155, 535, 1255) },
];

// Merdiven: 17 rıht (17,6/29), dönel. 17 rıht çizgisinin dış ve iç uçları.
export const MERDIVEN = {
  delik: R(100, 555, 358, 805),
  dis: [[358, 555], [329, 555], [300, 555], [260, 555], [217, 555], [171, 555], [110, 555], [100, 621], [100, 676], [100, 732], [110, 805], [171, 805], [217, 805], [260, 805], [300, 805], [329, 805], [358, 805]],
  ic: [[358, 674], [329, 674], [300, 674], [284, 674], [268, 674], [254, 674], [240, 674], [228, 676], [222, 680], [228, 684], [240, 686], [254, 686], [268, 686], [284, 686], [300, 686], [329, 686], [358, 686]],
};

export const DAIRE_ALANI = {
  A: [[120, 0], [715, 0], [715, 130], [960.7, 130], [1095, 200], [1139, 200], [1285, 276], [1285, 534], [1172, 706], [1095, 706], [1095, 785], [725, 785], [725, 545], [0, 545], [0, 365], [120, 365]],
  B: [[-20, 815], [515, 815], [515, 785], [1067, 785], [1067, 867], [990, 988], [970, 988], [888, 1115], [535, 1115], [535, 1465], [475, 1525], [40, 1525], [-20, 1465]],
};
// ışık noktaları (temsilî): x, z, güç
export const LAMBALAR = [[285, 200, 1], [567, 200, .9], [880, 300, 1.1], [915, 600, 1], [400, 460, .55], [540, 460, .55], [170, 460, .7], [165, 900, .7], [400, 890, .6], [130, 1140, 1], [345, 1170, 1], [730, 950, 1], [430, 680, .7], [220, 680, .5], [620, 665, .6], [1195, 420, .5], [260, 1440, .5]];
