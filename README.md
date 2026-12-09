# PeekMarket

Görselleri piksel bitmap'e, renkli dithering görsellere ve vektör SVG'ye dönüştüren web aracı.
Kod tabanı, `bitmap.designfamilymarket.com` (BDFM) uygulamasından geri kazanıldı
([RECOVERY.md](RECOVERY.md)) ve **PeekMarket** adıyla yeniden markalandı.

## Hızlı başlangıç (Windows)

`start.cmd` dosyasına çift tıklayın veya:

```powershell
.\start.cmd            # geliştirme sunucusu + yerel API -> http://localhost:9000
.\start.cmd build      # üretim derlemesi                -> dist\spa
.\start.cmd preview    # derle + dist\spa ve yerel API'yi sun -> http://localhost:4000
```

İlk çalıştırmada `node_modules` yoksa `npm install` otomatik yapılır. Node.js 18+ gerekir.

## Yerel çalışma modu (varsayılan)

Hiçbir dış servise ihtiyaç duymadan tüm özellikler çalışır:

| Parça | Yerelde | Dosya |
|---|---|---|
| API (fiyatlar, kullanıcı, kredi, ayarlar, içerik, geri bildirim) | Sahte (mock) API, `/server/*` | `server/api.mjs`, `server/seed.json` |
| Giriş | Sabit yerel kullanıcı ("Local Developer"), Firebase yok | `src/auth/local-auth.js` |
| Veri | `server/data/db.json` (ilk çalıştırmada seed'den oluşur; silerseniz sıfırlanır) | |

Test kodları (`server/seed.json` içinden değiştirilebilir):

- Kredi kodu: `LOCAL100` (+100 kredi)
- Toplu işleme erişim kodu: `LOCALBATCH`
- Yeni kullanıcıya 10 kredi verilir, ilk geri bildirim +5 kredi kazandırır.
- Yerel veritabanını görmek için: `http://localhost:9000/server/_db`

## Yapılandırma

`.env.example` dosyasını `.env` olarak kopyalayın:

| Değişken | Varsayılan | Anlamı |
|---|---|---|
| `API_BASE` | `/server` | `/` ile başlarsa yerel mock API; aksi halde gerçek arka uç adresi |
| `FREE_MODE` | `true` | Kayıt, giriş, kredi ve filigran yok; her şey herkese açık. `false` = kurtarılmış hesap/kredi sistemi (o zaman `AUTH_MODE` geçerli) |
| `AUTH_MODE` | `local` | `firebase` = Google ile giriş (`src/auth/firebase-auth.js`) |
| `FEEDBACK_URL` | `/server/feedback.php` | Geri bildirim uç noktası |
| `FEEDBACK_TOKEN` | boş | İsteğe bağlı `X-API-Token` başlığı |
| `SHOP_URL` | boş | `project_page` ayarı yüklenemezse kullanılan bağlantı |

## Klasör yapısı

| Yol | İçerik |
|---|---|
| `src/` | Uygulama (Quasar 2 + Vue 3) |
| `src/config.js` | Çalışma zamanı ayarları (ortam değişkenlerinden) |
| `src/auth/` | `local-auth.js` (yerel) ve `firebase-auth.js` (Firebase); `src/firebase.js` seçileni dışa aktarır (`#auth` takma adı, `quasar.config.js`) |
| `server/` | Yerel mock API ve başlangıç verisi |
| `public/` | Statik dosyalar: logo, favicon seti, örnek görseller |
| `branding/` | Logo kaynağı; `npm run icons` favicon setini yeniden üretir |
| `scripts/` | `serve-dist.mjs` (üretim önizleme + API), `make-icons.mjs` |
| `src/utils/ascii/` | ASCII motoru (DOM'suz çekirdek + glyph ölçümü + dışa aktarma) |
| `src/utils/motion/` | MOTION: kaynaklar/efektler, halftone, GIF kodlayıcı, video/HTML dışa aktarma |
| `src/components/ModeSelector.vue`, `src/css/tool-page.css` | Yeni araç sayfalarının ortak mod seçicisi ve yerleşimi |
| `bench/` | Ölçüm betikleri ve sonuçları |
| `original/` | Geri kazanımın kaynağı olan yayındaki dosyalar (değiştirmeyin) |
| `recovery/` | Geri derleme araçları ve ara çıktılar (bkz. RECOVERY.md) |

## Komutlar

```powershell
npm install
npm run dev
npm run build
npm run preview
npm run icons
```

## Sayfalar

- `#/` **MainPage1**: siyah-beyaz bitmap (boyut, eşik, 11 dithering yöntemi, SVG/PNG/JPG, toplu işleme)
- `#/color` **MainPage2**: renkli dithering ve paletler (palet düzenleme, son renkler, filigran, geri bildirim)
- `#/ascii` **AsciiPage**: görselden ASCII / blok / braille metin sanatı; TXT, HTML, SVG, PNG (FEATURES.md)
- `#/draw` **DrawPage**: metin sanatını elle düzenleme (kalem, çizgi, kutu, yazı, doldurma; TXT/HTML/SVG/PNG)
- `#/type` **TypePage**: yazıdan büyük harfli metin sanatı (7 stil, çerçeve)
- `#/line` **LinePage**: görselin kenarlarından çizgi sanatı
- `#/adjust` **AdjustPage**: yüklemeyi ton, renk ve kırpma ile düzenleme (diğer modlardan önce)
- `#/motion` **MotionPage**: görsel, yazı veya prosedürel kaynaktan döngülü animasyon (ASCII, halftone, piksel); GIF, video, PNG, HTML (FEATURES.md)

Varsayılan arayüz kartlı "Light" (İsviçre stili: beyaz, ince siyah çizgiler, kırmızı vurgu); "Dark UI" koyu yüzen araçlar arayüzüne, "Classic UI" eski arayüze geçer (FEATURES.md).

Modlar zincirlenir: bir modda yapılan çalışma bir sonrakine girdi olarak geçer (ADJUST → BLACK|WHITE → ASCII → DRAW → MOTION; TYPE ve LINE Tools menüsünden kaynak olarak); geri dönünce ayarlar korunur (FEATURES.md, "Zincirleme çalışma").

Diğer belgeler: [FEATURES.md](FEATURES.md) · [BENCHMARKS.md](BENCHMARKS.md) · [REFERENCES.md](REFERENCES.md) ·
[CHANGELOG.md](CHANGELOG.md) · [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) · [PROGRESS.md](PROGRESS.md) · [ROADMAP.md](ROADMAP.md) · [MISSING.md](MISSING.md) ·
[DEPENDENCIES.md](DEPENDENCIES.md) · [RECOVERY.md](RECOVERY.md)
