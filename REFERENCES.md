# İncelenen referans projeler

Referans projeler **yalnızca analiz** için incelenir; kodları kopyalanmaz, fork edilmez ve projeye
eklenmez. Doğrudan kullanılan bağımlılıklar burada değil, [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
dosyasında listelenir.

## 1. ASCII Motion (2026-12-05)

| | |
|---|---|
| Kaynak | https://github.com/cameronfoxly/Ascii-Motion (yerel kopya: `../Ascii-Motion-main`, sürüm 2.2.9) |
| Lisans | Çift lisans: `packages/core` ve uygulama **MIT** (© 2025 ASCII Motion); `packages/premium` **tescilli** (yerel kopyada boş, incelenmedi) |
| Teknoloji | React 19, TypeScript, Vite 8, Tailwind 3, shadcn/Radix, Zustand, ffmpeg.wasm, opentype.js, figlet, Supabase/Stripe (premium) |
| Kapsam | Tam bir ASCII/ANSI animasyon editörü: çizim araçları, katmanlı zaman çizelgesi, efektler, üreteçler, video içe/dışa aktarma, topluluk galerisi, MCP sunucusu |

### Teknik analiz (PeekMarket açısından ilgili kısım: görselden ASCII'ye dönüşüm)

- **Örnekleme** (`utils/mediaProcessor.ts`): görsel `drawImage` ile doğrudan ızgara boyutuna
  küçültülüyor; büyük oranlı küçültmede tarayıcının bilinear örneklemesi örtüşme (aliasing) üretiyor.
- **Ton eşleme** (`utils/asciiConverter.ts`): parlaklık, karakter dizisindeki **sıra numarasına
  doğrusal** eşleniyor. Karakterlerin gerçek mürekkep yoğunlukları ölçülmüyor; sıralama ve
  aralıklar kullanıcının dizisine bağlı. Titreme (dithering) yalnızca sıralı/gürültü tabanlı
  (Bayer 2×2/4×4, noise), hata dağıtımı yok.
- **Şekil modu** (`utils/shapeBasedConverter.ts`, `constants/shapeVectors.ts`): Alex Harri'nin
  yazısındaki 6 boyutlu "shape vector" yöntemi; karakter vektörleri **tek bir font için elle
  önceden hesaplanmış** tablolar. Arama için k-d ağacı. Renk hücrenin **merkez pikselinden** alınıyor.
- **Çizgi modu** (`utils/lineArtConverter.ts`): Sobel kenar + karakter konvolüsyonu (B. MacIntosh'tan esinli).
- **Veri yapısı**: sonuç `Map<"x,y", {char,color,bgColor}>`; her hücre için string anahtar ve nesne.
- **Renk eşleme**: her piksel için palet girişlerinin hex değerleri döngü içinde regex ile çözülüyor.
- **SVG dışa aktarma** (`utils/svgExportUtils.ts`): her karakter için ayrı `<text>` öğesi.
- **Performans**: dönüşüm ana iş parçacığında; Web Worker yok.
- **Güçlü yönler**: çok kapsamlı editör ve animasyon özellikleri, çok sayıda dışa aktarma biçimi,
  iyi belgelenmiş kod, test altyapısı.
- **Zayıf yönler / kısıtlar**: büyük bağımlılık yüzeyi (React + Radix + ffmpeg.wasm), yukarıdaki
  örnekleme ve ton doğruluğu sorunları, font'a bağlı sabit şekil tabloları, bellek yoğun hücre haritası.

### Ne alındı, ne alınmadı

| Fikir | Karar | PeekMarket'teki karşılığı |
|---|---|---|
| Görselden ASCII'ye dönüşüm | ✔ işlev olarak | Bağımsız yeni motor: `src/utils/ascii/*` |
| Şekil tabanlı karakter eşleme (Harri yöntemi) | ✔ fikir olarak, farklı uygulama | Font **çalışma anında ölçülür**, 3×4 alt hücre ızgarası, kontrasta göre uyarlanan ton/şekil ağırlığı, önbellek (k-d ağacı yerine) |
| Yoğunluk/Bayer titreme | ✔ geliştirilerek | Ölçülmüş yoğunluklarla **hata dağıtımı** (Floyd–Steinberg, Atkinson, yılan tarama) + Bayer |
| Braille / blok karakterler | ✔ | Alt hücre mozaikleri: braille 2×4, çeyrek blok 2×2, yarım blok 1×2 |
| SVG/HTML/TXT/PNG dışa aktarma | ✔ geliştirilerek | Satır başına tek `<text>` + renk çalışmaları (`tspan`), `textLength` ile hizalama |
| Editör, zaman çizelgesi, animasyon, efektler, video, galeri, MCP, Supabase/Stripe | ✘ | Kapsam dışı (PeekMarket bir görsel dönüştürme aracı) |
| React/Tailwind/Zustand/Radix | ✘ | Mevcut Quasar/Vue mimarisi korundu |
| opentype.js, figlet, ffmpeg.wasm | ✘ | Gerek yok; yeni çalışma zamanı bağımlılığı eklenmedi |

Kod kopyalanmadı. Karşılaştırmalı ölçüm için referansın `asciiConverter.ts` dosyası yalnızca
geçici olarak (proje dışında, oturum çalışma klasöründe) esbuild ile paketlenip Node'da çalıştırıldı;
bu paket depoya eklenmedi (bkz. BENCHMARKS.md).

### v0.7.0 güncellemesi (araç sayfaları)

| Fikir | Karar | PeekMarket'teki karşılığı |
|---|---|---|
| Çizim araçları (kalem, silgi, çizgi, kutu, yazı, doldurma, damlalık), geri al | ✔ fikir olarak, bağımsız uygulama | **DRAW** sayfası (`#/draw`); Vue Options API, hücre dizisi (string anahtarlı Map değil) |
| Kutu çizim karakter setleri | ✔ | `LINE_SETS` (`src/utils/grid.js`): ASCII, tek, yuvarlak, çift, kalın (Unicode standart karakterleri) |
| FIGlet yazı tipleri | ✘ | **TYPE** tarayıcının fontuyla çizer; figlet bağımlılığı ve font dosyaları eklenmedi |
| Çizgi modu (Sobel + karakter konvolüsyonu) | ✔ işlev olarak, farklı yöntem | **LINE**: hücre başına yapı tensörü ile yön, inceltme, nicel eşik; karakter konvolüsyonu kullanılmadı |
| Katmanlar, zaman çizelgesi, seçim araçları | ✘ | Kapsam dışı |

Bu sürümde de referanstan kod kopyalanmadı.

### Referansın dayandığı açık kaynak fikirler (atıf)

- Alex Harri, "ASCII rendering" — https://alexharri.com/blog/ascii-rendering (şekil vektörü fikri)
- Brian MacIntosh, asciiart — https://github.com/BrianMacIntosh/asciiart (çizgi sanatı; PeekMarket'e alınmadı)

## 2. ascii-magic-art (2026-12-05)

| | |
|---|---|
| Kaynak | https://github.com/kailashsr38/ascii-magic-art (yerel kopya: `../ascii-magic-art-main`, sürüm 1.1.0, npm paketi) |
| Lisans | **MIT** (© 2026 ASCII Magic). İstisna: `pieces/ocean-sunset.js` ve `pieces/starry-ridge.js` içindeki görsel veri **Unsplash Lisansı** altında (NOTICE) |
| Teknoloji | Saf JavaScript (ES modülleri), bağımlılık yok; Node CLI + tarayıcı çalışma zamanı + `<ascii-art>` web bileşeni |
| Kapsam | 734 hazır animasyonlu ASCII parçası (24 kategori), "look" ile yeniden çizim, halftone çizim, terminal oynatıcı |

### Teknik analiz

- **Mimari:** her parça `create()` → `draw(t)` döndüren tek bir modül; `lib/kit.js` (Grid, ton dizileri, değer gürültüsü, 3B
  döndürme, 3×5 yazı tipi), `lib/scene.js` (192×108 resim sahneleri, median-cut palet), `lib/image.js` (fotoğraf parçaları:
  parlaklık 8 seviyeli `▁…█` karakterleriyle saklanır). Çerçeve = karakter metni + aynı boyutta renk anahtarı katmanı.
- **Look'lar (`runtime/glyphs.js`):** bitmiş karakter çerçevesinin her hücresi için "karanlık" tahmin edilir: Menlo için
  **gömülü bir mürekkep kapsama tablosu** × renk parlaklığı; çerçevenin kendi aralığına gerilip gamma 0,35 uygulanır, yeni
  karakter seti doğrusal indeksle seçilir. Yazı/çizgi karakterleri bir sezgisel kuralla (noktalama oranı) ayrılır.
- **Halftone (`runtime/canvas.js`):** nokta ızgarası hücrelerden bağımsız (varsayılan hücre başına 1,31 nokta), 4 sabit nokta
  boyutu arasında Bayer 4×4 ile seçim, %4–%98,5 yüzdelik germe + kontrast eğrisi; küçük noktalar önceden hesaplanan
  maskelerle ImageData'ya basılır, büyükler `Path2D` yaylarıyla. "Dither" look'u Bayer 8×8.
- **Oynatıcı (`runtime/player.js`):** `<pre>` üstünde canvas, glif atlası (her glif × renk bir kez çizilip `drawImage`),
  IntersectionObserver ile ekranda değilken durma, `prefers-reduced-motion` desteği, rastgele faz kaydırma.
- **Dışa aktarma:** paket yalnızca PNG/duvar kâğıdı ön ayarlarını (`PRESETS`) ve canvas çizimini içerir; README'de anılan
  GIF/video dışa aktarma kodu pakette **yok** (siteye ait).
- **Güçlü yönler:** sıfır bağımlılık, deterministik parçalar, parça başına doğrulayıcı (kare süresi < 12 ms), iyi erişilebilirlik
  (reduced motion, görünmezken durma), çok sayıda içerik.
- **Zayıf yönler / kısıtlar:**
  - Look'lar ton bilgisini **zaten nicelenmiş karakterlerden** geri tahmin eder (çift niceleme; kapsama tablosu tek bir font için).
  - Halftone ton aslına sadık değildir: tasarım gereği germe + eğri + 4 boyut (ölçüm: ortalama hata 0,16–0,29, BENCHMARKS.md).
  - Parçaların çoğu **periyodik değildir**: 734 parçanın 76'sı (≈ %10) 12 saniye içinde ilk karesine tam olarak dönüyor;
    sabit uzunlukta GIF/video döngüsünde geri kalanlarda atlama olur.
  - Fotoğraf parçaları önceden işlenmiş veri (Python betiği pakette yok); kullanıcının kendi görselini canlandırmak pakette yok.
  - Dosya boyutu: 734 parça ≈ 4,1 MB kaynak.

### Ne alındı, ne alınmadı

| Fikir | Karar | PeekMarket'teki karşılığı |
|---|---|---|
| Döngüsel ASCII animasyonu, "look" ile yeniden çizim | ✔ işlev olarak, farklı mimari | **MOTION** modu (`#/motion`): kaynaklar sürekli ton üretir, karakterlere **bir kez** nicelenir (ASCII motorunun tüm stilleri) |
| Halftone nokta ve kare görünümü | ✔ geliştirilerek | Nokta **alanı = mürekkep**; ölçülmüş kapsama ile kalibre edilen döşeme rasterleştirici (`src/utils/motion/halftone.js`) |
| Bayer dither görünümü | ✔ | "Pixels" görünümü: mevcut ikili dönüştürücü, 1×1 alt hücre (Bayer / FS / Atkinson) |
| Görünmezken durma, reduced motion | ✔ | requestAnimationFrame (gizli sekmede durur), açılışta `prefers-reduced-motion` ise duraklatılmış başlar |
| Duvar kâğıdı / sosyal boyut ön ayarları | ✔ fikir olarak | EXPORT SIZE: 640/960/1280 genişlik, 1080², 1920×1080, 1080×1920 |
| GIF / video dışa aktarma | ✔ (referans pakette kod yok) | Bağımsız GIF89a kodlayıcı (`gif.js`), MediaRecorder ile WebM/MP4 |
| Web bileşeni / tek dosya oynatıcı | ✔ farklı biçimde | Kendi kendine yeten HTML dışa aktarma (tekrarlanan kareler bir kez saklanır) |
| 734 hazır parça, kategoriler, CLI, terminal oynatıcı, istem (prompt) üretici | ✘ | İçerik kütüphanesi kapsam dışı; yerine kullanıcının görseli/metni + 3 prosedürel kaynak (plazma, tünel, simit) |
| Gömülü Menlo kapsama tablosu | ✘ | Glif yoğunlukları zaten çalışma anında ölçülüyor (`glyphAtlas.js`) |
| Unsplash lisanslı iki sahne | ✘ | Kullanılmadı |

Kod kopyalanmadı. Karşılaştırmalı ölçüm için referansın `runtime/canvas.js` dosyası geçici olarak (proje dışında, oturum
çalışma klasöründe) esbuild ile paketlendi ve yalnızca tarayıcıda ölçüm için yüklendi; parçaların döngü testi Node'da proje
dışındaki bir betikle yapıldı. Bunların hiçbiri depoya eklenmedi.
