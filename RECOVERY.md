# Kurtarma raporu

> **Not (2026-12-05):** Bu rapor ilk kurtarma aşamasını anlatır. Proje daha sonra PeekMarket adıyla
> yeniden markalandı ve yerel API/giriş katmanı eklendi (PROGRESS.md, Aşama 2). Bu yüzden `src/` artık
> orijinal derlemeyle bire bir aynı çıktıyı üretmez; aşağıdaki karşılaştırmalar kurtarma anındaki durumu gösterir.

## 1. Teknik analiz (yayındaki dosyalara dayanarak)

| Konu | Bulgu | Kanıt |
|---|---|---|
| Çatı | Quasar 2.16.9 + Vue 3.4.38 (çoğunlukla Options API) | `index.e82a8b9d.js` içindeki sürüm dizeleri, `q-*` sınıfları |
| Derleme aracı | @quasar/app-vite 1.x (Vite 2.9.x, esbuild küçültme, Rollup parçalama) | `isim.hash8.js` adlandırma, `__vitePreload`, `modulepreload` polyfill |
| Yönlendirme | vue-router 4.4.3, `createWebHashHistory` | `#/` ve `#/color` rotaları; Quasar yapılandırmasında `vueRouterMode` "history" görünür ama derlenmiş kod hash kullanır |
| Durum | Vuex 4.0.2 (tek modül: kullanıcı, kredi, fiyatlandırma) | `store.c82db518.js`, `index` içinde `createStore` |
| HTTP | axios 1.7.7, `baseURL: https://bitmap.designfamilymarket.com/server` | `/pricing.php`, `/getusers.php`, `/users.php` |
| Kimlik | Firebase 10.13.1 Auth, `GoogleAuthProvider` + `signInWithPopup` | `firebase.72574400.js` |
| Diğer | Firestore başlatılıyor ama kullanılmıyor | aynı parça |
| Görüntü işleme | Canvas 2D (getImageData/putImageData), 11 dithering algoritması | `MainPage1`, `MainPage2` |
| Vektör | imagetracerjs 1.2.6 → SVG | `dpiUtils` parçası |
| Dosya | jszip 3.10.1 + file-saver 2.0.5 (toplu ZIP, dinamik import), piexifjs (JPEG DPI/EXIF) | `dpiUtils` |
| CSS | Quasar CSS + bileşen başına `scoped` CSS, Sass değişkenleri (`$primary #000`, `$secondary #fff`) | `*.css` parçaları |
| Tarayıcı depolama | localStorage: `downloadCount`, `totalDownloadCount`, `recentColors`, `batchProcessorFormat`; Firebase IndexedDB | kod |
| Harici API | `https://yasyar.site/feedbacks/api_submit.php` (geri bildirim) | `MainPage2` |
| PWA / SW | Yok (service worker, manifest.json, robots.txt 404) | HTTP denemeleri |
| Kaynak haritası | **Yok** (tüm `.map` istekleri 404) | HTTP denemeleri |

## 2. İndirilen dosyalar

Tüm herkese açık dosyalar `original/` altında, bayt bayt değiştirilmeden duruyor. HTTP yanıt başlıkları
`original/headers.txt` içinde. Liste: `index.html`, 7 JS parçası, 5 CSS parçası, 8 font dosyası,
favicon/ikon seti, `site.webmanifest`, `browserconfig.xml`, `assets/icons/*.svg` (6 adet), `start.jpg`, `start1.jpg`.
Tembel yüklenen her parça, uygulamanın tüm sayfaları ve modalları gezilerek ve JS içindeki import
haritası okunarak bulundu.

## 3. Yöntem

Kaynak haritası olmadığı için kod, kendi yazdığım araçlarla derlenmiş çıktıdan **geri derlendi**
(`recovery/tools/`):

1. **`names.mjs`**: paylaşılan parçaların (`index`, `firebase`, `dpiUtils`) tek harfli dışa aktarımları,
   tanımları okunarak gerçek adlarına eşlendi (`index-exports.tsv`).
2. **`decompile.mjs`**: Vue derleyicisinin ürettiği render fonksiyonları (`createElementVNode`,
   `withDirectives`, `renderList`...) tekrar `<template>`'e çevrildi: v-if/v-else zincirleri, v-for, slotlar,
   v-model, olay değiştiricileri, dinamik slot adları ve çoklu kök desteğiyle.
3. **`modernize.mjs`**: esbuild'in düşürdüğü sözdizimi geri yüklendi (`?.`, `?.()`, `??`, `if (!x) return;`,
   `true/false/undefined`), kullanılmayan geçici değişkenler silindi.
4. **`rename-locals.mjs`**: yerel değişkenlere bağlama göre açıklayıcı adlar verildi (canvas, ctx, img, response...).
5. **`split-css.mjs`**: parça CSS'i `[data-v-xxxx]` kapsam kimliğine göre bileşenlere bölündü, `:deep()`
   geri yüklendi, keyframe hash ekleri kaldırıldı.
6. **`assemble.mjs`**: `recovery/decompiled/` + CSS'ten son `src/**/*.vue` dosyaları üretildi. Tüm elle
   yapılan düzeltmeler bu dosyadaki `patches` listesinde; adım tekrar çalıştırılabilir.

Yeniden üretmek için:

```powershell
cd recovery\tools; npm install; sh run-all.sh; node assemble.mjs
```

## 4. Orijinal ↔ yeniden kurgulanmış ayrımı

| Dosya | Durum |
|---|---|
| `original/**` | **Orijinal**, değiştirilmemiş |
| `recovery/beautified/**` | Orijinal, yalnızca biçimlendirilmiş |
| `src/pages/*.vue`, `src/layouts/AlterLayout.vue`, `src/components/*.vue` | **Geri derlenmiş**: mantık, şablon ve CSS derlenmiş koddan birebir çevrildi. Bileşen adları (`name:` alanı), prop/olay/veri/metot adları orijinaldir (derlemede korunurlar). Yerel değişken adları **yeniden adlandırma**dır. |
| `src/store/index.js` | Geri derlenmiş; state/getter/action adları orijinal, yerel adlar yeniden adlandırma |
| `src/utils/dpiUtils.js` | **Yeniden kurgu**: davranış derlenmiş koddan, ancak `setPngDpi`/`setJpegDpi` adları ve dosya adı benim seçimim. Dosya adı Rollup parça adından (`dpiUtils`) çıkarıldı. |
| `src/utils/BatchImageProcessor.js` | Geri derlenmiş sınıf (paketteki adı `Ai`); sınıf ve dosya adı **yeniden kurgu** |
| `src/composables/useRecentColors.js` | Geri derlenmiş; ad **yeniden kurgu** |
| `src/firebase.js` | Yapılandırma değerleri pakette açık olarak bulunan değerlerdir; dosya düzeni **yeniden kurgu** |
| `src/router/*`, `src/boot/*`, `src/App.vue`, `quasar.config.js`, `index.html`, `package.json` | Derlenmiş çıktıdan çıkarılan bilgilere göre Quasar şablonu düzeninde **yeniden yazıldı** |
| `src/css/app.scss` | Boş (orijinalde genel uygulama CSS'i yok) |

## 5. Doğrulama

### Derleme karşılaştırması (`npm run build` ↔ yayındaki dosyalar)

| Parça | Orijinal bayt | Yeniden derlenmiş bayt |
|---|---:|---:|
| index.js | 200 735 | 200 735 |
| index.css | 202 168 | 202 168 (**aynı hash**: `c0946697`, bayt bayt aynı) |
| AlterLayout.js / .css | 6 368 / 1 194 | 6 368 / 1 194 |
| MainPage1.js / .css | 33 023 / 7 745 | 33 015 / 7 663 |
| MainPage2.js / .css | 115 161 / 30 945 | 115 161 / 30 945 |
| dpiUtils.js / .css | 301 163 / 17 171 | 301 163 / 17 171 |
| firebase.js | 241 980 | 241 980 |
| store.js | 112 | 112 |

- Tanımlayıcılar normalleştirildikten sonra (`normalize.mjs`) tüm JS parçaları **yapısal olarak aynı**;
  yalnızca Rollup'ın import/export takma ad harfleri farklı (MainPage1'deki 8 baytlık fark bundan geliyor).
- CSS kural kural karşılaştırıldı (`css-diff.mjs`): tek fark MainPage1.css'te, bkz. MISSING.md.

### Tarayıcı karşılaştırması (yerel ↔ canlı)

- `#/` ve `#/color` ekran görüntüleri aynı.
- Canvas piksel hash'leri aynı: iki sayfanın açılış görseli, sürükle-bırak ile yüklenen görsel, 11 dithering
  yönteminin 10'u ("Random" tanımı gereği `Math.random` kullandığı için her çalıştırmada farklı).
- `generateSvgFromCanvas` SVG çıktısı aynı (147 878 karakter, aynı hash).
- INFO (TabbedModal ve sekmeleri), Edit Palettes ve Feedback modalları açılıyor.
- `pricing.php` yerelden 200 döndü, store'daki `pricingConfig` yüklendi.
- Üretim derlemesi (`dist/spa`) `scripts/serve-dist.mjs` ile sunuldu: iki sayfa yükleniyor, konsol hatası yok, tüm istekler 200.

## 6. Güvenlik notu

`MainPage2` içindeki geri bildirim isteği istemci paketine gömülü sabit bir `X-API-Token` başlığı
gönderiyor. Bu belirteç yayındaki herkese açık JS'te zaten görünüyor; kurtarılan kodda aynen korundu.
Belirtecin yenilenmesi ve doğrulamanın sunucu tarafına taşınması önerilir (bkz. ROADMAP.md).
Firebase web yapılandırması (apiKey vb.) gizli değildir; güvenlik Firebase kurallarına bağlıdır.
