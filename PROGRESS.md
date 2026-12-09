# İlerleme

Son güncelleme: 2026-12-05 (v0.3.0)

## Aşama 1: Kaynak kurtarma (tamamlandı)

- [x] Teknik analiz, yayındaki dosyaların `original/` altına indirilmesi
- [x] Geri derleme, Quasar projesi ve doğrulama: JS parçaları yapısal olarak aynı, `index.css` bayt bayt aynı, canvas çıktıları canlı siteyle aynı (RECOVERY.md)
- [x] `start.cmd`, `scripts/serve-dist.mjs`, belgeler

## Aşama 2: PeekMarket ve tam yerel çalışma (tamamlandı)

- [x] Ad: `package.json` (peekmarket / PeekMarket), sayfa başlığı, logo yazısı "PEEKMARKET", telif satırı, indirilen dosya adları (`PeekMarket_…`), SVG açıklamaları, geri bildirim `site_source`
- [x] Logo ve favicon seti (`branding/peekmarket-logo-source.png` → `scripts/make-icons.mjs`), manifest ve tema rengi `#00cecb`
- [x] Yerel mock API (`server/api.mjs`): istemcinin kullandığı tüm uç noktalar ve eylemler, JSON dosya veritabanı
- [x] Yerel giriş (`src/auth/local-auth.js`), Firebase isteğe bağlı (`AUTH_MODE=firebase`)
- [x] Sabit adresler kaldırıldı: API, geri bildirim URL'si/belirteci ve mağaza bağlantısı `src/config.js` + `.env` üzerinden
- [x] Üretim paketinde Firebase ve eski alan adları yok (yerel modda)

## Aşama 3: Referans proje — ASCII Motion → ASCII aracı (tamamlandı, v0.2.0)

- [x] Referans analizi (REFERENCES.md), lisans: MIT çekirdek + tescilli premium (incelenmedi)
- [x] Bağımsız motor `src/utils/ascii/*` ve `#/ascii` sayfası, mod seçiciye entegrasyon
- [x] Ölçümler (BENCHMARKS.md): ton doğruluğu, hız, bellek, örnekleme RMSE, SVG boyutu, çizim süresi
- [x] Ölçümle bulunan ve düzeltilen hatalar: `invert` tanımsızken kutupluluk ters dönmesi; saydam ve ızgaradan küçük görsellerde siyah dolgu; gizli sekmede güncellenmeyen sonuç (rAF); düz tonlarda şekil eşlemenin `"` seçmesi
- [x] Regresyon: siyah-beyaz sayfa canvas hash'i canlı siteyle aynı, sayfa geçişleri, konsol hatası yok
- [x] Üretim derlemesi ve `dist` üzerinde ASCII sayfası testleri
- [x] Belgeler: REFERENCES, FEATURES, BENCHMARKS, CHANGELOG, THIRD_PARTY_NOTICES

ASCII aracı test durumu: tüm 9 stil × 4 titreme çalıştı; TXT/HTML/SVG/PNG dosyaları üretildi (SVG ayrıştırılıp görsel olarak çözüldü, HTML ayrıştırıldı); panoya kopyalama düğmesi bu ortamda yalnızca kod yolu olarak çağrıldı, gerçek yapıştırma denenmedi.

## Aşama 4: Referans proje — ascii-magic-art → MOTION aracı (tamamlandı, v0.3.0)

- [x] Referans analizi (REFERENCES.md), lisans: MIT; iki sahnenin görsel verisi Unsplash lisanslı (kullanılmadı)
- [x] Bağımsız motor `src/utils/motion/*` ve `#/motion` sayfası; mod seçici dört sayfada güncellendi
- [x] Ortak parçalar: `ModeSelector.vue`, `tool-page.css`, `themes.js` (ASCII sayfasındaki kopya CSS kaldırıldı)
- [x] Ölçümler (BENCHMARKS.md): halftone ton doğruluğu ve hızı referansla, kesintisiz döngü (referansın 734 parçası dahil), kaynak maliyetleri, dışa aktarma
- [x] Ölçümle bulunan ve düzeltilen sorunlar: dar kenar çubuğunda mod düğmelerinin sıkışması; düz alanlarda `Path2D` halftone'un 194 ms sürmesi; her karede geçici canvas ayırmanın 120–420 ms takılma yapması; `Path2D` halftone'un genel yavaşlığı (68–85 ms → 14–19 ms, döşeme rasterleştirici); küçük hücrelerde ton tablosunun monoton varsayımı (4 px hata 0,038 → 0,0087); gizli sekmede açılışta ilk karenin çizilmemesi
- [x] Regresyon: siyah-beyaz sayfa hash'i (geliştirme + üretim), sayfa geçişleri, konsol hatası yok
- [x] Üretim derlemesi ve `dist` üzerinde MOTION ve ASCII sayfaları

MOTION test durumu: 60 kaynak × görünüm birleşimi, 8 efekt + 3 üreteç döngü testi, GIF (3 senaryo + sharp ile piksel doğrulaması), video (WebM 1920×1080), HTML (iframe'de oynatıldı), PNG, sınır durumları (FEATURES.md). Test edilmeyen: `prefers-reduced-motion` (tarayıcı ayarı değiştirilmedi), gerçek ekranda oynatma akıcılığı (panel gizliydi; döngü mantığı ayrı doğrulandı), Safari/Firefox'ta video kaydı.

## Aşama 5: Modlar arası zincirleme çalışma + arayüz tutarlılığı (tamamlandı, v0.4.0)

- `src/utils/workspace.js`, `src/components/ChainSource.vue`, `AlterLayout.vue` içinde `<keep-alive>`.
- Dört sayfaya giriş/çıkış kancaları (`activated`, `beforeRouteLeave`); kurtarılmış sayfalarda yalnızca ekleme yapıldı, özellik kaldırılmadı.
- COLOR sürükle-bırak hatası düzeltildi (orijinalde de bozuktu). Test sonuçları: CHANGELOG.md 0.4.0.

## Aşama 6: Ücretsiz mod (tamamlandı, v0.5.0)

- Kayıt/giriş/kredi/filigran kaldırıldı (`FREE_MODE`, varsayılan açık); kurtarılmış sistem kodda duruyor, `FREE_MODE=false` ile geri gelir.

## Aşama 7: Arayüz yenileme — Pipeline denemesi (v0.6.0)

- 6 arayüz yönü tasarım tuvalinde çizildi; kullanıcı 2 numarayı (Boru Hattı) denemek için seçti.
- Pipeline kabuğu varsayılan; klasik arayüz bir düğmeyle geri gelir.
- v0.6.1: ayar kartlarına adım başlığı, bölüm başlıkları ve "Continue to …" düğmesi; yinelenen UPLOAD kabukta gizlendi.
- v0.6.2: Pipeline için telefon / dar tablet düzeni (yana kayan kartlar, üstte yapışık önizleme).

## Aşama 8: Araç sayfaları (v0.7.0)

- DRAW (zincirde 03), TYPE, LINE, ADJUST (Tools menüsü) ayrı sayfalar olarak eklendi; ortak ızgara `src/utils/grid.js`.
- Izgara → MOTION geçişi ton haritasına çevrildi (karakterler korunuyor; ölçümler CHANGELOG 0.7.0).

## Aşama 9: Koyu yüzen araçlar arayüzü (v0.8.0)

- Tasarım tuvalinde dört tur daha (A–F, G1–G6, N1–N2, F1–F2); kullanıcı F2'yi (koyu, yüzen araçlar) seçti.
- Koyu arayüz varsayılan; Light (Pipeline) ve Classic bir düğmeyle geri gelir.

## Aşama 10: Light arayüzü İsviçre stilinde (v0.9.0)

- Kullanıcı Light arayüzünün yerleşimini beğendi. Yalnız yazı tipi/renk (8), yerleşimi koruyan stiller (8) ve 5. stilin
  çeşitleri (6) ekran görüntüsüyle karşılaştırıldı. 5. stil ("İsviçre / editoryal") uygulandı; Light yeniden varsayılan.

## Özellik test durumu (yerel, tarayıcıda)

| Özellik | Durum |
|---|---|
| İki sayfanın yüklenmesi, yönlendirme, konsol hatası yok | ✅ |
| Giriş / çıkış (yerel kullanıcı, otomatik oluşturma, 10 kredi) | ✅ |
| B&W: SVG indirme (kredi düşer), PNG indirme (pngs sayacı artar) | ✅ |
| Kredi kodu (`LOCAL100`) | ✅ |
| "Buy more credits" bağlantısı (`project_page` ayarı) | ✅ |
| Toplu işleme erişim kodu (`LOCALBATCH`) | ✅ |
| Toplu işleme: 3 dosya → SVG, kredi düşümü, ZIP indirme | ✅ |
| INFO modalı (yerel içerik) | ✅ |
| Color: PNG / JPG / SVG indirme (SVG 2 kredi) | ✅ |
| GUIDES ve slogan bağlantıları | ✅ |
| Geri bildirim gönderimi (yerel DB'ye kayıt, ilk geri bildirimde +5 kredi) | ✅ |
| Edit Palettes modalı | ✅ açılıyor |
| Çıkış sonrası filigran ("Login to remove watermark") | ✅ |
| Ücretsiz mod: B&W SVG/PNG, COLOR SVG/PNG/JPG girişsiz indirme, filigran yok | ✅ |
| Zincir: B&W → ASCII → MOTION, geri dönüşte ayarların korunması, ORIGINAL seçici, COLOR sürükle-bırak | ✅ |
| Üretim derlemesi + `npm run preview` (statik + API, giriş) | ✅ |
| `AUTH_MODE=firebase` ile Google girişi | ⚠️ test edilmedi (Firebase projesi ve yetkili alan gerekir) |
| Gerçek PHP arka uca bağlanma (`API_BASE=https://…`) | ⚠️ test edilmedi |
| Giriş yapmamış kullanıcının indirme limiti, ZIP girişli toplu işleme, klasör seçimi | ⚠️ ayrıca test edilmedi |
| Pipeline ayar kartı: başlıklar, Continue ile B&W → ASCII → MOTION, girdi kartları, klasik arayüz değişmedi | ✅ |
| Pipeline arayüzü telefon (375×812) ve tablet (768×1024) genişliğinde, mobil öykünme | ✅ |
| Pipeline arayüzü gerçek telefonda (dokunmatik) | ⚠️ test edilmedi |
| Koyu arayüz: sekiz sayfa, menüler, arayüz geçişleri, 375×812 mobil öykünme, üretim derlemesi | ✅ |
| Koyu arayüz gerçek telefonda (dokunmatik) | ⚠️ test edilmedi |
| İsviçre stili: sekiz sayfa, Tools menüsü, arayüz geçişleri, 375×812 mobil öykünme, üretim derlemesi | ✅ |
| İsviçre stili: toplu işlem / palet / geri bildirim pencereleri | ⚠️ eski Light görünümünde |
| Light başlığında Info (sekiz sayfa), FREE yazılarının ve INFO boşluklarının gizlenmesi, Dark/Classic değişmedi | ✅ |
| Tekrarlanan başlıkların gizlenmesi, DRAW karakter düğmeleri, MOTION GIF/VIDEO hizası | ✅ |
| Light: Edit palettes penceresi ayar kartının yanında (1440×900) | ✅ telefonda ayrıca bakılmadı |
| MOTION Image · as is: COLOR → MOTION renkli canlanma, efektler, ASCII → MOTION değişmedi | ✅ |
| Otomatik QA turu (v0.10.1): 7 resim, 13 zincir, 13×8 MOTION, bütün menü/kaydırıcılar, DRAW araçları, 25 dışa aktarma, telefon, Dark/Classic | ✅ son turda bulgu yok |
| Gerçek dokunmatik cihaz, Safari / Firefox | ⚠️ test edilmedi (yalnız Chrome) |
| DRAW / TYPE / LINE / ADJUST: temel işlevler, zincir geçişleri, 375×812 öykünme, üretim derlemesi | ✅ |
| Izgara → MOTION karakter korunumu (TYPE 7 stil, ASCII, LINE) | ✅ v0.7.1: görünür hücrelerin tamamı |
| DRAW'da dokunmatik çizim (gerçek cihaz), LINE süre ölçümü | ⚠️ test edilmedi |

## Kaldığı yerden devam

- Geliştirme `src/` üzerinde doğrudan yapılır. **`recovery/tools/assemble.mjs` artık çalıştırılmamalı**: `src/` dosyalarının üzerine yazar ve PeekMarket değişikliklerini siler.
- Yeni API eylemi gerekiyorsa `server/api.mjs` içindeki `usersActions` / `route` ve `server/seed.json` güncellenir.
- Yeni referans proje geldiğinde: önce REFERENCES.md'ye analiz, sonra bağımsız uygulama, BENCHMARKS.md'ye ölçüm, CHANGELOG.md'ye kayıt.
- ASCII benchmark'ı: `node --expose-gc bench/ascii-bench.mjs [referans-paketi.mjs]`
- MOTION benchmark'ı: `node --expose-gc bench/motion-bench.mjs`; GIF doğrulaması: `node bench/gif-check.mjs`
- Sonraki adımlar: ROADMAP.md.
