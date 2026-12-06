# Ölçümler

## ASCII motoru ↔ ASCII Motion (2026-12-05)

**Ortam**: AMD Ryzen 5 3600X, Windows 10, Node v26.1.0 (motor ölçümleri), Chrome 156 (tarayıcı ölçümleri).
**Girdiler**: `public/start1.jpg` (fotoğraf, 1500×1072), `public/start.jpg` (çizim, 1024×1024), sentetik gri gradyan.
**Font**: glyph ölçümleri tarayıcıda `buildGlyphAtlas()` ile alındı (`bench/atlas.json`, hücre oranı 0,586); iki motor da aynı ölçümlerle değerlendirildi.
**Referans**: ASCII Motion 2.2.9 `src/utils/asciiConverter.ts`, esbuild ile proje dışında paketlenip aynı Node sürecinde çalıştırıldı.

Yeniden üretmek için:

```powershell
node --expose-gc bench/ascii-bench.mjs
node --expose-gc bench/ascii-bench.mjs C:\yol\asciiConverter.mjs
```

İkinci komut, referans dahil karşılaştırma içindir. Ham sonuçlar: [bench/results.json](bench/results.json).

### 1. Ton eşleme: hız ve bellek (160 sütun, medyan / 15 çalıştırma)

| Girdi | PeekMarket dönüşüm | Referans dönüşüm | Hız farkı | PeekMarket bellek* | Referans bellek* |
|---|---:|---:|---:|---:|---:|
| Fotoğraf, 160×67 | 0,66 ms | 2,81 ms | 4,2× | 315 KB | 1 202 KB |
| Çizim, 160×94 | 0,86 ms | 4,24 ms | 4,9× | 439 KB | 1 490 KB |

\* Sonuç nesnesinin GC sonrası tutulan yığın boyutu. PeekMarket: typed array; referans: `Map<"x,y", nesne>`.

Her iki tarafa da girdi olarak ızgara boyutundaki görsel verildi (referansın girdisi). PeekMarket
tam akışı, kutu filtreli örnekleme dahil (1500×1072 → 160×67): **18,4 ms**; çizim için 11,6 ms.
Referansın tarayıcıdaki küçültmesi (`drawImage`) Node'da ölçülemediği için tam akış karşılaştırması
yapılmadı; tarayıcıda örnekleme maliyeti aşağıda (bölüm 3).

### 2. Ton doğruluğu (aynı 12 karakterlik referans dizisi `@#S%?*+;:,. `)

Metrik: hedef mürekkep ile çıktının ölçülmüş karakter yoğunlukları, ikisi de 3×3 kutu bulanıklığından
geçirildikten sonra ortalama mutlak fark (göz bu ölçekte birleştirir; 0 = kusursuz). Düşük daha iyi.

| Girdi | PeekMarket yok | PeekMarket F–S | PeekMarket Atkinson | PeekMarket Bayer | Referans (sıra) | Referans Bayer 4×4 |
|---|---:|---:|---:|---:|---:|---:|
| Fotoğraf | 0,0128 | **0,0069** | 0,0086 | 0,0114 | 0,0673 | 0,1005 |
| Çizim | 0,0062 | **0,0035** | 0,0043 | 0,0084 | 0,0273 | 0,0440 |
| Gradyan | 0,0311 | **0,0075** | – | – | 0,0795 | – |

Fotoğrafta titremesiz ton hatası 5,3× düşük, Floyd–Steinberg ile 9,8× düşük. Fark, karakterlerin
**ölçülmüş** yoğunluklarına göre eşlemekten (referans sıra numarasına doğrusal eşliyor) ve hata
dağıtımından geliyor.

### 3. Örnekleme kalitesi ve süresi (tarayıcı, `start1.jpg`)

Doğruluk: kesirli alan ağırlıklı tam ortalamaya göre parlaklık RMSE (0–255). Düşük daha iyi.

| Izgara | `drawImage` (varsayılan, referansın yöntemi) | `drawImage` "high" | PeekMarket kutu filtre |
|---|---:|---:|---:|
| 80×34 | 27,02 | 8,31 | **1,24** |
| 160×67 | 18,34 | 5,57 | **1,35** |
| 320×134 | 11,53 | 4,12 | **2,31** |

Bedeli: kutu filtre ~11 ms, `drawImage` ~2–3 ms. Sonuç ızgara anahtarıyla önbellekte tutulduğu için
yalnızca sütun, stil veya görsel değiştiğinde ödenir.

### 4. Şekil eşleme

| | PeekMarket | Referans |
|---|---:|---|
| 160×94, çizim | 27,6 ms (1024² kaynaktan örnekleme dahil) | 54,5 ms (girdi önceden 1280×1128'e küçültülmüş) |

Doğruluk kontrolü (`shapeSanity`):

- Düz tonlar 0→1 (adım 0,05): ``  .:_-""=?c)3ZZ5ERB@@``. Yoğunlukta 0 ters dönüş var, yani ton tekdüze artıyor.
- Basit çizgiler doğru karakterle eşleşiyor: dikey `|`, yatay `-`, eğik `/` ve `\`, alt `_`.

Bu kontrol bir hatayı da ortaya çıkardı: ilk sürüm saf en küçük kareler kullanıyordu ve düz orta
gride `"` seçiyordu. Bu yüzden kontrasta göre uyarlanan ton terimi eklendi.

### 5. Çizim süresi (tarayıcı, 400×234 = 93 600 hücre, "ms" çizim kısmı)

| Stil / renk | İlk sürüm | Son sürüm |
|---|---:|---:|
| ASCII tone, tam renk | 335 ms | 22 ms |
| Braille, tam renk | 267 ms | 26 ms |
| Quadrants, tam renk | 158 ms | 28 ms |
| Braille, tek renk | 51 ms | 11 ms |

Değişiklikler: renkli mod tek geçişte `source-in` boyama ile çiziliyor. Karakter ilerlemeleri ölçülüp
eşitse satır tek `fillText` ile çiziliyor.

### 6. SVG boyutu (fotoğraf, 160×67, 70 karakterlik dizi)

| | PeekMarket (satır başına `<text>`) | Karakter başına `<text>` (referansın biçimi) |
|---|---:|---:|
| Tek renk | **17 KB** | 1 176 KB |
| Tam renk | **314 KB** | 1 176 KB |

### 7. Paket boyutu

ASCII sayfası ayrı ve tembel yüklenen bir parçadır: JS 23,1 KB (gzip 9,4 KB), CSS 3,0 KB (gzip 1,0 KB).
Yeni çalışma zamanı bağımlılığı yok. Referans uygulama, karşılaştırma için React + Radix + ffmpeg.wasm vb. kullanıyor.

### Ölçülmeyenler ve kısıtlar

- Şekil modunun görsel kalitesi öznel bir ölçüttür. Yalnızca yukarıdaki doğruluk kontrolleri ve ekran incelemesi yapıldı.
- Referansın çizgi sanatı modu ve renk paleti eşlemesi karşılaştırılmadı (PeekMarket'te karşılığı yok).
- Node'daki ölçümler tek makinede alındı. Mutlak süreler donanıma göre değişir; oranlar daha anlamlıdır.
- `bench/atlas.json` bu makinedeki fontla ölçüldü (Consolas çözümlendi). Başka sistemlerde yoğunluklar değişir.

## MOTION motoru ↔ ascii-magic-art (2026-12-05)

**Ortam**: aynı makine (Ryzen 5 3600X, Windows 10), Node v26.1.0, Chrome 156 (Claude masaüstü tarayıcı paneli, DPR 1).
**Referans**: ascii-magic-art 1.1.0 `runtime/canvas.js` (+ `glyphs.js`), esbuild ile proje dışında paketlenip tarayıcıda yüklendi;
parça döngü testi proje dışı bir Node betiğiyle. Tarayıcı süreleri **GPU boşaltması dahil** ölçüldü (her kareden sonra 1 piksel
`getImageData`); boşaltmasız ölçümler canvas komutları ertelendiği için gerçek maliyeti göstermez (aşağıda not).

Yeniden üretmek için (DOM'suz kısımlar):

```powershell
node --expose-gc bench/motion-bench.mjs
node bench/gif-check.mjs
```

Ham sonuçlar: [bench/motion-results.json](bench/motion-results.json).

### 1. Halftone ton doğruluğu (tarayıcı)

64 hücrelik sürekli rampa (mürekkep 0→1) ve referans biçiminin tam saklayabildiği 8 basamaklı rampa. Her hücrenin çıktıdaki
ortalama kapsaması hedef mürekkeple karşılaştırıldı. Referansa girdi, kendi fotoğraf biçimiyle verildi (`▁…█` seviye
karakterleri, beyaz palet). Değerler: ortalama mutlak hata / en büyük hata (düşük iyi).

| Girdi | Hücre | Zemin | PeekMarket | ascii-magic-art |
|---|---|---|---|---|
| Rampa 64 | 8 px | koyu | **0,0041 / 0,013** | 0,1730 / 0,494 |
| Rampa 64 | 8 px | açık | **0,0041 / 0,013** | 0,2567 / 0,553 |
| Rampa 64 | 4 px | koyu | **0,0087 / 0,028** | 0,2216 / 0,517 |
| Rampa 64 | 4 px | açık | **0,0087 / 0,028** | 0,2542 / 0,515 |
| 8 basamak | 8 px | koyu | **0,0028 / 0,007** | 0,1637 / 0,462 |
| 8 basamak | 8 px | açık | **0,0028 / 0,007** | 0,2857 / 0,553 |
| 8 basamak | 4 px | koyu | **0,0086 / 0,017** | 0,2122 / 0,503 |
| 8 basamak | 4 px | açık | **0,0086 / 0,017** | 0,2857 / 0,515 |

Not: referans **bilinçli olarak** yüzdelik germe, kontrast eğrisi ve sınırlı nokta boyutu (hücrenin ~%60'ı, 4 boyut) uygular;
bu tablo "girdinin tonunu ne kadar aslına uygun yeniden üretiyor" sorusunu ölçer, estetik tercihi değil.
PeekMarket'te küçük hücrelerde hata büyür: 3 px'te 0,0147 / 0,048, 2 px'te 0,0307 / 0,085 (döşeme başına az piksel).
Ölçülen kapsamayla kalibrasyon öncesi (ideal disk alanıyla) 8 px'te 0,0122, 4 px'te 0,0382 idi.

### 2. Halftone çizim süresi (tarayıcı, 200 × 113 hücre, 6 px, 1200 × 678, medyan / 30 kare)

| Zemin | PeekMarket | ascii-magic-art |
|---|---|---|
| koyu (beyaz nokta) | **1,8 ms** | 24,7 ms |
| açık (siyah nokta) | **1,8 ms** | 33,0 ms |

Aynı rasterleştiricinin ilk sürümü (`Path2D` ile hücre başına yay, tam renk) MOTION sayfasında 200 sütun / 1280 px'te
68–85 ms/kare sürüyordu. Döşeme rasterleştiriciyle aynı ölçüm 14–19 ms/kare (görsel, tam renk 1280 × 1280: 31 ms).
Ayrıca her karede yeni geçici canvas oluşturmak 120–420 ms'lik takılmalara yol açıyordu; geçici canvas'lar yeniden kullanılınca kayboldu.

### 3. Kesintisiz döngü

| | Sonuç |
|---|---|
| PeekMarket: 8 efekt + 3 üreteç, 3 ızgara × 2 sütun sayısı | kare(0) ile kare(1) arasındaki en büyük fark **5·10⁻¹⁶** (kayan nokta); döngü ortasında fark 0,33–1,00 (gerçekten hareket ediyor) |
| ascii-magic-art: 734 parça, 12 s × 15 fps sırayla çizildi | **76** parça (%10) 12 s içinde ilk karesine tam dönüyor; 658 parça dönmüyor (sabit uzunlukta GIF/videoda atlama), 0 hata |

### 4. Kaynak hesabı (Node, `start.jpg`, ms/kare, medyan)

| Kaynak | ton 1×1, 100 / 200 sütun | şekil 3×4, 100 / 200 | braille 2×4, 100 / 200 |
|---|---|---|---|
| drift | 0,18 / 1,26 | 2,1 / 8,0 | 1,3 / 6,0 |
| wave | 0,56 / 2,11 | 3,4 / 13,3 | 2,3 / 9,1 |
| ripple | 0,87 / 3,38 | 5,3 / 21,2 | 3,6 / 14,8 |
| glint | 0,15 / 0,84 | 1,0 / 4,1 | 0,7 / 2,9 |
| breathe | 0,20 / 0,65 | 0,9 / 3,3 | 0,6 / 2,4 |
| scanline | 0,55 / 2,00 | 3,4 / 13,3 | 2,4 / 9,1 |
| decode | 0,09 / 0,39 | 0,4 / 1,5 | 0,3 / 1,1 |
| plazma | 0,27 / 1,07 | 2,3 / 9,3 | 1,6 / 6,5 |
| tünel | 0,18 / 0,69 | 1,4 / 5,4 | 1,0 / 3,8 |
| simit | 0,48 / 1,98 | 5,1 / 20,2 | 3,3 / 13,4 |

Referansın parça maliyetleriyle karşılaştırılmadı: içerikler farklı (referans doğrulayıcısı parça başına < 12 ms sınırı koyar).

### 5. Tam kare (tarayıcı, kaynak + dönüştürme + çizim, 100 sütun, sahne önizlemesi)

5 kaynak × 12 görünüm = 60 birleşimin hepsi 0,2–6,8 ms (medyan / 6 kare; en yavaşı şekil stili). 1280 px dışa aktarma boyutunda
200 sütun: ASCII ton 4–6 ms, ASCII şekil 19–23 ms, braille 7–15 ms, piksel 2–4 ms (boşaltmasız; halftone için bkz. bölüm 2).

### 6. Dışa aktarma

| Çıktı | Ayar | Süre | Boyut | Doğrulama |
|---|---|---|---|---|
| GIF | plazma, nokta, tam renk, 960 × 541, 60 kare | 3,2 s | 13 710 KB | Chrome `ImageDecoder`: 60 kare, sonsuz döngü |
| GIF | görsel + glint, ASCII şekil, ink, 960 × 967 | 1,3 s | 2 425 KB | 42 kare (18 aynı kare birleşti) |
| GIF | yazı + decode, çeyrek blok, paper, 960 × 219 | 0,36 s | 395 KB | 39 kare |
| GIF kodlayıcı | sentetik desen 960 × 540, 60 kare (Node) | 10 ms/kare | 2 792 KB | gecikme toplamı 400 cs = 4 s tam |
| GIF doğruluğu | gürültü (256 renk, tablo sıfırlamaları), hareketli çubuk, 1×1 | — | — | sharp/libvips ile çözüldü: **0** hatalı piksel |
| Video | simit, 1920 × 1080, 3 s döngü | 3,1 s | 721 KB WebM | `<video>`: 1920 × 1080, 2,97 s |
| HTML | görsel + wave, 100 × 59, 60 kare | — | 376 KB | iframe'de açıldı, kareler değişiyor |
| PNG | 1080 × 1080 | — | 400 KB | çözüldü |

Tam renkli halftone GIF'inde palet küçültme denendi (12 kare): 256 renk 221 KB/kare (RMSE 4,9), 128: 192 KB, 64: 166 KB (5,2),
32: 136 KB (7,3). Kazanç sınırlı olduğu için 256 renk korundu; bu içerik için video önerilir.

### 7. Paket boyutu (üretim derlemesi)

| Parça | JS | gzip |
|---|---|---|
| MotionPage | 35,1 KB | 14,0 KB |
| Ortak parça (ASCII motoru, mod seçici, temalar; iki sayfa paylaşır) | 12,7 KB | 5,8 KB |
| AsciiPage (önceden 23,1 KB tek başına) | 11,2 KB | 4,4 KB |

Ortak yerleşim CSS'i ayrı parçada 1,3 KB. Yeni çalışma zamanı bağımlılığı yok. Paket içinde referans projeye ait metin yok.

### Ölçülmeyenler ve kısıtlar

- Tarayıcı ölçümleri, görünürlüğü değişen bir panelde alındı; tek tek değerler arasında belirgin sapma var (medyanlar raporlandı).
- Oynatma döngüsünün gerçek ekranda akıcılığı bu ortamda izlenemedi (panel gizliyken rAF çalışmaz); döngü mantığı rAF
  zamanlayıcıyla değiştirilerek doğrulandı (1 s'de faz +0,25, 15 fps hedefinde 16 çizim, duraklatma ve döngü süresi değişimi doğru).
- Bellek tüketimi ayrıca ölçülmedi: kare başına yeni dizi ayrılmaz (kaynak çıktısı, ImageData ve geçici canvas'lar yeniden kullanılır).
- Referansın "look" (karakterle yeniden çizim) kalitesi ayrıca ölçülmedi; halftone karşılaştırması ton ölçümünü kapsıyor.
