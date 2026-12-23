# Çevik Yapı 3B showroom

Susanoğlu (Silifke/Mersin) 5 kat, 10 daire (5×2+1, 5×1+1) binanın tarayıcıda gezilen 3B modeli. Next.js 16 (statik çıktı) + React Three Fiber.

## Yapı
- `model/plan.mjs`: plan ekran görüntüsünden metreye ölçüler (tek doğruluk kaynağı). `model/build.mjs`: GLB + pişmiş ışık (`node model/build.mjs [ic|cevre|maki] [--hizli]`; `maki` yalnız ağaç yerleşimi, 4 sn). `model/kaynak/`: doku üreticileri (Poly Haven CC0 taramalarını indirip kart/doku üretir; indirilen dosyaların durduğu klasörden çalıştırılır, `K` yolu ona göre ayarlanır).
- `src/Sahne.tsx` sahne, `src/Hava.tsx` saat/hava tablosu (`AN`), güneş/ay diski, yağmur; `src/Deniz.tsx`; `src/maki.ts` yamaçtaki orman (ağaç başına 2 üçgen görüntü kartı); `src/malzeme.ts` malzeme tablosu ve gölgelendirici ekleri; `src/Dongu.tsx` uyarlamalı kalite; `src/Yuru.tsx`+`src/fizik.ts` yürüyüş; `src/Arayuz.tsx`.
- `public/veri/daireler.json`: satış verisi (kullanıcının düzenleyeceği tek dosya).
- `vite.config.mjs` + `onizleme/`: aynı kaynağın claude.ai önizleme derlemesi (`onizleme-cikti/`).

## Kurallar
- Ölçü uydurma; bilinmeyen “temsilî” diye işaretlenir. Çatı yok (düz teras), zemin boş otopark, ilk 2 kat hariç deniz görünür (3.–5. kat).
- Performans: çizim çağrısı ≤ ~130, “orta” kalitede ≤ ~700 bin üçgen. Yeni doku eklerken `doku()` anizotropi kuralına bak (kabartma 2, zemin 3).
- Tuval opak bağlamla açılır (`src/Sahne.tsx` `opak`); three'nin `alpha: false` seçeneği yetmez, yaprak kenarları beyazlar.
- Test: `npm test`; adres sonuna `#test` konunca `window.__s` (durum) ve `window.__r3` açılır, `?kalite=dusuk|orta|yuksek` kaliteyi sabitler.
