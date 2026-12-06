# Eksikler ve bilinen farklar

## Kurtarılamayanlar (yayında herkese açık değil)

- **Sunucu tarafı kod**: `server/pricing.php`, `getusers.php`, `users.php` ve veritabanı yayında yok. Yerel geliştirme için istemcinin sözleşmesine göre **yeni** bir mock API yazıldı (`server/api.mjs`); bu, orijinal PHP kodu değildir.
- **Geri bildirim API'si** (`yasyar.site`) sunucu kodu.
- **Firebase proje ayarları / güvenlik kuralları**: yalnızca istemci yapılandırması mevcut.
- **Kaynak haritaları**: yok (404). Yorumlar, orijinal yerel değişken adları, orijinal dosya bölümlemesi
  ve TypeScript tipleri (varsa) geri getirilemez.
- **Yayında olmayan dosyalar** (404): `robots.txt`, `sw.js`, `manifest.json`, kökteki android-chrome/mstile ikonları.
  `site.webmanifest` içindeki bazı ikon yolları bu yüzden yayında da kırıktır; aynen bırakıldı.

## Bilinen derleme farkları

- **MainPage1.css (−82 bayt)**: yayındaki CSS'te `.custom-slider .q-slider__track` kuralı iki kez var.
  Mevcut esbuild aynı `<style>` bloğundaki özdeş kuralları birleştiriyor. Görsel etki yok; hack yapılmadı.
- **MainPage1.js (−8 bayt)** ve parça hash'leri: Rollup'ın import/export takma ad harfleri farklı. Normalleştirilmiş
  yapı aynı.
- Parça dosya adlarındaki hash'ler orijinalden farklıdır (`index.css` hariç).

## Orijinalde de bulunan uyarılar (düzeltilmedi, sadakat için)

- Geliştirme modunda `Invalid prop: type check failed for prop "simple"... got String "true"`: orijinal derlenmiş
  kodda da aynı string geçiliyor.
- `[Vue warn]: Plugin has already been applied`: store hem boot dosyasında hem Quasar tarafından kuruluyor (orijinalde de öyle).

## Yeniden kurgulanan adlar

`setPngDpi`, `setJpegDpi`, `BatchImageProcessor`, `useRecentColors`, `src/firebase.js` düzeni ve tüm yerel
değişken adları orijinal kaynak adları değil, açıklayıcı yeniden adlandırmalardır (bkz. RECOVERY.md §4).
