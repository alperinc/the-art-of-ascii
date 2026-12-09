# Değişiklik günlüğü

## 0.10.1 — 2026-12-08

### Düzeltildi
- MOTION: "Image · as is" görünüşünde büyük resim (COLOR / B&W çıktısı ~1600 px) sahneye sığmıyor, ortası büyütülmüş
  görünüyordu. Sebep: en küçük hücre 1 piksel sayılıyordu. Tuval artık sahneden büyükse küçültülerek gösterilir
  (bütün görünüşlerde; telefonda çok sütunlu görünüşler de kırpılmaz).
- MOTION: COLOR ve B&W sonucunu tam sayı katıyla büyütülmüş verir; "Image · as is" bu büyütmeyi geri çözer (k × k aynı renk
  bloklarını bulur, k ≤ 32). Bir hücre = bir resim pikseli; BAYER 2×2 ile COLOR çıktısında kare süresi 30–90 ms'den ~3 ms'ye indi.
- BLACK|WHITE: sayfaya dönülünce boyut kaydırıcısı bir an 1'e iniyordu; yatay resimlerde tuval 0 px yüksekliğe düşüp
  konsola "Failed to load display image." yazıyordu. Tuval en az 1 px.
- BLACK|WHITE: STRETCH FACTOR kaydırıcısı `simple` özelliğini metin olarak alıyordu (Vue uyarısı).

### Test edildi (otomatik, başsız Chrome, geliştirme sunucusu)
- 7 test resmi (dikey 600×800, yatay 1600×700, kare, 64×48, 4000×3000, saydam PNG, 300×1200 WEBP) ve 13 mod zinciri
  (B&W/COLOR/ASCII/DRAW/TYPE/LINE/ADJUST → MOTION, COLOR → ASCII → MOTION, B&W → ASCII → DRAW → MOTION…): 240 adım.
  Her adımda önizleme kartın içinde mi, boş mu, konsol hatası var mı kontrol edildi.
- MOTION: 13 görünüş × 8 efekt, COLOR / ASCII / B&W girdisiyle; döngü hareket ediyor mu, sona varınca başa dönüyor mu, kare süresi.
  Bütün kaynaklar (resim, metin, plazma, tünel, torus) 4 görünüşte.
- 8 sayfanın her açılır menü seçeneği ve her kaydırıcının en küçük / en büyük değeri (146 adım).
- DRAW: 7 araç gerçek fare olaylarıyla (kalem, silgi, çizgi, kutu, metin, doldurma, seçme), geri alma, her karakter düğmesi.
- Dışa aktarma: 25 dosya (B&W, COLOR, ASCII, DRAW, TYPE, LINE; MOTION PNG / GIF / HTML / WebM üç görünüşte) indi, boş değil.
- Telefon 375×812 (8 sayfa, iki resim) ve Dark / Classic arayüzleri (9 sayfa geçişi). Son turda bulgu yok.
- Bulgu değil, not: orta tonlu (parlaklık > eşik) bir saydam PNG B&W'de tamamen beyaz (saydam) çıkar; eşik yükseltilince görünür.

## 0.10.0 — 2026-12-08

### Eklendi
- MOTION: yeni görünüş **Image · as is**. Resmi kendi piksel ve renkleriyle canlandırır (`renderImage`, `halftone.js`;
  büyütürken keskin, küçültürken yumuşatmalı). COLOR, B&W veya DRAW sonucundan MOTION'a geçince kendiliğinden seçilir;
  önceden bu sonuç her seferinde ASCII'ye çevriliyordu. Diğer görünüşler listede duruyor.
- `imageSource` için `colorOnly` seçeneği: tonlar atlanır, bütün efektler (Scanline ve Decode dahil) renklere uygulanır.
  Scanline bu kipte yalnız bant satırlarını işler.

### Test edildi (geliştirme sunucusu, 1440×900, başlangıç resmi, COLOR sonucu 1464×1044)
- COLOR → MOTION: görünüş Image · as is, renkler korunuyor, ekran görüntüsünde Scanline bandı görünüyor.
- Kare süresi: Still 18, Scanline 10, Decode 29, Drift 27, Wave 32, Breathe 37, Glint 46, Ripple 118 ms. Ripple bu
  boyutta yavaş: önizleme 15 FPS'in altında kalabilir.
- ASCII → MOTION: eskisi gibi ASCII · SHAPE, 120 sütun. 960 px dışa aktarma karesi 960×685. Konsol hatası yok; üretim
  derlemesi başarılı. GIF / video dosyası indirilerek ayrıca denenmedi.

## 0.9.3 — 2026-12-08

### Değişti
- Light: COLOR "Edit palettes" penceresi geniş ekranda (861 px ve üstü) ortada, resmin üstünde değil; ayar kartının hemen
  solunda (20 px boşlukla) ve dikeyde ortalı. Telefonda ortada kalır. Dark ve Classic değişmedi. Pencere gövdeye açıldığı
  için arayüz `<body>`deki `pm-swiss-on` sınıfından okunur (`AlterLayout.vue`, `swiss-shell.css`).

### Test edildi (geliştirme sunucusu, 1440×900)
- Pencere açıkken kartın sağ kenarı 1028 px, ayar kartının sol kenarı 1048 px; üst 37, alt 863 px (dikeyde ortalı).
  Ekran görüntüsüyle bakıldı. Üretim derlemesi başarılı.

## 0.9.2 — 2026-12-08

### Değişti
- Bölüm başlığını hemen altında tekrarlayan yazılar yeni arayüzlerde (Light ve Dark) gizlendi (`pm-dup`):
  DRAW "TOOL:", TYPE "TEXT:" ve "STYLE:", ASCII "COLORS:", MOTION "LOOK:", ASCII / DRAW / LINE / TYPE / MOTION dışa aktarma
  düğmesinin "EXPORT" yazısı. Düğme yazısı yerini korur, yanındaki düğmeyle hizası bozulmaz. Klasik arayüzde hepsi görünür.
- Light'ta bölüm başlıkları (TOOL, EXPORT…) ortalı ve kırmızı.

### Düzeltildi
- DRAW karakter düğmeleri: blok ve gölge karakterleri (yedek yazı tipinden geliyor) kutudan taşıyordu. Kutu karakteri ortalar,
  satır yüksekliği 1, yazı 14 px, taşan kısım kesilir. Bütün arayüzlerde.
- MOTION: VIDEO düğmesinin boş başlığı (düz boşluk) yükseklik almıyordu, VIDEO GIF'ten yukarıda duruyordu. Başlık artık bölünmez
  boşluk; iki düğme aynı hizada.

### Test edildi (geliştirme sunucusu, 1440×900)
- Light: DRAW, TYPE, ASCII, MOTION'da tekrar yok; dışa aktarma ızgaraları hizalı; karakter düğmeleri büyütülmüş ekran
  görüntüsünde kutularının içinde ve ortalı.
- Classic: DRAW'da "TOOL:" görünüyor. Konsol hatası yok; üretim derlemesi başarılı.

## 0.9.1 — 2026-12-08

### Değişti — Light arayüzü başlığı ve ayar kartı sadeleşti
- Başlık: New upload, Tools, Dark UI, **Info**. "Classic UI" düğmesi kaldırıldı; klasik arayüze koyu arayüzün "Classic"
  düğmesinden geçilir.
- Info, ekrandaki sayfanın kendi bilgi penceresini açar: her sayfanın INFO düğmesi `pm-own-info` sınıfını aldı, Light'ta
  gizlenir ve başlıktaki düğme onu tıklar (`PipelineBar.openInfo`). Koyu ve klasik arayüzde sayfadaki INFO yerinde kalır.
- INFO'nun önündeki ve arkasındaki boşluklar (`.spacer`) Light'ta kaldırıldı; B|W'de açılır menüden sonra doğrudan
  EXPORT bölümü gelir.
- Dışa aktarma düğmelerinin üstündeki "FREE" yazısı yeni arayüzlerde (Light ve Dark) gizlendi (`pm-free`, yalnızca ücretsiz
  modda). Klasik arayüzde ve ücretli modda yazılar aynen kalır.

### Test edildi (geliştirme sunucusu, 1440×900 ve 375×812 mobil öykünme)
- Sekiz sayfada başlıktaki Info o sayfanın bilgi penceresini açtı (ADJUST'ta görsel olarak da bakıldı), Escape kapattı;
  sayfadaki INFO ve görünür "FREE" yazısı yok.
- Dark: sayfadaki INFO görünür, "FREE" yok. Classic: INFO ve iki "FREE" yazısı görünür. Light → Dark → Classic → New UI
  geçişleri çalışıyor.
- Telefonda başlıktaki dört düğme sığıyor. Üretim derlemesi başarılı; localhost:4000'de aynı sonuç.

## 0.9.0 — 2026-12-08

### Değişti — Light arayüzü İsviçre stilinde, yeniden varsayılan
- Kullanıcı Light (Pipeline) arayüzünün yerleşimini koruyup başka stiller denemek istedi. Sekiz stil ve 5. stilin altı
  çeşidi ekran görüntüsüyle karşılaştırıldı; 5. stil ("İsviçre / editoryal") seçildi.
- Yerleşim aynı (üst bar, zincir kartları, solda önizleme, sağda ayarlar); değişen yalnızca görünüm:
  - beyaz zemin, kare köşeler, 1 px siyah çizgiler, gölge yok;
  - yazı tipi Inter (başlıklar 800, sıkı harf aralığı); DRAW karakter düğmeleri ve metin alanları eşit genişlikli kalır;
  - tek vurgu rengi kırmızı (`#ff2a1a`): etkin zincir kartı, bölüm başlıkları, kaydırıcılar, girdi seçimi, DRAW araçları,
    "Continue to …";
  - kaydırıcılarda kutu yerine değerin altında tek çizgi; Tools menüsü de kare ve çizgili.
- Yeni dosya `src/css/swiss-shell.css`: bütün kurallar `.pm-swiss` altında (arayüz `pipeline` iken `.pm-shell` ile birlikte
  verilir). Koyu ve klasik arayüz değişmedi. Eski Light görünümü kodda duruyor; bu sınıf onun üstüne yazıyor.
- `peekmarket.ui` kaydı yoksa varsayılan artık `pipeline` (İsviçre stili). Kaydı olan kullanıcı seçtiği arayüzde kalır.
  Klasik arayüzün "New UI" düğmesi Light'a döner.
- Inter, `index.html`'deki mevcut Google Fonts bağlantısına eklendi (yeni npm bağımlılığı yok).

### Test edildi (geliştirme sunucusu, 1440×900 ve 375×812 mobil öykünme)
- Sekiz sayfa (B|W, COLOR, ASCII, DRAW, MOTION, TYPE, LINE, ADJUST) yeni stilde açıldı; Tools menüsü açıldı.
- Kayıt yokken arayüz İsviçre stilinde açılıyor. Light → Dark → Light → Classic → New UI geçişleri çalışıyor; koyu ve klasik
  görünüm değişmedi (klasikte yazı Space Grotesk, kaydırıcı kenarı 4 px).
- Inter Space Grotesk'ten geniş: üç haneli kaydırıcı değerleri (100, 255) 20 px / 700 ile kaydırıcıya binmiyor; ADJUST kaynak
  kartının uzun başlığı "…" ile kısalıyor.
- Konsol hatası yok (iki Vue "Plugin has already been applied" uyarısı var). Üretim derlemesi başarılı; localhost:4000'de
  İsviçre stili ve Inter yüklü.
- Test edilmedi: gerçek telefon. Toplu işlem, palet düzenleme ve geri bildirim pencereleri eski Light görünümünde.

## 0.8.0 — 2026-12-08

### Eklendi — koyu "yüzen araçlar" arayüzü (v0.9.0'a kadar varsayılan)
- Tasarım tuvalindeki F2'den uygulandı: pencerenin tamamı çalışma alanı (koyu, ince ızgara), araçlar köşelerde yüzen
  yuvarlak gruplarda, her ikonun altında etiket.
  - Üst: logo ve dosya adı; ortada Upload, Type, Line, Adjust; sağda arayüz geçişi (Light = Pipeline, Classic).
  - Alt: zincir Source → B|W → Color → ASCII → Draw → Motion; bulunulan adım turkuaz, zincirde olan adımlarda küçük nokta.
  - Sayfanın kendi ayar kartı sağda yüzen koyu bir panel; kaydırıcılar, açılır menüler (menü listesi dahil), düğmeler,
    girdi kartları, DRAW araçları ve "Continue to …" koyu renklere uyarlandı. Sayfaların işlevi değişmedi.
  - Telefon / dar tablet (≤ 860 px): üstte başlık ve araçlar, önizleme yapışık, altında ayarlar, zincir altta sabit.
- Yeni dosyalar: `src/components/FloatBar.vue` (zincir mantığını `PipelineBar`'dan devralır), `src/css/float-shell.css`
  (bütün kurallar `.pm-float` / `body.pm-float-on` altında).

### Değişti
- `peekmarket.ui`: `float` (varsayılan), `pipeline`, `classic`. Daha önce Classic'i seçen kullanıcıda Classic kalır.
- Pipeline başlığına "Dark UI", klasik arayüzün köşe düğmesine "New UI" (koyu arayüze döner) eklendi.
- `PmStepHead`, `PmSection`, `PmContinue`, `ChainSource` klasik dışındaki her arayüzde çizilir.

### Test edildi (geliştirme sunucusu, 1440×900 ve 375×812 mobil öykünme)
- Sekiz sayfa (B|W, COLOR, ASCII, DRAW, MOTION, TYPE, LINE, ADJUST) koyu arayüzde açıldı; açılır menü listesi koyu.
- Dark → Light → Dark → Classic → New UI geçişleri; Light ve Classic görünümü değişmedi.
- Telefon: önizleme üstte ve kaydırırken yapışık, "Continue" alt zincir çubuğunun üstünde.
- Konsol hatası yok; üretim derlemesi başarılı ve localhost:4000'de koyu arayüzle açılıyor.
- Test edilmedi: gerçek telefon (dokunmatik); toplu işlem, palet düzenleme ve geri bildirim pencereleri açık renkte kalıyor.

## 0.7.1 — 2026-12-06

### Düzeltildi
- **Braille, kutu köşeleri ve çerçeve çizgileri MOTION'a geçerken değişiyordu.** Üç neden vardı:
  1. **Yoğunluk eşitliği.** Ton haritası yalnızca yoğunluğu taşır; yoğunluğu eşit desenler (ayna braille noktaları,
     `┌`/`┐`) karışıyordu. Izgara artık bir **şekil haritası** olarak da hazırlanır: her hücre, karakterinin MOTION'ın
     3×4 alt hücre ızgarasında ölçülmüş mürekkebidir (`custom-shape`, kenar keskinleştirme 1,0).
  2. **Ölçek taşması.** MOTION mürekkebi en koyu karaktere göre ölçekler. Yalnız açık karakterler varken (braille) ince ama
     yoğun bir çizgi (`─`) tam mürekkebin üstüne çıkıyor ve hiçbir çizilebilir desen onu geri vermiyordu. Böyle bir durumda karakter
     listesine hiçbir hücrede çizilmeyen bir tam blok `█` eklenir; ölçek düşer, her desen sığar. (MOTION'ın CUSTOM CHARACTERS
     alanında bu `█` görünür.)
  3. **Önbellek çakışması.** MOTION'ın eşleştiricisi sonuçları 16 seviyeye yuvarlanmış desene göre önbelleğe alır; soluk iki desen
     aynı anahtara düşebilir. Her karakter için farklı ölçek ve kontrastta adaylar tek tek eşleştiriciden geçirilir; kendisine
     dönen ve yuvarlanmış deseni başka karakterde olmayan ilk aday kullanılır.
  - `gridRecipe` şekil ve ton haritasını MOTION'ın kendi dönüştürücüsüyle önceden dener, daha çok karakteri koruyanı gönderir.
  - Karakter listesi en sık kullanılandan başlar; MOTION eşit iyi iki karakterden ilkini seçtiği için eşitlikler çizim lehine bozulur.

### Test edildi (MOTION "Still" efekti, karakter karakter; geliştirme sunucusu)
| Girdi | 0.7.0 | 0.7.1 |
|---|---|---|
| TYPE braille + çift / tek / yuvarlak / kalın (terminal) / ASCII çerçeve | 588/811 (çift) | görünür hücrelerde 811/811, beşinde de |
| TYPE kontur + tek | 302/304 | 304/304 |
| TYPE gölge + yuvarlak | 431/432 | 432/432 |
| TYPE blok + kalın | 344/345 | 345/345 |
| TYPE çeyrek blok + ASCII (terminal) | 371/391 | 391/391 |
| TYPE şekil, dolu + çift (terminal) | 306/306, — | 306/306, 314/314 |
| Fotoğraftan ASCII 120×70 / 200×117, LINE 120×70 (kutu + hafif gölge) | — | 8400/8400, 23400/23400, 8400/8400 |
- Tek kalan fark: braille sanatında boşluk ile boş braille hücresi `⠀` (158 hücre). İkisinin ölçülebilir hiçbir farkı yoktur;
  ekranda aynı görünür, yalnızca TXT dışa aktarmada karakter kodu değişir.
- Hazırlama süresi (sayfadan çıkarken bir kez): 83–127 ms (120×70 – 200×117).
- Üretim derlemesi başarılı, konsol hatası yok; siyah-beyaz açılış canvas'ı değişmedi (hash 3120060236).

## 0.7.0 — 2026-12-06

### Eklendi — dört yeni sayfa (her işlev kendi sayfasında; ana sayfaya bir şey eklenmedi)
- **DRAW** (`#/draw`, zincirde isteğe bağlı adım 03, ASCII ile MOTION arasında): metin sanatını elle düzenleme.
  Kalem, silgi, çizgi (yöne göre `- | / \` veya kutu karakterleri), kutu (5 çizgi seti), yazı, doldurma, damlalık;
  karakter çipleri, renkli temalarda renk seçici, 60 adım geri al / yinele (Ctrl+Z / Ctrl+Y), ızgara çizgileri, boş tuval.
  ASCII / TYPE / LINE çıktısını hücre hücre aynen alır; görsel gelirse önce metne çevirir. TXT, kopyala, HTML, SVG, PNG.
- **TYPE** (`#/type`, Tools menüsü): yazıdan büyük harfli metin sanatı. 6 yazı tipi, 7 stil (dolu, kontur, gölge, blok,
  çeyrek blok, braille, şekil), dolgu karakteri, hizalama, aralık, çerçeve. FIGlet kullanılmaz; yazı tarayıcının fontuyla
  çizilip hücrelere bölünür.
- **LINE** (`#/line`, Tools menüsü): yüklenen görselin kenarlarından `- | / \ _` çizgi sanatı (ASCII, kutu, nokta setleri;
  isteğe bağlı ton gölgelemesi), hücre başına renk.
- **ADJUST** (`#/adjust`, Tools menüsü, adım 00): yüklemeyi diğer modlardan önce düzenleme: otomatik seviye, parlaklık, kontrast,
  gama, siyah/beyaz noktası, doygunluk, ton, sıcaklık, 90° döndürme, çevirme, en-boy kırpma + yakınlaştırma + sürükleyerek kaydırma,
  "HOLD: BEFORE" karşılaştırma, PNG/JPG. Ham yükleme saklanır; sonuç kaynak görselin yerine geçer.
- Pipeline başlığında **Tools ▾** menüsü; TYPE veya LINE kaynak olduğunda 01 kartı o aracı gösterir. Klasik arayüzde mod
  seçicinin altında ikinci satır (✎ DRAW, T TYPE, ╱ LINE, ◑ ADJUST).
- Yeni ortak modüller: `src/utils/grid.js` (düzenlenebilir karakter ızgarası), `lettering.js`, `lineart.js`, `adjust.js`;
  `workspace.js`'e `MODE_PATHS` / `MODE_STEP`. Yeni bağımlılık yok.

### Değişti
- Izgara MOTION'a ton haritası olarak geçer: her hücre, karakterinin ölçülmüş yoğunluğuna karşılık gelen düz gri bir bloktur ve
  MOTION yalnızca çizimin kendi karakterleriyle ton eşler. Önce çizimin görüntüsü gönderiliyordu; MOTION bunu yeniden
  dönüştürürken karakterler kayboluyordu (ölçüm: dolu karakterlerin %0'ı korunuyordu).
- Telefonda (≤ 420 px) başlıktaki "PeekMarket" yazısı gizlenir, logo kalır; üç düğme 375 px'e sığmıyordu (sayfa 414 px oluyordu).

### Test edildi (tarayıcıda)
- DRAW: kalem, çizgi, kutu, doldurma, yazı (Enter, Backspace), geri al. ASCII → DRAW (120×70) ve TYPE → DRAW ızgarayı aynen aldı.
- TYPE: 7 stil 3–28 ms'de çizildi. LINE: yapay yön testinde yatay `_`, dikey `|`, sağa yükselen `/`, sağa inen `\`.
- ADJUST: otomatik seviye, gri ton, 1:1 kırpma, 90° döndürme; Continue → B&W düzenlenmiş görselle açıldı.
- TYPE → MOTION ("Still" efekti, karakter karakter karşılaştırma, boyut her durumda aynı): kontur+tek çizgi 302/304,
  gölge 431/432, blok 344/345, şekil 306/306, çeyrek blok (terminal teması) 371/391, braille 588/811 dolu hücre aynı.
  Kayıplar ölçülmüş yoğunluğu eşit karakterlerden: köşeler (`┌`↔`┐`) ve ayna braille/çeyrek blok desenleri yer değiştirebilir.
- Dört yeni sayfa 375×812 öykünmede yatay taşmasız; Tools menüsü telefonda açılıp LINE'a geçti. Klasik arayüzde araç satırı görünüyor.
- Üretim derlemesi başarılı; yedi sayfa üretim derlemesinde açıldı, konsol hatası yok. Siyah-beyaz açılış canvas'ı değişmedi (hash 3120060236).

### Bilinen kısıtlar
- MOTION'a geçerken hücre renkleri taşınmaz (MOTION temanın renklerini kullanır); DRAW zincirde rengi korur.
- LINE için süre ölçülmedi; gerçek telefonda dokunmatik çizim denenmedi.

## 0.6.2 — 2026-12-05

### Eklendi
- **Pipeline arayüzü telefon ve dar tablet düzeni (≤ 860 px).** Orijinal uygulamada küçük ekran düzeni yoktu
  (hiç media query yok); bu kural yalnızca Pipeline kabuğunda geçerli, klasik arayüz ve masaüstü değişmedi.
  - Dar başlık; adım kartları tek satırda yana kayar, düzenlenen adım ortaya getirilir.
  - Önizleme kartı üstte ve ekranın üstüne yapışık (`42vh`); ayarlar altında, sayfanın kendisi kayar. Bir sürgü
    çekilirken etkisi görünür kalır. "Continue to …" düğmesi ekranın altında kalır.
  - Mod değişince sayfa başa döner. Bir mod ilk kez açıldığında açılır menüleri (`CustomDropdown`, olduğu gibi kurtarılmış)
    bir kez açıp kapatır ve bu odaklanma sayfayı aşağı kaydırıyordu; kabuk, değişimden sonraki 1,5 sn içinde kullanıcı
    dokunmadan/kaydırmadan oluşan kaymayı geri alır.

### Test edildi (tarayıcıda, 375×812 ve 768×1024; geliştirme ve üretim derlemesi)
- Dört modda yatay taşma yok (sayfa genişliği = ekran genişliği); kartlar yana kayar, etkin kart görünür alanda.
- B&W'de sürgü sürüklemek önizlemeyi değiştirdi; önizleme kaydırırken üstte kaldı.
- Continue ile B&W → ASCII → MOTION ve kartlarla COLOR / B&W: her mod ilk ziyarette de en üstte açıldı;
  sonrasında kullanıcı kaydırması korunur.
- Siyah-beyaz açılış canvas'ı telefon genişliğinde de aynı (hash 3120060236); 1440×900 düzeni değişmedi. Konsol hatası yok.
- Gerçek bir telefonda (dokunmatik kaydırma, tarayıcı çubukları) denenmedi; ölçümler tarayıcı panelindeki
  mobil öykünmeyle yapıldı. Panel yumuşak (smooth) kaydırmayı çalıştırmadığı için kart ortalama anlık yapılır.

## 0.6.1 — 2026-12-05

### Değişti (yalnızca Pipeline arayüzünde; klasik arayüz aynı)
- Ayar kartları tasarıma yaklaştırıldı: üstte adım başlığı ("ASCII · step 02"), denetim grupları için bölüm başlıkları
  (B&W: Adjust, Export; COLOR: Adjust, Palette, Export; ASCII: Characters, Tone, Colors, Export;
  MOTION: Animation, Look, Timing, Export) ve kartın altında yapışkan "Continue to ASCII / MOTION" düğmesi.
  Düğme bir sonraki moda geçer; sayfa ayrılırken çıktısını yayımladığı için sonraki mod bu sonuçla açılır.
- ASCII ve MOTION'da girdi seçimi iki seçenek kartı olarak gösterilir: "Result of 01 · BLACK|WHITE" / "Original upload".
- Sayfaların kendi UPLOAD düğmesi kabukta gizlenir (üstteki "New upload" aynı dosya girişini açar). COLOR'daki
  "paleti her yüklemeden üret" anahtarı UPLOAD'ın yanında duruyordu; kabukta "Palette from each upload: on/off" yazısı aldı.
- Yeni bileşenler: `PmStepHead.vue`, `PmSection.vue`, `PmContinue.vue`; `AlterLayout` arayüz seçimini `provide` ile verir.

### Test edildi (tarayıcıda, 1440×900; geliştirme ve üretim derlemesi)
- Continue ile B&W → ASCII → MOTION: ASCII B&W sonucunu, MOTION ASCII sonucunu aldı; MOTION'da (son adım) düğme yok.
- ASCII'de Original upload ↔ B&W sonucu geçişi önizlemeyi değiştirdi.
- COLOR'da yazıya tıklamak anahtarı açıp kapattı. Klasik arayüzde yeni parçaların hiçbiri görünmüyor, UPLOAD yerinde.
- Siyah-beyaz açılış canvas'ı değişmedi (hash 3120060236, üretim derlemesi). Konsol hatası yok.
- Telefon genişliği ayrıca test edilmedi.

## 0.6.0 — 2026-12-05

### Eklendi
- **"Pipeline" arayüzü (deneme, varsayılan):** tasarım tuvalindeki 6 yönden 2 numara. Üstte zincirin kendisi gezinme olur:
  `00 SOURCE → 01 BLACK|WHITE / COLOR → 02 ASCII → 03 MOTION`. Kartlar adımın durumunu gösterir (düzenleniyor,
  tamamlandı, sıradaki: "takes the ASCII result"); tamamlanan adımlarda çıktının küçük resmi, kaynakta yüklenen görsel.
  Altında solda önizleme kartı, sağda ayar kartı.
- `src/components/PipelineBar.vue`, `src/css/pipeline-shell.css` (yalnızca `.pm-shell` altında yerleşim; sayfaların
  denetimleri ve davranışı aynı), `workspace.js` içinde küçük resimler (`thumbnail`, `chainState.thumbs`).
- "Classic UI" düğmesi eski arayüze döner, "Pipeline UI" geri getirir; seçim `localStorage` (`peekmarket.ui`) içinde saklanır.
- Yüklenen dosyanın adı B&W ve COLOR yüklemelerinde de zincire aktarılır (kaynak kartında görünür).

### Test edildi (tarayıcıda, 1440×900; geliştirme ve üretim derlemesi)
- Kart tıklamalarıyla B&W → ASCII → MOTION ve COLOR; kart durumları ve "from B|W / from ASCII" bilgileri doğru.
- "New upload" sayfanın kendi dosya girişini açar; yükleme sonrası kaynak kartı dosya adını ve boyutunu gösterir.
- Classic ↔ Pipeline geçişi; klasik görünümde mod seçici yine görünür.
- Siyah-beyaz açılış canvas'ı değişmedi (hash 3120060236, Pipeline kabuğu içinde, üretim derlemesi). Konsol hatası yok.
- Telefon genişliği ayrıca test edilmedi.

## 0.5.0 — 2026-12-05

### Değişti
- **Ücretsiz mod (varsayılan):** PeekMarket ticari değildir; herkes her özelliği kayıt olmadan kullanır.
  Giriş, kredi, indirme limiti ve filigran yok. `FREE_MODE` (`src/config.js`, `quasar.config.js`, `.env.example`)
  varsayılan olarak açık; `FREE_MODE=false` kurtarılmış hesap ve kredi sistemini olduğu gibi geri getirir (kod silinmedi).
- Ücretsiz modda kalıcı bir misafir oturumu (`src/auth/free-auth.js`) ve sınırsız kredili misafir kullanıcı (store) kullanılır;
  kredi/PNG/geri bildirim sayaçları ağa istek atmaz. Böylece mevcut tüm kilitler kendiliğinden açılır (SVG, PNG, JPG, toplu işleme).
- LOG IN / LOG OUT, ADD CREDITS, SHOP düğmeleri ve kredi sayaçları ücretsiz modda gizlenir; indirme düğmelerinin üst yazısı "FREE".

### Test edildi (tarayıcıda; geliştirme ve üretim derlemesi)
- BLACK|WHITE: SVG ve PNG indirildi, giriş/kredi düğmesi yok. COLOR: SVG, PNG, JPG indirildi; filigran ve kredi penceresi yok.
- Siyah-beyaz açılış canvas'ı değişmedi (hash 3120060236). Konsol hatası yok.
- `FREE_MODE=false` dalı derlenip tarayıcıda ayrıca denenmedi.

## 0.4.0 — 2026-12-05

### Eklendi
- **Modlar arası zincirleme çalışma** (`src/utils/workspace.js`): her mod bir önceki modun ÇIKTISINI girdi olarak alır.
  Örnek akış: BLACK|WHITE'ta yükle ve titret → ASCII aynı titretilmiş görüntüyle açılır → MOTION aynı ASCII çalışmasını canlandırır.
  ASCII → MOTION geçişinde ASCII'nin pikselleri ve ayarları (stil, sütun, karakterler, titreme, parlaklık, kontrast, gama,
  kenar, renk teması, ters çevirme) "tarif" olarak aktarılır; MOTION'un "Still" karesi ASCII çıktısıyla metin ve piksel olarak birebir aynıdır.
- `src/components/ChainSource.vue`: ASCII ve MOTION'da "INPUT: <ÖNCEKİ MOD> RESULT | ORIGINAL" seçici ve zincir izi
  (ör. `UPLOAD → BLACK|WHITE → ASCII → MOTION`).
- MOTION'a EDGES kaydırıcısı (şekil stilleri; ASCII ile aynı ayar) eklendi, sütun üst sınırı 240 → 400 (ASCII ile aynı).

### Değişti
- Sayfalar ziyaretler arasında canlı tutulur (`AlterLayout.vue`, `<keep-alive>`): bir moda geri dönünce ayarlar ve görüntü korunur.
  Bir mod, girdisi değişmediyse yeniden yüklenmez; değiştiyse ayarlarını koruyup yalnızca görüntüyü yeniler.
- Herhangi bir modda yükleme (düğme veya sürükle-bırak) yeni "orijinal" olur ve zinciri o moddan yeniden başlatır;
  BLACK|WHITE ve COLOR her girişte en son yüklenen görseli kullanır (başlangıç görseli yalnızca hiç yükleme yoksa).
- Arayüz tutarlılığı: dört modda UPLOAD, mod seçicinin hemen altında (MOTION'da kaynak seçiminin üstüne taşındı);
  etkin mod düğmesi her sayfada aynı turkuaz halkayla işaretlenir.
- MOTION gizliyken animasyon döngüsünü, COLOR gizliyken filigran yenileme zamanlayıcısını durdurur.

### Düzeltildi
- COLOR sayfasında görsel sürükleyip bırakmak hiçbir şey yapmıyordu: şablon, orijinal pakette de tanımlı olmayan bir `onDrop`
  yöntemini çağırıyordu (`recovery/beautified/MainPage2.8af4e195.js`, `e.onDrop && e.onDrop(...)`). Artık yükleme düğmesiyle aynı yolu kullanır.

### Test edildi (tarayıcıda, geliştirme sunucusu)
- BLACK|WHITE'ta yükleme + Atkinson → ASCII girdisi 1600×1000 (200 px çıktının 8× keskin büyütmesi), gri piksel 0.
- ASCII'de stil/sütun/kontrast/tema/ters çevirme değiştirildi → MOTION ayarları aynen aldı; metin 3002 karakter birebir, 844×528 PNG karesi 0 bayt fark.
- MOTION → ASCII → MOTION: değişiklik yoksa iki modun ayarları da korundu; ASCII değişince MOTION yeni ayarı aldı (sütun 90 → 70).
- ORIGINAL / RESULT seçici; COLOR → ASCII zinciri; COLOR'da sürükle-bırak; MOTION'da yükleme → BLACK|WHITE yeni görseli aldı.
- Siyah-beyaz açılış canvas'ı değişmedi (hash 3120060236, geliştirme ve üretim derlemesi); üretim derlemesi başarılı, konsol hatası yok.

## 0.3.0 — 2026-12-05

### Eklendi
- **MOTION aracı** (`#/motion`): görsel, yazı veya prosedürel kaynaktan (plazma, tünel, simit) kesintisiz döngülü animasyon;
  8 efekt (drift, wave, ripple, glint, breathe, scanline, decode); ASCII'nin 9 stili + halftone nokta/kare + piksel görünümü;
  döngü süresi ve FPS; GIF, video (WebM/MP4), PNG ve kendi kendine oynayan HTML dışa aktarma; dışa aktarma boyutu ön ayarları.
- `src/utils/motion/`: `sources.js`, `halftone.js` (kalibre döşeme rasterleştirici), `gif.js` (bağımsız GIF89a/LZW kodlayıcı,
  median cut), `exporters.js`.
- Ortak parçalar: `src/components/ModeSelector.vue`, `src/css/tool-page.css`, `src/utils/ascii/themes.js`.
- `bench/motion-bench.mjs`, `bench/gif-check.mjs` (GIF çıktısı sharp ile çözülüp piksel piksel doğrulanır), `bench/motion-results.json`.

### Değişti
- Mod seçicinin ikinci satırı: **A# ASCII** ve **▶ MOTION** yan yana (siyah-beyaz, renkli, ASCII ve MOTION sayfalarında).
  Satır kırılması artık dar kenar çubuğunda da garanti (önceden dar genişlikte düğmeler ilk satıra sıkışabiliyordu).
- ASCII sayfası ortak mod seçici, yerleşim CSS'i ve temaları kullanıyor (davranış aynı; kopya CSS kaldırıldı).
- `src/utils/ascii/render.js`: renk boyama `tintByCells` olarak ayrıldı; geçici canvas'lar kareler arasında yeniden kullanılıyor.
- `src/utils/ascii/converter.js`: `toInk` dışa açıldı.

### Doğrulama
- Siyah-beyaz sayfanın açılış canvas'ı hâlâ canlı siteyle aynı (hash 3120060236, geliştirme ve üretim derlemesinde).
- Üretim derlemesi başarılı; dört sayfa arasında geçişler konsol hatası olmadan çalışıyor.

## 0.2.0 — 2026-12-05

### Eklendi
- **ASCII aracı** (`#/ascii`): ton, şekil ve ikili mozaik (çeyrek blok, yarım blok, braille) stilleri;
  Floyd–Steinberg, Atkinson, Bayer titreme; parlaklık/kontrast/gamma/kenar; 6 renk teması ve tam renk;
  TXT, panoya kopyalama, HTML, SVG, PNG dışa aktarma. Ayrıntı: FEATURES.md.
- Bağımsız motor: `src/utils/ascii/` (charsets, glyphAtlas, sampler, converter, render), `src/utils/download.js`.
- Mod seçicide **A# ASCII** düğmesi (siyah-beyaz ve renkli sayfalar), `/ascii` rotası.
- `bench/ascii-bench.mjs` ve `bench/atlas.json`: ölçüm betiği (BENCHMARKS.md).
- Belgeler: REFERENCES.md, FEATURES.md, BENCHMARKS.md, THIRD_PARTY_NOTICES.md, CHANGELOG.md.

### Değişti
- Mod seçici iki satıra çıktı: mevcut BLACK/WHITE ve COLOR düğmeleri aynı boyutta kaldı, ASCII ikinci satırda.

### Doğrulama
- Siyah-beyaz sayfanın açılış canvas'ı canlı siteyle hâlâ piksel piksel aynı (hash 3120060236).
- Üretim derlemesi başarılı; `/`, `/color` ve `/ascii` sayfaları konsol hatası olmadan çalışıyor.

## 0.1.0 — 2026-12-05

- Kaynak kod yayındaki derlenmiş dosyalardan kurtarıldı (RECOVERY.md).
- PeekMarket adı ve logosu; favicon seti.
- Yerel mock API (`server/api.mjs`), yerel giriş (`AUTH_MODE`), `.env` yapılandırması; sabit adresler ve gömülü geri bildirim belirteci kaldırıldı.
- `start.cmd`, `scripts/serve-dist.mjs`, `scripts/make-icons.mjs`.
