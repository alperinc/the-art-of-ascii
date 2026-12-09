# Özellikler

## ASCII aracı (`#/ascii`, v0.2.0)

Görseli metin sanatına çevirir. Mod seçicideki **A# ASCII** düğmesiyle açılır (siyah-beyaz ve renkli
sayfalarda da var). Bağımsız olarak yazıldı; referans analizi: [REFERENCES.md](REFERENCES.md),
ölçümler: [BENCHMARKS.md](BENCHMARKS.md).

### Modüller

| Dosya | Görev | DOM? |
|---|---|---|
| `src/utils/ascii/charsets.js` | Stil tanımları (ton, şekil, ikili mozaik), braille/blok tabloları | hayır |
| `src/utils/ascii/glyphAtlas.js` | Kullanılan fontun karakterlerini çizip ölçer: yoğunluk + 3×4 şekil imzası (önbellekli) | evet (canvas) |
| `src/utils/ascii/sampler.js` | Alan ortalamalı (kutu filtre) örnekleme: alt hücre parlaklığı + hücre ortalama rengi | hayır |
| `src/utils/ascii/converter.js` | Ton / şekil / ikili eşleme, ton eğrisi, titreme | hayır |
| `src/utils/ascii/render.js` | Canvas çizimi, TXT / HTML / SVG üretimi | canvas (yalnız çizim) |
| `src/utils/download.js` | Dosya adı (`PeekMarket_ascii_YYYY_MM_DD_HH_MM.ext`) ve indirme | evet |
| `src/pages/AsciiPage.vue` | Arayüz (mevcut CustomButton / CustomSlider / CustomDropdown / TabbedModal bileşenleri) | evet |

`sampler.js` ve `converter.js` saf fonksiyonlardır; Node'da (benchmark) ve ileride bir Web
Worker'da değişmeden çalışır.

### Çalışma mantığı

1. **Yükleme**: görsel bir kez en uzun kenarı 1600 px olacak şekilde küçültülüp `ImageData` olarak tutulur.
2. **Izgara**: satır sayısı, sütun sayısı + görsel oranı + fontun ölçülen hücre oranından (genişlik/yükseklik) hesaplanır.
3. **Örnekleme**: her kaynak piksel tam olarak bir kutuya katkı verir (kutu filtre). Saydam pikseller
   beyaz kâğıt üzerine bindirilir. Izgara görselden inceyse boş kutular en yakın pikselden doldurulur.
   Sonuç ızgara anahtarıyla önbelleğe alınır: parlaklık/kontrast/gamma/titreme/renk değişiklikleri yeniden örneklemez.
4. **Ton eğrisi**: gamma → kontrast (orta griye göre) → parlaklık; 1024 girişli tablo.
5. **Kutupluluk**: zemin koyuysa parlak bölgeler mürekkep alır, açıksa koyu bölgeler. Zemin
   renginden otomatik belirlenir; **INVERT** tersine çevirir.
6. **Eşleme**:
   - **Ton**: karakterlerin ölçülmüş yoğunlukları [0,1]'e normalize edilir; 1024 girişli
     "en yakın yoğunluk" tablosu. Karakter dizisinin sırası önemsizdir.
   - **Şekil**: hücrenin 3×4 mürekkep deseni, kenar vurgusu (`EDGES`) sonrası, her karakterin
     imzasıyla karşılaştırılır. Uzaklık = şekil ağırlığı × Σ(fark²) + 12 × (ortalama farkı)².
     Şekil ağırlığı hücre varyansıyla artar: düz bölgelerde ton, kenarlarda şekil belirleyici.
     Nicemlenmiş desen → karakter önbelleği (16 seviye × 12 boyut).
   - **İkili mozaik**: her alt hücre açık/kapalı; çeyrek blok (2×2), yarım blok (1×2), braille (2×4, Unicode nokta sırası).
7. **Titreme**: Floyd–Steinberg ve Atkinson **gerçek nicemleme hatasını** (hedef − seçilen karakterin
   yoğunluğu) yılan (serpentine) taramayla dağıtır; Bayer 4×4 sıralı. İkili modlarda alt hücre
   çözünürlüğünde, şekil modunda hücre ortalaması üzerinden çalışır.
8. **Çizim**: tüm karakterlerin ilerlemesi hücre genişliğine eşitse satır tek `fillText` ile, değilse
   karakter karakter çizilir (ölçüm önbellekli). Renkli modda karakterler bir katmana tek renk çizilir,
   sonra hücre renkleri görüntüsü `source-in` ile tek geçişte uygulanır. Önizleme, alana sığan en büyük
   font boyutunda ve cihaz piksel oranında çizilir.

### Arayüz

COLUMNS (20–400), STYLE (ASCII · tone, ASCII · shape, Simple, Shade blocks, Quadrants, Half blocks,
Braille, Custom · tone, Custom · shape), CHARACTERS (özel stillerde), DITHERING (None, Floyd-Steinberg,
Atkinson, Bayer 4×4), BRIGHTNESS, CONTRAST, GAMMA, EDGES (şekil stillerinde), COLORS (Ink on paper,
Paper on ink, Terminal green, Amber, Full colour dark/light), INVERT. Altta ızgara boyutu ve süre
(dönüştürme + çizim, ms). Sürükle-bırak ve UPLOAD. INFO penceresi kısa kullanım açıklaması içerir.

### Dışa aktarma

| Biçim | İçerik |
|---|---|
| TXT | Satır sonu boşlukları kırpılmış düz metin |
| COPY | Aynı metin panoya |
| HTML | Tek dosya, `<pre>`; renkli modda renk çalışması başına bir `<span>` (boşluklar çalışmayı bölmez) |
| SVG | Satır başına bir `<text>` (renkli modda `<tspan>` çalışmaları), `textLength` + `lengthAdjust="spacing"` ile sütun hizası font değişse de korunur, arka plan `<rect>` |
| PNG | 16 px font ile canvas çizimi |

### Hata yönetimi ve sınır durumları (test edildi)

- Görsel olmayan dosya → "This file could not be read as an image." bildirimi
- Sürüklenen dosya görsel değilse → bildirim
- Boş özel karakter dizisi → varsayılan dizi; tek karakter; emoji/astral karakterler
- Izgaradan küçük ve saydam görsel (8×6 px, yarı saydam) → saydam alan boş, örnekleme doğru
- 6000×4000 px görsel → 1600 px'e indirgenip işlenir
- 400 sütun, tüm stiller, renkli/tek renk
- Gizli sekmede yükleme sonrası sonuç güncel kalır (zamanlayıcı tabanlı planlama)

### Bilinen kısıtlar

- Blok karakterlerde kesirli hücre genişliklerinde metin yumuşatması nedeniyle ince ara çizgiler görülebilir.
- SVG/HTML, görüntüleyen sistemin monospace fontuna bağlıdır (SVG'de hizalama `textLength` ile korunur, karakter biçimleri değişebilir).
- 400 sütun + şekil modu dönüştürmesi ~100–155 ms (ilk çalıştırma, önbellek boş); kaydırıcı sürüklerken akıcılık düşebilir.
- ASCII dışa aktarmaları kredi sistemine bağlı değildir (ücretsiz).

## Araç sayfaları (v0.7.0)

Her işlev ayrı bir sayfadadır; ana sayfalara denetim eklenmedi. Zincirdeki yerleri `src/utils/workspace.js`
(`MODE_PATHS`, `MODE_STEP`) içinde tanımlıdır: ADJUST 00, B&W / COLOR / TYPE / LINE 01, ASCII 02, DRAW 03, MOTION 04.
TYPE, LINE ve ADJUST "kaynak" modlardır: zinciri yeniden başlatırlar. Pipeline'da Tools ▾ menüsünden, klasik arayüzde mod
seçicinin altındaki ikinci satırdan açılırlar.

### Ortak ızgara (`src/utils/grid.js`)
- `{cols, rows, chars[], rgb|null}`: hücre başına bir karakter ve isteğe bağlı renk. Çizim ve dışa aktarma ASCII motorunun
  `render.js` / dışa aktarıcılarını kullanır.
- ASCII sonucu tarifine `grid` eklenir; DRAW bunu hücre hücre alır.
- MOTION'a geçiş (`gridRecipe`, v0.7.1): iki harita hazırlanır: şekil (karakterin 3×4 alt hücre mürekkebi, `custom-shape`, kenar 1,0)
  ve ton (normalize yoğunlukta düz gri, `custom-tone`). İkisi MOTION'ın dönüştürücüsüyle önceden denenir, daha çok karakteri
  koruyan gönderilir. Bölmeleme MOTION'ın örnekleyicisiyle aynı; satır sayısı `rowsFor` hesabına göre ayarlanır.
  Şekil haritasında ölçek taşarsa listeye kullanılmayan `█` eklenir; her karakterin deseni, eşleştiricide kendisine dönen ve
  önbellek anahtarı benzersiz olan aday arasından seçilir (`tunePatterns`).

### DRAW (`#/draw`)
- Araçlar: kalem, silgi, çizgi, kutu, yazı, doldurma (4 komşulu), damlalık. Çizgi aracı çizgi setinde yöne uygun karakteri
  seçer; "brush" seçiliyse fırça karakterini kullanır. Kutu: ASCII, tek, yuvarlak, çift, kalın.
- Yazı gizli bir `textarea` ile alınır (telefon klavyesi, IME ve yapıştırma çalışır); Enter, Backspace, oklar, Esc.
- Geri al / yinele 60 adım. Girdi yoksa boş tuval; görsel girerse `imageToGrid` ile metne çevrilir.

### TYPE (`#/type`, `src/utils/lettering.js`)
- Yazı 16 px/satır çözünürlükte çizilir; dolu stillerde hücre kapsaması > 0,4 ise dolgu karakteri. Kontur ve gölge (`░`) bundan
  türetilir; blok, çeyrek blok, braille ve şekil stilleri ASCII motoruyla çizilir. Kırpma, boşluk ve çerçeve en sonda.

### LINE (`#/line`, `src/utils/lineart.js`)
- Hücre başına 4×7 çalışma pikseli, iki kutu bulanıklığı, Sobel. Hücre başına yapı tensörü: en büyük özdeğer güç, yön
  θ = ½·atan2. Kenar boyunca inceltme, en güçlü "LINES %" hücre seçilir; kenar hücrenin alt üçte birindeyse `_`.

### ADJUST (`#/adjust`, `src/utils/adjust.js`)
- Geometri `drawImage` ile; ton 256 girişli tablo, renk tek 3×3 matris + sıcaklık ofseti, tek geçiş. Otomatik seviye %0,5 kırpar.
- Sayfadan çıkarken sonuç `setAdjusted` ile kaynak görselin yerine geçer; ham yükleme `rawOriginal()` ile saklanır, yeni yükleme
  ayarları sıfırlar.

### Bilinen kısıtlar
- MOTION'da görünüşü aynı karakterler (boşluk ve boş braille `⠀`) ayrılamaz. Hücre renkleri MOTION'a geçmez.
- DRAW katman, seçim/taşıma ve animasyon karesi içermez.

## Light arayüzü, İsviçre stili (v0.9.0, varsayılan)

- Pipeline arayüzünün yerleşimi aynen kalır. Görünüm: beyaz zemin, kare köşeler, 1 px siyah çizgiler, Inter yazı tipi,
  tek vurgu rengi kırmızı (`#ff2a1a`).
- `src/css/swiss-shell.css`: kurallar `.pm-swiss` altında; `AlterLayout.vue` bu sınıfı arayüz `pipeline` iken `.pm-shell`
  ile birlikte verir. Renkler ve yazı tipi dosyanın başındaki `--sw-*` değişkenlerinde.
- Sayfalar ve bileşenler kendi yazı tipini/rengini scoped stillerde tanımladığı için kurallar `!important` kullanır.
  DRAW karakter düğmeleri, renk kodu ve metin alanları eşit genişlikli yazı tipinde kalır.
- Inter, `index.html`'deki Google Fonts bağlantısından gelir.
- `localStorage` `peekmarket.ui`: kayıt yoksa `pipeline`.
- Başlık (v0.9.1): New upload, Tools, Dark UI, Info. Info, sayfanın gizlenen INFO düğmesini (`.pm-own-info`) tıklar; yeni bir
  sayfa INFO düğmesine bu sınıfı vermeli. INFO'ya bitişik `.spacer`'lar da gizlenir. Classic UI düğmesi yok (koyu
  arayüzden geçilir). Ücretsiz modda dışa aktarma düğmelerinin "FREE" başlığı (`.pm-free`) Light ve Dark'ta gizli.
- Bölüm başlığını tekrarlayan yazı (`PmSection label="Tool"` + "TOOL:") `.pm-dup` sınıfıyla Light ve Dark'ta gizlenir;
  yeni bir sayfada aynı durum olursa o yazıya bu sınıf verilmeli. Light'ta bölüm başlıkları ortalı ve kırmızı (v0.9.2).
- COLOR "Edit palettes" penceresi geniş ekranda ayar kartının solunda, dikeyde ortalı (v0.9.3, `body.pm-swiss-on`).
- Kısıt: toplu işlem, palet düzenleme ve geri bildirim pencereleri eski Light görünümünde; logo turkuaz kalır.

## Koyu "yüzen araçlar" arayüzü (v0.8.0)

- Pencerenin tamamı çalışma alanı; üstte araçlar (Upload, Type, Line, Adjust) ve arayüz geçişi (Light, Classic), altta zincir
  (Source → B|W → Color → ASCII → Draw → Motion) yüzen yuvarlak gruplarda. Sayfanın ayar kartı sağda yüzen koyu panel.
- `src/components/FloatBar.vue`: `PipelineBar`'ı `extends` ile devralır (zincir durumu, gezinme, yükleme aynı); yalnızca
  işaretleme ve görünüm farklı.
- `src/css/float-shell.css`: `pipeline-shell.css` üstüne kurulur (`.pm-shell.pm-float`); sayfaların kontrolleri yalnızca
  renk alır. Quasar menüleri kabuğun dışında açıldığı için `body.pm-float-on` sınıfıyla boyanır.
- `localStorage` `peekmarket.ui`: `pipeline` / `float` / `classic`; kayıt yoksa v0.8.0'da `float`, v0.9.0'dan beri `pipeline`.
- Kısıt: toplu işlem, palet düzenleme ve geri bildirim pencereleri açık renkte kalır; tasarımdaki sürükle-karşılaştır
  bölme çizgisi ve tema yuvarlakları uygulanmadı (sayfalarda karşılığı yok).

## Pipeline arayüzü (v0.6.0, v0.8.0'dan beri "Light", v0.9.0'dan beri İsviçre stilinde)

- Üstte zincir kartları gezinmedir; altında önizleme (sol) ve ayarlar (sağ) kartları.
- `src/components/PipelineBar.vue`: kaynak kartı yükleme açar; mod kartları o moda geçer. Kart durumu
  `chainState`'ten gelir (`src/utils/workspace.js`); küçük resimler bir adım bırakıldığında arka planda üretilir.
- `src/css/pipeline-shell.css`: sayfaların `.layout-container` / `.sidebar` / `.main-content` yerleşimi yalnızca
  `.pm-shell` altında değişir; sayfaların kendi logosu, başlığı ve mod seçicisi kabukta gizlenir.
- "Dark UI" / "Classic UI" düğmeleriyle arayüzler arasında geçilir (`localStorage`: `peekmarket.ui`).
- Ayar kartı (v0.6.1): adım başlığı (`PmStepHead`), bölüm başlıkları (`PmSection`), altta yapışkan "Continue to …"
  (`PmContinue`); ASCII/MOTION girdi seçimi iki seçenek kartı (`ChainSource`). Bunlar `AlterLayout`'un
  `provide` ettiği `pmUi` ile yalnızca Pipeline'da çizilir. Sayfaların UPLOAD düğmesi (`.pm-own-upload`) kabukta gizlenir.
- Telefon / dar tablet (≤ 860 px, v0.6.2): kartlar yana kayar, önizleme üstte yapışık, ayarlar altında; sayfa kayar.
  Kurallar `pipeline-shell.css`, `PipelineBar.vue` ve `PmContinue.vue` içindeki aynı kırılma noktasında.
- Kısıt: gerçek cihazda değil, tarayıcı panelinin mobil öykünmesinde test edildi. Klasik arayüzün telefon düzeni yok
  (orijinal gibi).

## Ücretsiz mod (v0.5.0, varsayılan)

PeekMarket ticari değildir: kayıt, giriş, kredi, indirme limiti ve filigran yoktur; her özellik herkese açıktır.
`FREE_MODE=false` ile kurtarılmış hesap ve kredi sistemi geri gelir.

- `src/auth/free-auth.js`: her zaman açık misafir oturumu (`#auth` takma adı ücretsiz modda bunu seçer).
- `src/store/index.js`: misafir kullanıcı (sınırsız kredi, toplu işleme erişimi); `fetchUser`, `decreaseCredits`,
  `refreshCredits`, `refreshUser`, `clearUser`, `incrementPngs`, `incrementFeedback` ağa gitmez.
- Kurtarılmış sayfalarda yalnızca `freeMode` hesaplanmış değeri ve hesap/kredi düğmelerine `v-if` eklendi.

## Zincirleme çalışma (v0.4.0)

Bir görüntü modlar arasında taşınır: **her mod bir önceki modun çıktısını girdi olarak alır.**

- `src/utils/workspace.js`: zincir = ziyaret edilen modlar listesi. BLACK|WHITE ve COLOR görüntü hazırlama modlarıdır;
  onlara girildiğinde zincir orijinal yüklemeden yeniden başlar. Zincirde zaten olan bir moda dönülürse sonraki adımlar
  düşer ve o modun girdisi öncekiyle aynı kalır (çalışma korunur).
- Sayfalar ayrılırken çıktısını yayımlar (`beforeRouteLeave`), gösterilirken girdisini okur (`activated`). Çıktı anahtarı
  içerikten türetilir (piksel parmak izi veya kaynak + ayarlar): girdi değişmediyse sayfa yeniden yüklenmez.
- BLACK|WHITE / COLOR çıktısı: ekrandaki işlenmiş canvas, saydam alanlar beyaz, ~1600 px'e tam sayı katıyla yumuşatmasız büyütülmüş.
- ASCII çıktısı: işlenmiş metin görüntüsü + "tarif" (kaynak pikseller ve tüm ASCII ayarları). MOTION tarifi alıp aynı ASCII
  sanatını üretir ve canlandırır ("Still" efektinde birebir aynı).
- MOTION, tarifsiz bir mod sonucu (COLOR, B&W, DRAW…) aldığında **Image · as is** görünüşüne geçer (v0.10.0): resim kendi
  piksel ve renkleriyle canlanır (bir hücre = bir kaynak pikseli, ~1600 px sınırı), metne çevrilmez. Efektler renklere
  uygulanır (`imageSource` `colorOnly`; Scanline ve Decode da renkte görünür). Bu görünüşte sütun, titreklik, parlaklık /
  kontrast / gama, renk teması ve ters çevirme gizlidir; GIF renk paletiyle, beyaz zeminle çıkar. Orijinal yükleme seçilince
  görünüş değişmez; ASCII tarifi gelince eskisi gibi metin görünüşü kurulur. COLOR / B&W'nin tam sayı katlı büyütmesi geri
  çözülür (`blockSize`); sahneden büyük tuval küçültülerek gösterilir, kırpılmaz (v0.10.1).
- MOTION çıktısı: o anki kare (1280 px); zincir MOTION'dan ASCII'ye de devam edebilir.
- ASCII ve MOTION'da **INPUT** seçici: önceki modun sonucu veya orijinal yükleme; altında zincir izi.
- Yükleme (düğme veya bırakma) hangi modda yapılırsa yapılsın yeni orijinal olur ve zinciri o moddan başlatır.

### Bilinen kısıtlar
- Zincir yalnızca bellektedir; sayfa yenilenince sıfırlanır.
- Sayfalar canlı tutulduğu için dört mod birden bellekte kalır.

## MOTION aracı (`#/motion`, v0.3.0)

Görsel, yazı ya da prosedürel bir kaynaktan **kesintisiz döngülü** animasyon üretir; metin, halftone nokta/kare veya
piksel görünümünde çizer. Mod seçicideki **▶ MOTION** düğmesiyle açılır. Referans analizi: [REFERENCES.md](REFERENCES.md)
(ascii-magic-art), ölçümler: [BENCHMARKS.md](BENCHMARKS.md).

### Modüller

| Dosya | Görev | DOM? |
|---|---|---|
| `src/utils/motion/sources.js` | Kaynaklar: görsel efektleri (drift, wave, ripple, glint, breathe, scanline, decode) ve üreteçler (plazma, tünel, ışın yürütmeli simit) | hayır |
| `src/utils/motion/halftone.js` | Halftone nokta/kare rasterleştirici (kalibre döşemeler) ve piksel görünümü | canvas (yalnız çizim) |
| `src/utils/motion/gif.js` | GIF89a kodlayıcı (LZW), renk azaltma (iki renk rampası, median cut), kare gecikmeleri | hayır |
| `src/utils/motion/exporters.js` | Video kaydı (MediaRecorder) ve kendi kendine oynayan HTML | evet |
| `src/pages/MotionPage.vue` | Arayüz, oynatma döngüsü, dışa aktarma | evet |
| `src/components/ModeSelector.vue`, `src/css/tool-page.css`, `src/utils/ascii/themes.js` | ASCII ve MOTION sayfalarının **ortak** mod seçicisi, yerleşimi ve renk temaları (önceden ASCII sayfasında kopyaydı) | — |

ASCII motoru (`src/utils/ascii/*`) değişmeden yeniden kullanılır; yalnızca `toInk` dışa açıldı, renk boyama yardımcısı
(`tintByCells`) ve yeniden kullanılan geçici canvas (`scratchCanvas`) `render.js` içine çıkarıldı.

### Çalışma mantığı

1. **Kaynak → örnek**: her kaynak bir döngü fazını (p ∈ [0, 1)) ASCII örnekleyicisinin çıktısıyla aynı biçimde bir örneğe
   (`{cols, rows, sx, sy, tone, rgb}`) çevirir. Böylece ASCII'nin tüm stilleri (ton, şekil, mozaik, titreme) animasyonda da çalışır.
   Ton **sürekli** üretilir ve karakterlere **bir kez** nicelenir (hazır karakter karelerini yeniden yorumlamak yerine).
2. **Kesintisiz döngü**: zaman yalnızca 2πp'nin tam katlarıyla ya da p = 0 ve p = 1'de tamamen ekran dışında kalan olaylarla
   (glint bandı, scanline) girer; decode efekti 0–%40 açılır, bekler, %75–100 kapanır. Böylece kare(0) = kare(1) olur. Ölçülen
   en büyük fark 5·10⁻¹⁶ (kayan nokta yuvarlaması).
3. **Görsel efektleri** taban örneği (görsel, ızgara başına bir kez kutu filtreyle örneklenir) yeniden örnekler: geometrik
   efektler alt hücre ızgarasında bilineer okuma yapar, hücre renkleri hücre merkezinin yer değiştirmesini izler; ton
   efektleri parlaklığı beyaza/siyaha doğru kaydırır. Fiziksel en-boy (`binAspect`) hesaba katılır, dalgalar yuvarlak kalır.
4. **Üreteçler** fiziksel koordinatlarda (Y ∈ [−1, 1]) değerlendirilir. Simit: sınırlayıcı küre testi + işaretli uzaklık
   alanında ışın yürütme, analitik normal, Lambert + Blinn ışık. Renkler, glif boyutu gölgeyi zaten taşıdığı için siyahtan değil
   doygun orta tondan başlayan rampalardan gelir.
5. **Halftone**: nokta alanı hücrenin mürekkep düzeyine eşittir. Düzenli ızgarada her noktanın Voronoi hücresi kendi karesi
   olduğundan tekdüze bir alanın kapsaması = alan(disk ∩ hücre); diskler köşelere kadar (r = √½) büyür, tam mürekkebe ulaşılır.
   Tamsayı hücre boyutu için 96 nokta boyutunun kenar yumuşatmalı döşemeleri bir kez (4×4 alt örnekleme) hesaplanır ve gerçek
   kapsamaları ölçülür; mürekkep, ölçülen kapsaması en yakın döşemeye eşlenir. Kare çizimi = döşemelerin tek bir yeniden
   kullanılan ImageData'ya kopyalanması. Kesirli hücre boyutları tamsayıda çizilip bir kez ölçeklenir.
6. **Pixels**: ikili dönüştürücü 1×1 alt hücreyle; hücre başına bir piksel, yumuşatmasız büyütme.
7. **Oynatma**: requestAnimationFrame + FPS sınırı; faz = geçen süre / döngü süresi. Duraklatınca faz korunur, döngü süresi
   değişince konum korunur. Gizli sekmede rAF durur (CPU harcamaz); ayar değişince geçerli kare zamanlayıcıyla hemen çizilir.
   `prefers-reduced-motion` açıksa sayfa duraklatılmış açılır.

### Arayüz

SOURCE (Image / Text / Plasma / Tunnel / Torus), UPLOAD veya TEXT, EFFECT + STRENGTH, LOOK (ASCII'nin 9 stili + Halftone dots +
Halftone squares + Pixels), CHARACTERS (özel stiller), COLUMNS 20–240, DITHERING (Pixels seçilince Bayer önerilir), BRIGHTNESS,
CONTRAST, GAMMA, COLORS (ASCII ile aynı 6 tema), INVERT, LOOP 1–12 s, FPS 6–30, PLAY/PAUSE, durum satırı (ızgara, kare sayısı,
ms/kare). Sürükle-bırak görseli kaynağa yükler.

### Dışa aktarma

| Biçim | Ayrıntı |
|---|---|
| GIF | fps × döngü kare (en fazla 360). İki renkli temalarda arka plan→ön plan arası 16 seviyeli rampa (kenar yumuşatma korunur), tam renkte 8 kareden median cut ile tek genel palet (arka plan rengi tam girdi). Değişen dikdörtgen kodlanır, aynı kareler birleştirilir, gecikmeler döngü süresi tam kalacak şekilde dağıtılır, sonsuz döngü. Kodlama sırasında arayüz kare kare güncellenir. |
| Video | MediaRecorder ile gerçek zamanlı bir döngü (WebM VP9/VP8, yoksa MP4), 8 Mbit/s, çift piksel boyutları. |
| PNG | Geçerli kare. |
| HTML | (Metin görünümleri) kendi kendine oynayan tek dosya: benzersiz kareler bir kez + sıra dizisi, `prefers-reduced-motion` ve gizli sekmede durma, `</script>` güvenli JSON. |
| EXPORT SIZE | 640 / 960 / 1280 px genişlik; 1080 × 1080, 1920 × 1080, 1080 × 1920 (sanat %92 kenar boşluğuyla ortalanır). |

### Hata yönetimi ve sınır durumları (test edildi)

- Okunamayan dosya: uyarı, önceki kaynak kalır.
- Yazı: boş, yalnız boşluk, emoji, 40 karakter, `<script>&"`.
- 6000×4000 JPEG (1600 px'e indirilir, 34 ms), 3×2 saydam PNG (240 sütun, braille/nokta/piksel).
- Özel karakter seti boş / tek emoji / tek karakter; kontrast 0, gamma 0,2, parlaklık ±1.
- 12 s × 30 fps = 360 kare (üst sınır).
- 5 kaynak × 12 görünüm = 60 birleşim konsol hatası olmadan çizildi; 8 efekt + 3 üretecin hepsi kesintisiz döngü testinden geçti.

### Bilinen kısıtlar

- Video kaydı gerçek zamanlıdır (döngü süresi kadar sürer) ve sekme görünür olmalıdır; gizli sekmede zamanlayıcılar yavaşladığı için kayıt bozulur.
- Tam renkli halftone GIF'leri büyüktür (960 px, 60 kare: 13,7 MB): kenar yumuşatmalı nokta kenarları her karede değişir. Bu içerik için video önerilir.
- Hata dağıtımlı titreme (FS, Atkinson) animasyonda sabit bölgelerde kıpırdayabilir; Bayer sabit kalır (bilgi penceresinde belirtildi).
- 200 sütun şekil modu + ripple/simit kaynak hesabı ~20 ms/kare; 30 fps'de çizimle birlikte sınıra yaklaşır.
- MOTION dışa aktarmaları kredi sistemine bağlı değildir (ASCII gibi).
- `prefers-reduced-motion` dalı kodda var, ancak bu ortamda tarayıcı ayarı değiştirilerek test edilmedi.
