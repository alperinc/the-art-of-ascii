# Bağımlılıklar

Sürümler, yayındaki paketlerde bulunan sürüm dizeleri ve derleme çıktısı birebir tutana kadar yapılan
denemelerle belirlendi.

## Çalışma zamanı

| Paket | Sürüm | Nasıl belirlendi | Lisans |
|---|---|---|---|
| quasar | 2.16.9 | pakette sürüm dizesi | MIT |
| @quasar/extras | 1.16.12 | font dosya hash'leri / CSS birebir eşleşme | MIT (Roboto: Apache-2.0, Material Icons: Apache-2.0) |
| vue | 3.4.38 | pakette sürüm dizesi | MIT |
| vue-router | 4.4.3 | pakette sürüm dizesi | MIT |
| vuex | 4.0.2 | pakette sürüm dizesi | MIT |
| axios | 1.7.7 | pakette `VERSION` | MIT |
| firebase | 10.13.1 | SDK sürüm dizesi | Apache-2.0 |
| imagetracerjs | 1.2.6 | kütüphane içindeki sürüm | Unlicense (public domain) |
| jszip | 3.10.1 | kütüphane içindeki sürüm | MIT veya GPL-3.0 (çift) |
| file-saver | 2.0.5 | kod eşleşmesi | MIT |
| piexifjs | ^1.0.6 (paket içi sürüm "1.0.4") | kod eşleşmesi | MIT |

## Geliştirme

| Paket | Sürüm | Not | Lisans |
|---|---|---|---|
| @quasar/app-vite | ^1.11.0 | Vite 2.9.18 getirir | MIT |
| sass | 1.77.8 | daha yeni sürümler farklı CSS üretiyor | MIT |
| autoprefixer | ^10.4 | `.postcssrc.js` | MIT |
| sharp | 0.33.5 | yalnızca `npm run icons` (logo/favicon üretimi) | Apache-2.0 |
| caniuse-lite (override) | 1.0.30001651 | autoprefixer çıktısının orijinalle aynı olması için sabitlendi | CC-BY-4.0 |

Lisans metinleri `node_modules/<paket>/LICENSE` içinde gelir; üretim paketlerindeki lisans
yorumları (ör. `/*! ... */`) esbuild tarafından korunur.

## Kurtarma araçları (`recovery/tools/package.json`, projeye dahil değil)

@babel/parser, @babel/traverse, @babel/generator, @babel/types, prettier, postcss. Yalnızca geri derleme ve
doğrulama için kullanılır.

## Harici servisler

| Servis | Adres | Kullanım |
|---|---|---|
| Bitmap arka ucu (PHP) | `https://bitmap.designfamilymarket.com/server/` | `pricing.php`, `getusers.php`, `users.php` |
| Firebase Auth | proje yapılandırması `src/firebase.js` | Google ile giriş |
| Geri bildirim API | `https://yasyar.site/feedbacks/api_submit.php` | Feedback modalı |
| YouTube | GUIDES düğmesi | yeni sekmede video |
