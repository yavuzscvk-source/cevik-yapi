# Çevik Yapı 3B showroom

Susanoğlu (Silifke/Mersin) 5 kat, 10 daire (5×2+1, 5×1+1) binanın tarayıcıda gezilen 3B modeli. Next.js 16 (statik çıktı) + React Three Fiber.

## Yapı
- `model/plan.mjs`: 1/50 “1. Kat Planı”ndaki yazılı ölçüler, cm (tek doğruluk kaynağı). `model/build.mjs`: GLB + pişmiş ışık (`node model/build.mjs [ic|cevre|maki] [--hizli]`; `maki` yalnız ağaç yerleşimi, 4 sn). `model/kaynak/`: doku üreticileri (Poly Haven CC0 taramalarını indirip kart/doku üretir; indirilen dosyaların durduğu klasörden çalıştırılır, `K` yolu ona göre ayarlanır).
- `model/harita.json` (Overture/OSM yol + bina izleri, ODbL; `model/kaynak/harita.py` üretir) → `model/harita.mjs` → `model/cevre.mjs` (yollar, komşular, arsalar, ≤640 bina) ve `model/bina.mjs` (komşu bina üreteci, `det` 2/1/0). Komşular tek `komsu` malzemesi: `komsu~renk~tip@dilim`; dilim 0 yakın, 1–16 yönlere göre, 20 yalnız “yüksek” kalitede görünen ince ayrıntı. `avlu` komşunun betonu; öne geçen komşuyla birlikte yere iner (`src/gizle.ts`).
- `src/araba.ts` + `public/model/araba.glb`: 4 araç (CC BY, README ve arayüzdeki “Kaynaklar” satırı kalmalı), otomatik kapıdan giriş `src/gelen.ts`. `src/Bahce.tsx` bahçe, `src/Efekt.tsx` SAO/ekran yansıması/parlama/güneş huzmesi/keskinleştirme zinciri.
- `src/Sahne.tsx` sahne, `src/Hava.tsx` saat/hava tablosu (`AN`), güneş/ay diski, yağmur; `src/Deniz.tsx`; `src/maki.ts` yamaçtaki orman (ağaç başına 2 üçgen görüntü kartı); `src/malzeme.ts` malzeme tablosu ve gölgelendirici ekleri; `src/Dongu.tsx` uyarlamalı kalite; `src/Yuru.tsx`+`src/fizik.ts` yürüyüş (kaydırarak bakma, yere dokunarak gitme, kol/klavye); `src/Arayuz.tsx`+`src/stil.css` arayüz (dik telefon ≤600 px genişlik, yatay telefon ≤500 px yükseklik).
- `src/Dag.tsx`: 3,3–52 km arası gerçek Toroslar (tek çizim, kendi gölgelendiricisi) ve uçarken çevredeki ağaçlar (`Orman`). `src/Ucus.tsx`: serbest uçuş (`mod: 'uc'`); yere/binaya girmeme `public/model/yuk.bin` tablosundan (`model/build.mjs maki` üretir). Veriler `model/kaynak/uydu.py` (Copernicus Sentinel-2 + DEM GLO-30, Terrain Tiles, Poly Haven); kaynak satırı arayüzde ve README’de kalmalı. Yakın arazinin rakımı `model/arazi.json` (gerçek yükseklik, hataları ort. <1 m).
- `src/Uygulama.tsx`+`src/ana.css`: ana sayfa (projeler `data/projeler.json`, görseller `public/foto/*.webp`). 3B, projeye girince bir kez kurulur; ana sayfaya dönünce gizlenir ve durur (`store.ts` `ara`). Geçiş adres sonuyla: `src/gezinti.ts` (`#cevik-yapi`; `#test` doğrudan 3B). Yeni proje: listeye kayıt; kendi 3B modeli olacaksa `gezinti.ts` ve `Showroom` o kimliğe göre ayrılır.
- `public/veri/daireler.json`: satış verisi (kullanıcının düzenleyeceği tek dosya).
- `uygulama/`: çevrimdışı çalışma (`sw.js` şablon, `sw.mjs` derleme sonunda dosya tablosunu doldurur → `out/sw.js`); `public/manifest.webmanifest`, `public/simge-*.png`. Kayıt `app/Istemci.tsx` içinde.
- `uygulama/gizlilik.html`: App Store gizlilik politikası (`/gizlilik.html`); uygulama veri toplamaya, ölçüme ya da yeni izne başlarsa güncelle.
- `.github/workflows/yayin.yml`: PR'da test + derleme, `main`'de GitHub Pages yayını (`TABAN` alt klasörü ile).
- `android/`, `ios/`, `capacitor.config.json`: indirilebilir telefon uygulaması (Capacitor, Node 24). `npm run mobil` siteyi `MOBIL=1` ile derleyip iki projeye kopyalar. `.github/workflows/uygulama.yml`: Android APK'sı `uygulama` sürümüne yüklenir (`deneme.keystore` herkese açık deneme anahtarıdır, Play Store için kullanılmaz); iPhone için `APPLE_TEAM_ID`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` gizli değişkenleri girilince TestFlight'a gider.
- `vite.config.mjs` + `onizleme/`: aynı kaynağın claude.ai önizleme derlemesi (`onizleme-cikti/`).

## Kurallar
- Ölçü uydurma; bilinmeyen “temsilî” diye işaretlenir. Çatı yok (düz ve boş teras: güneş enerjisi, baca, anten konmaz), zemin boş otopark, deniz manzarası son 2 katta (4. ve 5.; arayüz `daireler.json` `deniz` alanından okur).
- Performans: çizim çağrısı ≤ ~140, “orta” kalitede ≤ ~900 bin üçgen. Yeni doku eklerken `doku()` anizotropi kuralına bak (kabartma 4, zemin 6–8).
- Netlik: hareketteyken `Dongu.tsx` basamakları, kamera durunca ekranın kendi çözünürlüğü (≤6,5 MP). Telefonda bulanıklık şikâyeti olursa önce buraya bak.
- Isınma: `store.ts` `guc` (Serin/Dengeli/En yüksek, Görünüm menüsü, `localStorage`). Dengeli’de telefon “yüksek”e kendiliğinden çıkmaz; kamera dururken kare sayısı 24→12→2 iner (telefonda 2,5 / 8 / 25 sn’de) ve kareler arasında `setTimeout` ile uyunur. Yeni sürekli animasyon eklerken bunu bozma.
- Otopark: park eden araçlar `src/fizik.ts` `PARKLI` (çizim ve çarpışma aynı listeden), gelen aracın yeri `src/gelen.ts` `PARK`. Merdiven kapısının önündeki taralı yaya yoluna araç konmaz (`model/yuru.test.mjs` sınar).
- Kenar yumuşatma: sahne hedefe sıkıştırılmış (0–1) yazılır, `Efekt.tsx` son geçişte açar (`malzeme.ts` `SIK`/`AC`). Yeni `ShaderMaterial` parlak renk yazıyorsa sonuna `SIK` eklenmeli, yoksa rengi yanlış çıkar.
- Sahne hedefi 10 bit (RGB10_A2), `SIK` karekök yazar; yarı saydam siyah gölge çizen malzeme saydamlığını `1-sqrt(1-a)` ile verir. Saydamlık kanalı parlak zemin işaretidir (`malzeme.ts` `PARLAK`, 2/3 cilalı, 1/3 ıslak): yansıma yalnız orada ve yalnız içerideyken/yağmurda hesaplanır.
- Takılma: hareket ve duruş için iki hedef takımı elde tutulur (`Efekt.tsx` `Takim`); ilk kez görünecek malzeme `Sahne.tsx` `Isinma` grubuna eklenir ki programı açılışta derlensin; gölge haritası yalnız hareket bitince yenilenir (`golgeYenile`).
- Gökyüzü görüntüsü ufkun 5,6° altından başlar (`model/kaynak/gok_bant.py`); `Hava.tsx` ve `Deniz.tsx` aynı eşlemeyi kullanır.
- Gökyüzü `scene.background` değil, `Hava.tsx` `Kubbe` (three 6 yüzlü kopya çıkarıp ~100 MB yiyordu). Çizim sırası: bina 0, ağaç 1, zemin 2, arazi 3, deniz 4, dağ ve gökyüzü 5.
- Tuval opak bağlamla açılır (`src/Sahne.tsx` `opak`); three'nin `alpha: false` seçeneği yetmez, yaprak kenarları beyazlar.
- Mobilya `model/mobilya.mjs` (döşeme, örtü, kırlent üreteçleri); `model/mobilya.test.mjs` eşya–eşya, eşya–duvar ve kapı çakışmasını ölçer, yeni eşya ekleyince çalıştır.
- Test: `npm test`; adres sonuna `#test` konunca `window.__s` (durum) ve `window.__r3` açılır, `?kalite=dusuk|orta|yuksek` kaliteyi sabitler.
