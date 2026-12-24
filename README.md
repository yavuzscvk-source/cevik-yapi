# Çevik Yapı – 3B daire gezisi

Susanoğlu ve Sarıcalar'daki iki binanın tarayıcıda gezilen 3B modeli: dışarıdan 360° bakış, kat ve daire seçimi, dairenin içinde yürüyüş, çevrede uçuş, 8 saat/hava durumu (gün doğumu, güneşli, parçalı bulutlu, sisli, yağmurlu, fırtınalı, gün batımı, gece), eşyalı/eşyasız.

## Satış bilgilerini değiştirmek
Susanoğlu: `public/veri/daireler.json`, Sarıcalar: `public/veri/saricalar.json`

- `durum`: `"satilik"`, `"rezerve"` veya `"satildi"` (dosyadaki yazımı koruyun)
- `fiyat`: boşsa sitede fiyat görünmez
- `deniz`: `true` olan dairede “Deniz” manzarası yazar (şu an 4. ve 5. kat)
- `whatsapp` / `telefon`: doldurulunca iletişim düğmeleri görünür (WhatsApp ülke koduyla, ör. `90532...`)
- `ornekVeri`: gerçek bilgiler girilince `false` yapın; “Durumlar örnektir” notu kalkar

## Ana sayfa ve yeni proje
Ana sayfadaki projeler `data/projeler.json` dosyasındadır; görseller `public/foto/` klasöründe durur. `"yakinda": true` olan proje yalnız adı ve yazısıyla görünür.

## Kesin olanlar ve temsilî olanlar
- **Plandan:** duvarlar, odalar, kapı ve pencere yerleri, balkonlar, merdiven, asansör, kolonlar ve m² değerleri 1/50 ölçekli “1. Kat Planı” üzerindeki yazılı ölçülerden alındı (2+1: net 51, brüt 67 m²; 1+1: net 37, brüt 54 m²).
- **Açık veriden:** arazi yüksekliği, denizin yönü, bina kotu (deniz + yaklaşık 38,8 m), çevredeki yolların ve binaların yerleri.
- **Temsilî:** pencere denizlik yükseklikleri, 2–5. katların 1. katla aynı olduğu, cephe ve çatı donanımı, eşyalar, malzemeler, bahçe duvarı ve otomatik kapı, araçlar (plakalar dahil), komşu binaların kat sayısı ve ayrıntıları, orman. Satış durumları örnektir.

### Sarıcalar
- **Mimari projeden:** katlar, duvarlar, kapı ve pencereler, balkonlar, merdivenler, asansörler, kotlar ve paftada yazan net alanlar.
- **Açık veriden:** arazi, dağlar, yollar, komşu binaların yerleri, Göksu Nehri, Silifke Kalesi'nin yeri ve sur hattı.
- **Temsilî:** projede ölçüsü yazmayan iç bölmeler (planda “yaklaşık”), eşyalar, malzemeler, dükkân donanımı, bahçe duvarı, araçlar, komşu binaların ayrıntıları, kalenin burçları ve yükseklikleri. Dağlar gerçek yüksekliklerinden biraz (uzakta en çok %25) belirgin çizilir. Satış durumları örnektir.

## Yayın ve uygulama
- **Yayın:** depoda Settings → Pages → Source: **GitHub Actions** seçilince, `main` dalına giren her değişiklik kendiliğinden yayımlanır: https://yavuzscvk-source.github.io/cevik-yapi/
- **Telefona kurma:** iPhone/iPad'de Safari → Paylaş → Ana Ekrana Ekle; Android'de Görünüm → Uygulama olarak ekle. Bir kez açıldıktan sonra internetsiz de çalışır.
- Yeni sürüm arkada iner, bir sonraki açılışta görünür; satış bilgileri her açılışta tazelenir.

## Çalıştırma
```
npm install
npm run dev        # geliştirme
npm run build      # yayınlanacak statik site: out/ (alt klasör için TABAN=/ad)
npm test           # plan ve yürüyüş testleri
npm run model      # Susanoğlu modelini plandan yeniden üretir (~3 dk)
node model/saricalar/build.mjs   # Sarıcalar modeli (tam kalite ~20 dk, --hizli ile ~3 dk)
```
`out/` klasörü herhangi bir statik sunucuda (GitHub Pages, Vercel, Netlify, kendi alan adınız) çalışır.

## Kaynaklar ve lisanslar
- **Dağlar ve arazi:** Contains modified Copernicus Sentinel data 2026. Copernicus DEM GLO-30: © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved. Yakın arazi: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (SRTM vb.). Kaya dokusu: Poly Haven (CC0).
- **Harita:** `model/harita.json`, `model/saricalar/harita.json` ve `yollar.json` yol, nehir, sur ve bina izleri © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright), Microsoft ML Buildings ve [Overture Maps](https://overturemaps.org) verisinden üretildi; bu dosya [ODbL](https://opendatacommons.org/licenses/odbl/1-0/) ile paylaşılır.
- **Gökyüzü, ağaç yaprağı, ot, çalı, toprak, kaya ve kale taşı taramaları:** Poly Haven (CC0). **Arazi yüksekliği:** açık Terrarium/SRTM verisi.
- **Araç modelleri** (Sketchfab, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); görünmeyen parçalar çıkarıldı, sadeleştirildi, yeniden boyandı):
  - “[Nissan Sylphy ev 2018](https://sketchfab.com/3d-models/26b14a10024e4a3ca5f27af75b0d6d88)” – Davidson
  - “[Kia Sportage (SL 2011-2014)](https://sketchfab.com/3d-models/f15205a444fb42f7a2ebf6765a36026a)” – farhad.Guli
  - “[Gourami - Luxury Saloon](https://sketchfab.com/3d-models/bf29aca039c447ab913608e3f6818875)” – Fishboe
  - “[Mercedes S-class](https://sketchfab.com/3d-models/8095e37cc664438d9e0995481280da97)” – SipanBareyan
  - “[Volvo XC90](https://sketchfab.com/3d-models/10f799e0228d4720837b10746fb7669b)” – Staks (yalnız sürücü kabini)
