// Helper kısa yollar
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

// Harici kütüphane adresleri (CDN)
const GIFUCT_ESM = 'https://cdn.jsdelivr.net/npm/gifuct-js@2.1.2/+esm';
const GIFJS_WORKER = 'https://cdn.jsdelivr.net/npm/gif.js.optimized@1.0.1/dist/gif.worker.js';

class QRCodeGenerator {
    constructor() {
        this.qr = null;
        this.qrSize = 400;
        this.qrType = "url";
        this.selectedLogo = "";

        // GIF durumu
        this.gifFrames = null;       // [{ bitmap, delay }] birleştirilmiş kareler
        this.gifName = null;
        this.gifAnimTimer = null;
        this.currentQrBitmap = null; // en güncel QR görüntüsü (animasyon/encode için)
        this._gifuct = null;
        this._gifWorkerUrl = null;

        this.isGenerating = false;
        this.init();
    }

    init() {
        this.createQRCode();
        this.renderTypeFields();      // seçili tipin alanlarını bas
        this.setupEventListeners();
        // İlk açılışta placeholder göster
        this.showPlaceholder();
    }

    showPlaceholder() {
        this.stopGifAnimation();
        const placeholder = $('#qr-placeholder');
        const canvas = $('#preview-canvas');

        if (placeholder && canvas) {
            placeholder.style.display = 'block';
            placeholder.style.opacity = '0.85';
            canvas.style.display = 'none';
            canvas.style.opacity = '0';
        }
    }

    hidePlaceholder() {
        const placeholder = $('#qr-placeholder');
        const canvas = $('#preview-canvas');

        if (placeholder && canvas) {
            // Placeholder anında gizle
            placeholder.style.opacity = '0';
            placeholder.style.display = 'none';

            // Canvas'ı göster
            canvas.style.display = 'block';
            // Küçük gecikme ile opacity'yi artır (smooth geçiş)
            setTimeout(() => {
                canvas.style.opacity = '1';
            }, 50);
        }
    }

    createQRCode() {
        this.qrSize = parseInt($('#opt-size').value, 10);

        this.qr = new QRCodeStyling({
            width: this.qrSize,
            height: this.qrSize,
            type: "canvas",
            data: "https://sanalorman.com",
            margin: 0,
            qrOptions: { errorCorrectionLevel: ($('#opt-ec') && $('#opt-ec').value) || "Q" },
            backgroundOptions: { color: $('#opt-bg-color').value || "#f9e4ce" },
            dotsOptions: { color: $('#opt-color').value, type: "square" },
            cornersSquareOptions: { color: $('#opt-color').value, type: "extra-rounded" },
            cornersDotOptions: { color: $('#opt-color').value },
            imageOptions: { margin: 2, hideBackgroundDots: true, imageSize: 0.3 }
        });
    }

    setupEventListeners() {
        // Veri tipi butonları
        $$('.qr-type-btn').forEach(btn =>
            btn.addEventListener('click', () => this.setType(btn.dataset.type))
        );

        // Dinamik veri alanları (delegasyon) - içerik girildikçe güncelle
        const typeFields = $('#qr-type-fields');
        if (typeFields) {
            typeFields.addEventListener('input', () => this.onDataInput());
            typeFields.addEventListener('change', () => this.onDataInput());
        }

        // Tasarım seçenekleri - değişince önizlemeyi yenile
        const designIds = [
            '#opt-color', '#opt-color-text', '#opt-bg-color', '#opt-bg-color-text',
            '#opt-shape', '#opt-corner-shape', '#opt-size', '#opt-ec',
            '#opt-frame-text', '#opt-frame-size', '#opt-frame-radius'
        ];
        designIds.forEach(sel => {
            const el = $(sel);
            if (!el) return;
            el.addEventListener('input', () => this.autoUpdate());
            el.addEventListener('change', () => this.autoUpdate());
        });

        // Renk seçici <-> hex kutusu çift yönlü senkron
        this.setupColorSync();

        // Logo seçimi ve yükleme
        $$('.logo-btn').forEach(btn => btn.addEventListener('click', () => this.handleLogoSelect(btn)));

        const logoUpload = $('#logo-upload');
        if (logoUpload) {
            logoUpload.addEventListener('change', (e) => this.handleLogoUpload(e));
        }

        // GIF yükleme
        const gifUpload = $('#gif-upload');
        if (gifUpload) {
            gifUpload.addEventListener('change', (e) => this.handleGifUpload(e));
        }

        // GIF kaldırma
        const gifRemove = $('#btn-gif-remove');
        if (gifRemove) {
            gifRemove.addEventListener('click', () => this.removeGif());
        }

        // GIF indirme
        const btnGif = $('#btn-gif');
        if (btnGif) {
            btnGif.addEventListener('click', () => this.downloadGIF());
        }

        // QR oluştur butonu (opsiyonel)
        const btnGenerate = $('#btn-generate');
        if (btnGenerate) {
            btnGenerate.addEventListener('click', () => this.handleGenerateClick());
        }

        // İndir butonları
        const btnPng = $('#btn-png');
        const btnSvg = $('#btn-svg');

        if (btnPng) {
            btnPng.addEventListener('click', () => this.downloadPNG());
        }

        if (btnSvg) {
            btnSvg.addEventListener('click', () => this.downloadSVG());
        }
    }

    setupColorSync() {
        const pairs = [
            ['#opt-color', '#opt-color-text'],
            ['#opt-bg-color', '#opt-bg-color-text']
        ];
        pairs.forEach(([colorSel, textSel]) => {
            const colorEl = $(colorSel);
            const textEl = $(textSel);
            if (!colorEl || !textEl) return;

            // Renk seçici değişince hex kutusunu güncelle
            colorEl.addEventListener('input', () => { textEl.value = colorEl.value; });

            // Hex kutusuna yazınca renk seçiciyi güncelle
            textEl.addEventListener('input', () => {
                let v = textEl.value.trim();
                if (v && !v.startsWith('#')) v = '#' + v;
                if (/^#[0-9a-fA-F]{6}$/.test(v)) {
                    colorEl.value = v;
                    this.autoUpdate();
                }
            });
        });
    }

    autoUpdate() {
        // Eğer zaten güncelleme yapılıyorsa, bekle
        if (this.isGenerating) return;

        this.isGenerating = true;

        // Debounce için küçük bir gecikme
        clearTimeout(this.updateTimeout);
        this.updateTimeout = setTimeout(() => {
            this.updatePreview();
            this.isGenerating = false;
        }, 100);
    }

    handleLogoSelect(btn) {
        $$('.logo-btn').forEach(x => x.classList.remove('active'));
        btn.classList.add('active');
        this.selectedLogo = btn.dataset.logo || "";
        this.autoUpdate();
    }

    handleLogoUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            this.selectedLogo = ev.target.result;
            $$('.logo-btn').forEach(x => x.classList.remove('active'));
            this.autoUpdate();
        };
        reader.readAsDataURL(file);
    }

    // ---------- Veri tipleri (profesyonel QR) ----------

    setType(type) {
        if (!type || type === this.qrType) {
            // aynı tipe tıklansa bile alanları koru
            if (type) this.qrType = type;
        }
        this.qrType = type;
        $$('.qr-type-btn').forEach(b => b.classList.toggle('active', b.dataset.type === type));
        this.renderTypeFields(true);
        this.onDataInput();
    }

    renderTypeFields(focusFirst = false) {
        const box = $('#qr-type-fields');
        if (!box) return;
        box.innerHTML = this.fieldsHTML(this.qrType);
        if (focusFirst) {
            const first = box.querySelector('input, textarea, select');
            if (first) first.focus();
        }
    }

    fieldsHTML(type) {
        switch (type) {
            case 'url':
                return `
                    <div class="field">
                        <label>Web Adresi (URL)</label>
                        <input id="qt-url" type="url" placeholder="https://www.ornek.com" />
                    </div>`;
            case 'text':
                return `
                    <div class="field">
                        <label>Metin</label>
                        <textarea id="qt-text" rows="3" placeholder="Herhangi bir metin, not, mesaj…"></textarea>
                    </div>`;
            case 'wifi':
                return `
                    <div class="field">
                        <label>Ağ Adı (SSID)</label>
                        <input id="qt-wifi-ssid" type="text" placeholder="Ev_WiFi" />
                    </div>
                    <div class="grid-2">
                        <div class="field">
                            <label>Şifre</label>
                            <input id="qt-wifi-pass" type="text" placeholder="••••••••" />
                        </div>
                        <div class="field">
                            <label>Şifreleme</label>
                            <select id="qt-wifi-enc">
                                <option value="WPA" selected>WPA/WPA2</option>
                                <option value="WEP">WEP</option>
                                <option value="nopass">Şifresiz</option>
                            </select>
                        </div>
                    </div>
                    <label class="check-row"><input id="qt-wifi-hidden" type="checkbox" /> <span>Gizli ağ</span></label>`;
            case 'vcard':
                return `
                    <div class="grid-2">
                        <div class="field"><label>Ad Soyad</label><input id="qt-vc-name" type="text" placeholder="Ali Veli" /></div>
                        <div class="field"><label>Telefon</label><input id="qt-vc-tel" type="tel" placeholder="+90 5xx xxx xx xx" /></div>
                    </div>
                    <div class="grid-2">
                        <div class="field"><label>E-posta</label><input id="qt-vc-email" type="email" placeholder="ali@ornek.com" /></div>
                        <div class="field"><label>Şirket</label><input id="qt-vc-org" type="text" placeholder="Firma A.Ş." /></div>
                    </div>
                    <div class="grid-2">
                        <div class="field"><label>Ünvan</label><input id="qt-vc-title" type="text" placeholder="Satış Müdürü" /></div>
                        <div class="field"><label>Web Sitesi</label><input id="qt-vc-url" type="url" placeholder="https://ornek.com" /></div>
                    </div>`;
            case 'email':
                return `
                    <div class="field"><label>Alıcı</label><input id="qt-email-to" type="email" placeholder="ali@ornek.com" /></div>
                    <div class="field"><label>Konu</label><input id="qt-email-sub" type="text" placeholder="Merhaba" /></div>
                    <div class="field"><label>Mesaj</label><textarea id="qt-email-body" rows="3" placeholder="Mesaj metni…"></textarea></div>`;
            case 'sms':
                return `
                    <div class="field"><label>Telefon Numarası</label><input id="qt-sms-num" type="tel" placeholder="+90 5xx xxx xx xx" /></div>
                    <div class="field"><label>Mesaj</label><textarea id="qt-sms-msg" rows="2" placeholder="Mesaj metni…"></textarea></div>`;
            case 'tel':
                return `
                    <div class="field"><label>Telefon Numarası</label><input id="qt-tel-num" type="tel" placeholder="+90 5xx xxx xx xx" /></div>`;
            case 'whatsapp':
                return `
                    <div class="field"><label>WhatsApp Numarası (ülke koduyla)</label><input id="qt-wa-num" type="tel" placeholder="905xxxxxxxxx" /></div>
                    <div class="field"><label>Hazır Mesaj (opsiyonel)</label><textarea id="qt-wa-msg" rows="2" placeholder="Merhaba, …"></textarea></div>`;
            case 'geo':
                return `
                    <div class="grid-2">
                        <div class="field"><label>Enlem (Lat)</label><input id="qt-geo-lat" type="text" inputmode="decimal" placeholder="41.0082" /></div>
                        <div class="field"><label>Boylam (Lng)</label><input id="qt-geo-lng" type="text" inputmode="decimal" placeholder="28.9784" /></div>
                    </div>
                    <p class="hint">Google Haritalar’da bir noktaya sağ tıklayıp koordinatları kopyalayabilirsin.</p>`;
            default:
                return '';
        }
    }

    getData() {
        const v = (id) => { const el = $('#' + id); return el ? el.value.trim() : ''; };
        const enc = (s) => encodeURIComponent(s);

        switch (this.qrType) {
            case 'url': {
                let u = v('qt-url');
                if (!u) return '';
                if (!/^[a-zA-Z][\w+.-]*:/.test(u)) u = 'https://' + u;
                return u;
            }
            case 'text':
                return v('qt-text');
            case 'wifi': {
                const ssid = v('qt-wifi-ssid');
                if (!ssid) return '';
                const type = v('qt-wifi-enc') || 'WPA';
                const pass = v('qt-wifi-pass');
                const hidden = $('#qt-wifi-hidden') && $('#qt-wifi-hidden').checked;
                const esc = (x) => x.replace(/([\\;,:"])/g, '\\$1');
                const passPart = (type === 'nopass') ? '' : `P:${esc(pass)};`;
                return `WIFI:T:${type};S:${esc(ssid)};${passPart}${hidden ? 'H:true;' : ''};`;
            }
            case 'email': {
                const to = v('qt-email-to');
                if (!to) return '';
                const q = [];
                const sub = v('qt-email-sub'); if (sub) q.push('subject=' + enc(sub));
                const body = v('qt-email-body'); if (body) q.push('body=' + enc(body));
                return 'mailto:' + to + (q.length ? '?' + q.join('&') : '');
            }
            case 'sms': {
                const num = v('qt-sms-num');
                if (!num) return '';
                const msg = v('qt-sms-msg');
                return 'SMSTO:' + num + (msg ? ':' + msg : '');
            }
            case 'tel': {
                const num = v('qt-tel-num');
                return num ? 'tel:' + num : '';
            }
            case 'whatsapp': {
                const num = v('qt-wa-num').replace(/[^\d]/g, '');
                if (!num) return '';
                const msg = v('qt-wa-msg');
                return 'https://wa.me/' + num + (msg ? '?text=' + enc(msg) : '');
            }
            case 'geo': {
                const lat = v('qt-geo-lat');
                const lng = v('qt-geo-lng');
                if (!lat || !lng) return '';
                return `geo:${lat},${lng}`;
            }
            case 'vcard': {
                const name = v('qt-vc-name');
                const tel = v('qt-vc-tel');
                const email = v('qt-vc-email');
                if (!name && !tel && !email) return '';
                const org = v('qt-vc-org');
                const title = v('qt-vc-title');
                const url = v('qt-vc-url');
                const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
                if (name) { lines.push('N:' + name); lines.push('FN:' + name); }
                if (org) lines.push('ORG:' + org);
                if (title) lines.push('TITLE:' + title);
                if (tel) lines.push('TEL;TYPE=CELL:' + tel);
                if (email) lines.push('EMAIL:' + email);
                if (url) lines.push('URL:' + url);
                lines.push('END:VCARD');
                return lines.join('\n');
            }
            default:
                return '';
        }
    }

    onDataInput() {
        const data = this.getData();
        if (!data) {
            this.showPlaceholder();
        } else {
            this.hidePlaceholder();
            this.autoUpdate();
        }
    }

    // ---------- GIF: yükleme / çözümleme ----------

    async _getGifuct() {
        if (!this._gifuct) {
            this._gifuct = await import(GIFUCT_ESM);
        }
        return this._gifuct;
    }

    async handleGifUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        const label = $('#gif-upload-label span');
        const prevLabel = label ? label.textContent : '';
        if (label) label.textContent = 'Çözümleniyor…';

        try {
            const buf = await file.arrayBuffer();
            this.disposeGifFrames();
            this.gifFrames = await this.buildGifFrames(buf);
            this.gifName = file.name;

            // Arayüzü güncelle
            const info = $('#gif-info');
            const nameEl = $('#gif-name');
            const btnGif = $('#btn-gif');
            if (info) info.style.display = 'flex';
            if (nameEl) nameEl.textContent = file.name;
            if (btnGif) btnGif.style.display = 'flex';

            if (this.getData()) this.hidePlaceholder();
            this.autoUpdate();
        } catch (err) {
            console.error('GIF çözümleme hatası:', err);
            alert('GIF çözümlenemedi: ' + (err && err.message ? err.message : err));
        } finally {
            if (label) label.textContent = prevLabel || 'GIF Yükle';
        }
    }

    // GIF'i kare kare çöz, disposal'ı işleyip her kareyi tam boyutta birleştir.
    async buildGifFrames(arrayBuffer) {
        const { parseGIF, decompressFrames } = await this._getGifuct();
        const gif = parseGIF(arrayBuffer);
        const frames = decompressFrames(gif, true);

        const W = gif.lsd.width;
        const H = gif.lsd.height;

        const full = document.createElement('canvas');
        full.width = W; full.height = H;
        const fx = full.getContext('2d');

        const tmp = document.createElement('canvas');
        const tx = tmp.getContext('2d');

        // Belleği düşük tutmak için kareleri küçülterek sakla (logo ~0.3*qrSize)
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(W, H));
        const outW = Math.max(1, Math.round(W * scale));
        const outH = Math.max(1, Math.round(H * scale));

        const out = [];
        for (const f of frames) {
            tmp.width = f.dims.width;
            tmp.height = f.dims.height;
            tx.putImageData(new ImageData(f.patch, f.dims.width, f.dims.height), 0, 0);
            fx.drawImage(tmp, f.dims.left, f.dims.top);

            const bitmap = await createImageBitmap(full, {
                resizeWidth: outW,
                resizeHeight: outH,
                resizeQuality: 'high'
            });
            out.push({ bitmap, delay: (f.delay && f.delay > 0) ? f.delay : 100 });

            // disposalType 2 => bu kare alanını temizle
            if (f.disposalType === 2) {
                fx.clearRect(f.dims.left, f.dims.top, f.dims.width, f.dims.height);
            }
        }
        return out;
    }

    disposeGifFrames() {
        if (this.gifFrames) {
            this.gifFrames.forEach(f => { if (f.bitmap && f.bitmap.close) f.bitmap.close(); });
            this.gifFrames = null;
        }
    }

    removeGif() {
        this.stopGifAnimation();
        this.disposeGifFrames();
        this.gifName = null;

        const info = $('#gif-info');
        const btnGif = $('#btn-gif');
        const gifUpload = $('#gif-upload');
        if (info) info.style.display = 'none';
        if (btnGif) btnGif.style.display = 'none';
        if (gifUpload) gifUpload.value = '';

        this.autoUpdate();
    }

    // ---------- Önizleme ----------

    async updatePreview() {
        if (!this.qr) return;

        try {
            const data = this.getData();

            // İçerik boşsa zaten placeholder gösterilmiş olur, return
            if (!data) {
                return;
            }

            const options = {
                data: data,
                // GIF varken ortaya animasyon geleceği için QR logosunu boş bırak
                image: this.gifFrames ? null : (this.selectedLogo || null),
                width: this.qrSize,
                height: this.qrSize,
                margin: 8,
                qrOptions: { errorCorrectionLevel: ($('#opt-ec') && $('#opt-ec').value) || 'Q' },
                backgroundOptions: { color: $('#opt-bg-color').value },
                dotsOptions: {
                    color: $('#opt-color').value,
                    type: this.getShapeType($('#opt-shape').value)
                },
                cornersSquareOptions: {
                    color: $('#opt-color').value,
                    type: this.getCornerShapeType($('#opt-corner-shape').value)
                },
                cornersDotOptions: {
                    color: $('#opt-color').value,
                    type: this.getCornerShapeType($('#opt-corner-shape').value)
                },
                imageOptions: { margin: 2, hideBackgroundDots: true, imageSize: 0.3 }
            };

            await this.qr.update(options);

            const blob = await this.qr.getRawData("png");
            const qrBitmap = await createImageBitmap(blob);
            this.currentQrBitmap = qrBitmap;

            if (this.gifFrames) {
                this.startGifAnimation();
            } else {
                this.stopGifAnimation();
                this.drawStatic(qrBitmap);
            }

        } catch (error) {
            console.error('Preview update error:', error);
        }
    }

    getShapeType(shape) {
        return {
            "square": "square",
            "dots": "dots",
            "rounded": "rounded",
            "extra-rounded": "extra-rounded"
        }[shape] || "square";
    }

    getCornerShapeType(cornerShape) {
        return {
            "square": "square",
            "dot": "dot",
            "rounded": "rounded",
            "extra-rounded": "extra-rounded"
        }[cornerShape] || "extra-rounded";
    }

    getFrameGeometry() {
        const frameBarHeight = Math.round(this.qrSize * 0.18);
        return {
            frameBarHeight,
            width: this.qrSize,
            height: this.qrSize + frameBarHeight
        };
    }

    roundRectPath(ctx, x, y, w, h, r) {
        r = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }

    // QR + çerçeve + (opsiyonel) ortadaki GIF karesini verilen context'e çizer.
    composeFrame(ctx, geo, qrBitmap, gifBitmap) {
        const radius = parseInt($('#opt-frame-radius').value, 10);
        const text = $('#opt-frame-text').value || '';
        const fontSize = parseInt($('#opt-frame-size').value, 10);
        const frameColor = $('#opt-color').value;

        const width = geo.width;
        const height = geo.height;

        // Arka planı bar rengiyle boya
        ctx.fillStyle = frameColor;
        ctx.fillRect(0, 0, width, height);

        // Yuvarlak köşeli maske ile QR
        ctx.save();
        const inset = 0.5;
        this.roundRectPath(ctx, inset, inset, width - 2 * inset, height - 2 * inset, radius);
        ctx.clip();
        ctx.drawImage(qrBitmap, 0, 0, this.qrSize, this.qrSize);
        ctx.restore();

        // Alt bar
        const barY = this.qrSize - 1;
        ctx.fillStyle = frameColor;
        ctx.fillRect(0, barY, width, geo.frameBarHeight);

        // Alt yazı
        ctx.font = `bold ${fontSize}px Inter, Arial, sans-serif`;
        ctx.fillStyle = this.getContrastColor(frameColor);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, width / 2, barY + geo.frameBarHeight / 2);

        // Ortadaki animasyon karesi
        if (gifBitmap) {
            const box = Math.round(this.qrSize * 0.30);
            const cx = width / 2;
            const cy = this.qrSize / 2;
            const pad = Math.round(box * 0.14);

            // Okunabilirlik için arka plan rengiyle "delik" aç
            ctx.fillStyle = $('#opt-bg-color').value;
            this.roundRectPath(ctx, cx - box / 2 - pad, cy - box / 2 - pad, box + 2 * pad, box + 2 * pad, Math.round(box * 0.12));
            ctx.fill();

            // GIF karesini oranını koruyarak kutuya sığdır
            const iw = gifBitmap.width;
            const ih = gifBitmap.height;
            const s = Math.min(box / iw, box / ih);
            const dw = iw * s;
            const dh = ih * s;
            ctx.drawImage(gifBitmap, cx - dw / 2, cy - dh / 2, dw, dh);
        }
    }

    drawStatic(qrBitmap) {
        const canvas = $('#preview-canvas');
        if (!canvas) return;
        const geo = this.getFrameGeometry();
        canvas.width = geo.width;
        canvas.height = geo.height;
        this.composeFrame(canvas.getContext('2d'), geo, qrBitmap, null);
    }

    startGifAnimation() {
        this.stopGifAnimation();
        if (!this.gifFrames || !this.gifFrames.length || !this.currentQrBitmap) return;

        const canvas = $('#preview-canvas');
        if (!canvas) return;

        const geo = this.getFrameGeometry();
        canvas.width = geo.width;
        canvas.height = geo.height;
        const ctx = canvas.getContext('2d');

        let i = 0;
        const tick = () => {
            const fr = this.gifFrames[i];
            this.composeFrame(ctx, geo, this.currentQrBitmap, fr.bitmap);
            i = (i + 1) % this.gifFrames.length;
            this.gifAnimTimer = setTimeout(tick, fr.delay);
        };
        tick();
    }

    stopGifAnimation() {
        if (this.gifAnimTimer) {
            clearTimeout(this.gifAnimTimer);
            this.gifAnimTimer = null;
        }
    }

    getContrastColor(hexcolor) {
        const r = parseInt(hexcolor.substr(1, 2), 16);
        const g = parseInt(hexcolor.substr(3, 2), 16);
        const b = parseInt(hexcolor.substr(5, 2), 16);
        const brightness = (r * 299 + g * 587 + b * 114) / 1000;
        return brightness > 128 ? '#000000' : '#ffffff';
    }

    handleGenerateClick() {
        const data = this.getData();

        if (!data) {
            alert('Lütfen önce içerik girin.');
            return;
        }

        this.updatePreview();
        $('#preview-canvas').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // ---------- İndirme ----------

    downloadPNG() {
        const canvas = $('#preview-canvas');

        if (!this.getData()) {
            alert('Lütfen önce içerik girin.');
            return;
        }

        canvas.toBlob((blob) => {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'qrcode.png';
            a.click();
            URL.revokeObjectURL(a.href);
        }, 'image/png');
    }

    async downloadSVG() {
        if (!this.getData()) {
            alert('Lütfen önce içerik girin.');
            return;
        }

        try {
            const svgBlob = await this.qr.getRawData('svg');
            const downloadUrl = URL.createObjectURL(svgBlob);
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = 'qrcode.svg';
            a.click();
            URL.revokeObjectURL(downloadUrl);
        } catch (error) {
            console.error('SVG download error:', error);
            alert('SVG indirme sırasında bir hata oluştu.');
        }
    }

    // Gerçek animasyonlu GIF üretir (gif.js ile encode).
    async downloadGIF() {
        if (!this.getData()) {
            alert('Lütfen önce içerik girin.');
            return;
        }
        if (!this.gifFrames || !this.gifFrames.length) {
            alert('Önce bir GIF yükleyin.');
            return;
        }
        if (typeof GIF === 'undefined') {
            alert('GIF kütüphanesi yüklenemedi (internet bağlantısını kontrol edin).');
            return;
        }

        const btn = $('#btn-gif');
        const span = btn ? $('span', btn) : null;
        const prevText = span ? span.textContent : '';
        if (btn) btn.disabled = true;
        if (span) span.textContent = 'Hazırlanıyor…';

        try {
            if (!this.currentQrBitmap) {
                await this.updatePreview();
            }

            const geo = this.getFrameGeometry();

            // gif.js worker'ını CORS engeli olmadan yüklemek için blob URL üret
            if (!this._gifWorkerUrl) {
                const src = await fetch(GIFJS_WORKER).then(r => r.text());
                this._gifWorkerUrl = URL.createObjectURL(new Blob([src], { type: 'application/javascript' }));
            }

            const encoder = new GIF({
                workers: 2,
                quality: 10,
                width: geo.width,
                height: geo.height,
                workerScript: this._gifWorkerUrl
            });

            const tmp = document.createElement('canvas');
            tmp.width = geo.width;
            tmp.height = geo.height;
            const tctx = tmp.getContext('2d');

            for (const fr of this.gifFrames) {
                this.composeFrame(tctx, geo, this.currentQrBitmap, fr.bitmap);
                encoder.addFrame(tctx, { copy: true, delay: fr.delay });
            }

            if (span) span.textContent = 'Kodlanıyor…';

            const blob = await new Promise((resolve, reject) => {
                encoder.on('finished', resolve);
                encoder.on('abort', () => reject(new Error('İşlem iptal edildi')));
                encoder.render();
            });

            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'qrcode-animated.gif';
            a.click();
            URL.revokeObjectURL(a.href);
        } catch (err) {
            console.error('GIF indirme hatası:', err);
            alert('GIF oluşturulurken bir hata oluştu: ' + (err && err.message ? err.message : err));
        } finally {
            if (btn) btn.disabled = false;
            if (span) span.textContent = prevText || 'GIF İndir';
        }
    }
}

// Başlat
document.addEventListener('DOMContentLoaded', () => new QRCodeGenerator());
