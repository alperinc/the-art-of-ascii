# Üçüncü taraf bildirimleri

PeekMarket'in doğrudan kullandığı bileşenler. İncelenen ama kullanılmayan referans projeler
[REFERENCES.md](REFERENCES.md) dosyasındadır. Tam lisans metinleri `node_modules/<paket>/LICENSE`
içinde gelir.

## Çalışma zamanı (üretim paketine girer)

| Paket | Sürüm | Lisans | Telif |
|---|---|---|---|
| vue | 3.4.38 | MIT | © Evan You and contributors |
| vue-router | 4.4.3 | MIT | © Evan You, Eduardo San Martin Morote |
| vuex | 4.0.2 | MIT | © Evan You and contributors |
| quasar | 2.16.9 | MIT | © Razvan Stoenescu |
| @quasar/extras | 1.16.12 | MIT; içindeki Roboto ve Material Icons fontları Apache-2.0 | © Razvan Stoenescu; Google |
| axios | 1.7.7 | MIT | © Matt Zabriskie and contributors |
| firebase | 10.13.1 | Apache-2.0 | © Google LLC (yalnız `AUTH_MODE=firebase` ile pakete girer) |
| imagetracerjs | 1.2.6 | Unlicense (kamu malı) | András Jankovics |
| jszip | 3.10.1 | MIT veya GPL-3.0 (MIT seçildi) | © Stuart Knightley and contributors |
| file-saver | 2.0.5 | MIT | © Eli Grey |
| piexifjs | 1.0.6 | MIT | © hMatoba |

## Geliştirme araçları (üretim paketine girmez)

| Paket | Lisans | Not |
|---|---|---|
| @quasar/app-vite (Vite, esbuild, Rollup) | MIT | derleme |
| sass | MIT | derleme |
| autoprefixer, caniuse-lite | MIT, CC-BY-4.0 | derleme |
| sharp | Apache-2.0 | `npm run icons` ve benchmark; önceden derlenmiş libvips ikili dosyaları LGPL-3.0-or-later |

## Algoritmalar ve veriler (kod değil, bilgi)

- Floyd–Steinberg hata dağıtımı (R. W. Floyd, L. Steinberg, 1976), Atkinson titremesi (Bill Atkinson), Bayer sıralı titreme matrisi (B. E. Bayer, 1973). Yayımlanmış yöntemler; PeekMarket uygulaması bağımsızdır.
- "ASCII · tone" stilindeki 70 karakterlik dizi, Paul Bourke'ün "Character representation of grey scale images" sayfasındaki yaygın gri ton dizisidir. Sıra kullanılmaz, yoğunluklar çalışma anında ölçülür.
- Şekil tabanlı eşleme fikri: Alex Harri, "ASCII rendering" (https://alexharri.com/blog/ascii-rendering). Uygulama bağımsızdır (çalışma anında ölçülen 3×4 imza, uyarlanan ton/şekil ağırlığı).
- Braille ve blok karakterleri Unicode standardındandır (U+2800–U+28FF, U+2580–U+259F).
- MOTION: GIF89a dosya biçimi (CompuServe, 1990) ve LZW sıkıştırması (T. Welch, 1984; patent süresi doldu); kodlayıcıdaki
  5003'lük karma tablo düzeni klasik Unix `compress` yöntemidir. Median cut renk azaltma (P. Heckbert, 1982). İşaretli uzaklık
  alanında ışın yürütme (J. C. Hart, "sphere tracing", 1996). Plazma ve tünel efektleri demoscene'in yaygın yöntemleridir.
  Hepsi yayımlanmış yöntemlerdir; PeekMarket uygulaması bağımsızdır, kod kopyalanmadı ve yeni bağımlılık eklenmedi.
- Halftone ve "look" fikri için incelenen ascii-magic-art (MIT) projesinden kod alınmadı (REFERENCES.md).

## Yazı tipleri (Google Fonts üzerinden, `index.html`)

| Yazı tipi | Lisans | Not |
|---|---|---|
| Space Grotesk | SIL Open Font License 1.1 | © The Space Grotesk Project Authors |
| Inter | SIL Open Font License 1.1 | © The Inter Project Authors; v0.9.0 İsviçre stili |

## Logo

PeekMarket logosu (`branding/peekmarket-logo-source.png`) proje sahibine aittir.
