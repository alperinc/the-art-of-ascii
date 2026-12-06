# Yol haritası

## Yakında

1. Git deposu başlatıp mevcut hali ilk sürüm olarak kaydetmek.
2. Gerçek arka uç: `server/api.mjs` mock'undaki sözleşmeyi (aşağıda) temel alarak üretim API'sini yazmak/bağlamak, `API_BASE` ile seçmek.
3. Kimlik: PeekMarket için kendi Firebase projesini açıp `src/auth/firebase-auth.js` yapılandırmasını değiştirmek (şu an eski BDFM projesinin istemci ayarları duruyor).
4. Metinler: giriş modalındaki "Enter with Google" yazısı yerel modda da görünür; INFO/kullanım şartları/gizlilik içeriklerini PeekMarket için yazmak (`server/seed.json` → `content`).
5. `project_page`, `project_social`, `guides_url`, `slogan_url` ayarlarına gerçek PeekMarket bağlantılarını girmek (şu an `example.com`).

## API sözleşmesi (istemcinin kullandığı)

| Uç nokta | Gövde | Yanıt |
|---|---|---|
| `POST pricing.php` | `{action:"getPricing"}` | `{status, config}` |
| `POST getusers.php` | `{uid}` | `{status, user:{id,uid,name,email,credits,pngs,feedback,batch,await}}` |
| `POST users.php` | `createUser {uid,name,email}` | `{status}` |
| | `decreaseCredits {uid}` | `{status}` / `{status:"error",message}` |
| | `incrementPngs {uid}` | `{status}` |
| | `incrementFeedback {uid}` | `{status, firstFeedback, creditsAdded}` |
| | `activateCode {id, code}` | `{status, credits}` |
| | `getSetting {settingName}` | `{status, value}` |
| | `updateUserBatch {uid, batch}` | `{status, message}` |
| `GET admin/content.php` | | `{tabsContent:{info,overview,promotion,termofuse,policy}}` |
| `POST feedback.php` | `{review,email,username,social,screenshot,site_source}` | `{status}` |

Ayarlar: `batch_black`, `batch_color`, `watermark_opacity`, `batchpass`, `dithering_preview`,
`project_page`, `project_social`, `guides_url`, `slogan_url`.

## Güvenlik notları

- Kredi düşümü ve toplu işleme şifresi (`batchpass`) istemci tarafında kontrol ediliyor; üretim arka ucunda doğrulama sunucuya taşınmalı (şifre `getSetting` ile istemciye gönderilmemeli, kredi kontrolü sunucuda yapılmalı).
- Eski geri bildirim belirteci koddan çıkarıldı; yeni belirteç `.env` ile verilir ve istemciye gömülür, bu yüzden gizli değildir.

## ASCII aracı için sonraki adımlar

- Dönüştürmeyi bir Web Worker'a taşımak (`sampler.js`/`converter.js` DOM'suz, hazır); 400 sütun şekil modunda kaydırıcı akıcılığı için.
- Blok karakterlerde ara çizgileri gidermek: ikili stilleri dikdörtgen olarak çizme seçeneği veya hücre boyutunu tam piksele yuvarlama.
- Renkli modda palet eşleme (mevcut renkli sayfanın paletleriyle ortak).
- ASCII dışa aktarmalarının kredi sistemine bağlanıp bağlanmayacağına karar vermek.
- ~~ASCII ve MOTION sayfalarının ortak yerleşimi~~ (v0.3.0: `tool-page.css`, `ModeSelector.vue`). Kurtarılan iki sayfa kendi kopyalarını kullanmaya devam ediyor.

## MOTION aracı için sonraki adımlar

- GIF kodlamasını ve kare üretimini bir Web Worker'a taşımak (`sources.js`, `gif.js` DOM'suz, hazır); büyük GIF'lerde arayüz akıcılığı için.
- Tam renkli halftone GIF boyutu: isteğe bağlı palet boyutu veya nokta kenarlarını keskinleştirme seçeneği (ölçüm: BENCHMARKS.md).
- Video kaydını gerçek zamandan bağımsız yapmak (WebCodecs `VideoEncoder` + kapsayıcı yazıcı); sekme gizliyken de çalışsın.
- Efektleri birleştirme (ör. drift + glint) ve görsel üzerinde efekt bölgesi seçimi.

## Zincirleme çalışma için sonraki adımlar

- Zinciri oturumlar arasında saklamak (IndexedDB) ve yenilemeden sonra geri yüklemek.
- BLACK|WHITE ve COLOR'a da isteğe bağlı "önceki sonucu kullan" seçeneği (ör. ASCII çıktısını yeniden titretmek).

## Araç sayfaları için sonraki adımlar

- MOTION'a hücre renklerini de taşımak (şu an tema rengi kullanılıyor).
- DRAW: dikdörtgen seçim, taşıma/kopyalama; LINE için süre ölçümü (BENCHMARKS.md).

## Daha sonra (isteğe bağlı)

- Bilinen uyarılar (`simple="true"` prop tipi, çift store kurulumu).
- Kullanılmayan Firestore başlatmasını kaldırmak.
- @quasar/app-vite 2.x / güncel bağımlılıklara geçiş.
- Büyük bileşenleri (MainPage1/2, ~3000 satır) daha küçük parçalara bölmek, yeniden adlandırılan yerel değişkenleri gözden geçirmek.
