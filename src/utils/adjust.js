// PeekMarket ADJUST: tone, colour and framing of the upload before the other modes use it.
//
// Geometry (quarter turns, flips, aspect crop with zoom and pan) is done with drawImage; tone
// (levels, brightness, contrast, gamma) with one 256-entry lookup table per channel; colour
// (saturation, hue, warmth) with one 3×3 matrix plus offsets, all in a single pass over the pixels.

export const ADJUST_DEFAULTS = Object.freeze({
  brightness: 0, // -100..100
  contrast: 100, // 0..200 %
  gamma: 100, // 20..300 (100 = 1.0)
  black: 0, // 0..254 input black point
  white: 255, // 1..255 input white point
  saturation: 100, // 0..200 %
  hue: 0, // -180..180 degrees
  warmth: 0, // -100..100
  rotate: 0, // 0, 90, 180, 270
  flipH: false,
  flipV: false,
  aspect: "free",
  zoom: 100, // 100..400 %
  panX: 0, // -1..1
  panY: 0,
});

export const ASPECTS = {
  free: { label: "Original", ratio: 0 },
  "1:1": { label: "Square 1:1", ratio: 1 },
  "4:5": { label: "Portrait 4:5", ratio: 4 / 5 },
  "3:4": { label: "Portrait 3:4", ratio: 3 / 4 },
  "9:16": { label: "Story 9:16", ratio: 9 / 16 },
  "4:3": { label: "Landscape 4:3", ratio: 4 / 3 },
  "3:2": { label: "Landscape 3:2", ratio: 3 / 2 },
  "16:9": { label: "Wide 16:9", ratio: 16 / 9 },
};

export function isNeutral(s) {
  return Object.keys(ADJUST_DEFAULTS).every((k) => s[k] === ADJUST_DEFAULTS[k]);
}

function sizeOf(src) {
  return { w: src.naturalWidth || src.width, h: src.naturalHeight || src.height };
}

/** Crop rectangle in the turned image: { rw, rh, x, y, w, h }. */
export function cropRect(src, s) {
  const { w, h } = sizeOf(src);
  const turned = s.rotate === 90 || s.rotate === 270;
  const rw = turned ? h : w;
  const rh = turned ? w : h;
  const ratio = ASPECTS[s.aspect]?.ratio || rw / rh;
  let cw = rw;
  let ch = rw / ratio;
  if (ch > rh) {
    ch = rh;
    cw = rh * ratio;
  }
  const z = Math.max(1, s.zoom / 100);
  cw /= z;
  ch /= z;
  const x = (rw - cw) / 2 + (s.panX * (rw - cw)) / 2;
  const y = (rh - ch) / 2 + (s.panY * (rh - ch)) / 2;
  return { rw, rh, x, y, w: cw, h: ch };
}

function toneLut(s) {
  const lut = new Uint8ClampedArray(256);
  const b = s.black / 255;
  const wp = Math.max(b + 1 / 255, s.white / 255);
  const c = s.contrast / 100;
  const g = s.gamma / 100;
  const br = s.brightness / 200;
  for (let i = 0; i < 256; i++) {
    let v = (i / 255 - b) / (wp - b);
    v = Math.min(1, Math.max(0, v));
    v = Math.pow(v, 1 / g);
    v = (v - 0.5) * c + 0.5 + br;
    lut[i] = Math.round(Math.min(1, Math.max(0, v)) * 255);
  }
  return lut;
}

/** 3×3 colour matrix (row-major) for saturation and hue, as in the CSS filter definitions. */
function colorMatrix(s) {
  const sat = s.saturation / 100;
  const lr = 0.2126;
  const lg = 0.7152;
  const lb = 0.0722;
  const S = [lr + (1 - lr) * sat, lg - lg * sat, lb - lb * sat, lr - lr * sat, lg + (1 - lg) * sat, lb - lb * sat, lr - lr * sat, lg - lg * sat, lb + (1 - lb) * sat];
  const a = (s.hue * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const H = [
    0.213 + cos * 0.787 - sin * 0.213,
    0.715 - cos * 0.715 - sin * 0.715,
    0.072 - cos * 0.072 + sin * 0.928,
    0.213 - cos * 0.213 + sin * 0.143,
    0.715 + cos * 0.285 + sin * 0.14,
    0.072 - cos * 0.072 - sin * 0.283,
    0.213 - cos * 0.213 - sin * 0.787,
    0.715 - cos * 0.715 + sin * 0.715,
    0.072 + cos * 0.928 + sin * 0.072,
  ];
  const M = new Array(9);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) M[r * 3 + c] = H[r * 3] * S[c] + H[r * 3 + 1] * S[3 + c] + H[r * 3 + 2] * S[6 + c];
  return M;
}

/**
 * The adjusted image as a new canvas, at most `maxSide` pixels on its longer side.
 * `pixels: false` applies only the geometry (used for the before/after comparison).
 */
export function renderAdjusted(src, s, maxSide = 2400, { pixels = true } = {}) {
  const { w, h } = sizeOf(src);
  const r = cropRect(src, s);
  const k = Math.min(1, maxSide / Math.max(r.w, r.h));
  const out = document.createElement("canvas");
  out.width = Math.max(1, Math.round(r.w * k));
  out.height = Math.max(1, Math.round(r.h * k));
  const ctx = out.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.imageSmoothingQuality = "high";
  // output pixel = crop of the turned/flipped image, scaled by k
  ctx.save();
  ctx.scale(k, k);
  ctx.translate(-r.x, -r.y);
  ctx.translate(r.rw / 2, r.rh / 2);
  ctx.rotate((s.rotate * Math.PI) / 180);
  ctx.scale(s.flipH ? -1 : 1, s.flipV ? -1 : 1);
  ctx.drawImage(src, -w / 2, -h / 2, w, h);
  ctx.restore();
  if (!pixels) return out;

  const toneNeutral = s.brightness === 0 && s.contrast === 100 && s.gamma === 100 && s.black === 0 && s.white === 255;
  const colorNeutral = s.saturation === 100 && s.hue === 0 && s.warmth === 0;
  if (toneNeutral && colorNeutral) return out;
  const img = ctx.getImageData(0, 0, out.width, out.height);
  const d = img.data;
  const lut = toneLut(s);
  if (colorNeutral) {
    for (let i = 0; i < d.length; i += 4) {
      d[i] = lut[d[i]];
      d[i + 1] = lut[d[i + 1]];
      d[i + 2] = lut[d[i + 2]];
    }
  } else {
    const M = colorMatrix(s);
    const warm = (s.warmth / 100) * 30;
    for (let i = 0; i < d.length; i += 4) {
      const R = lut[d[i]];
      const G = lut[d[i + 1]];
      const B = lut[d[i + 2]];
      d[i] = M[0] * R + M[1] * G + M[2] * B + warm;
      d[i + 1] = M[3] * R + M[4] * G + M[5] * B + warm * 0.15;
      d[i + 2] = M[6] * R + M[7] * G + M[8] * B - warm;
    }
  }
  ctx.putImageData(img, 0, 0);
  return out;
}

/** Black and white points that clip 0.5 % of the pixels at each end (luminance histogram). */
export function autoLevels(src) {
  const { w, h } = sizeOf(src);
  const k = Math.min(1, 400 / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(src, 0, 0, c.width, c.height);
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  const hist = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 4) hist[Math.round(0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2])]++;
  const n = d.length / 4;
  const clip = n * 0.005;
  let black = 0;
  let acc = 0;
  while (black < 254 && (acc += hist[black]) < clip) black++;
  let white = 255;
  acc = 0;
  while (white > black + 1 && (acc += hist[white]) < clip) white--;
  return { black, white };
}
