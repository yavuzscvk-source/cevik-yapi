# Çevik Yapı – 3B daire gezisi

Susanoğlu'ndaki binanın tarayıcıda gezilen 3B modeli: dışarıdan 360° bakış, kat ve daire seçimi, dairenin içinde yürüyüş, 6 saat/hava durumu (gün doğumu, güneşli, parçalı bulutlu, yağmurlu, gün batımı, gece), eşyalı/eşyasız.

## Satış bilgilerini değiştirmek
Tek dosya: `public/veri/daireler.json`

- `durum`: `"satilik"`, `"rezerve"` veya `"satildi"` (dosyadaki yazımı koruyun)
- `fiyat`: boşsa sitede fiyat görünmez
- `deniz`: `true` olan dairede “Deniz” manzarası yazar (şu an 4. ve 5. kat)
- `whatsapp` / `telefon`: doldurulunca iletişim düğmeleri görünür (WhatsApp ülke koduyla, ör. `90532...`)
- `ornekVeri`: gerçek bilgiler girilince `false` yapın; “Durumlar örnektir” notu kalkar

## Kesin olanlar ve temsilî olanlar
- **Plandan ölçülen:** duvarlar, odalar, kapı ve pencere yerleri, balkonlar, merdiven, asansör, kolonlar. Ölçüler plan ekran görüntüsünden okundu; plandaki yazılı ölçülerle yaklaşık %2,5 fark olabilir. m² değerleri net iç alandır, tapu/brüt m² değildir.
- **Açık veriden:** arazi yüksekliği, denizin yönü ve bina kotu (deniz + yaklaşık 38,8 m).
- **Temsilî:** cephe renkleri, eşyalar, malzemeler, komşu binaların ayrıntıları, orman, araçlar, bahçe. Satış durumları örnektir.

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
npm run model      # 3B modeli plandan yeniden üretir (~1 dk)
```
`out/` klasörü herhangi bir statik sunucuda (GitHub Pages, Vercel, Netlify, kendi alan adınız) çalışır.

## Görsel kaynakları
Gökyüzü, ağaç, toprak ve kaya taramaları Poly Haven (CC0; ticari kullanım serbest). Arazi yüksekliği açık Terrarium/SRTM verisi.
