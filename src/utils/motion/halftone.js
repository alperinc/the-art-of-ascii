// Halftone and pixel looks for square cells.
//
// Dots: one disc per cell whose INKED AREA equals the cell's ink level. On a regular grid the
// Voronoi cell of every dot centre is its own square, so for a uniform field the screen
// coverage is exactly area(disc ∩ cell). Discs keep growing past the inscribed circle (r > ½)
// until they cover the corners (r = √½), so full ink is reachable and mid tones are not
// compressed. Squares: side = √ink.
//
// Rasterisation (instead of tens of thousands of canvas arcs, which cost 40–85 ms per frame at
// 200 columns): for an integer cell size, one anti-aliased coverage tile per dot level is
// computed once (4×4 supersampling) and its real mean coverage is measured. Ink is mapped to
// the level whose MEASURED coverage is nearest, so the tone stays right even when tiny cells
// distort the ideal disc area. A frame is then a copy of tiles into one reused ImageData.
//
// Pixels: one on/off pixel per cell (from the binary converter), scaled up without smoothing.

import { scratchCanvas } from "../ascii/render.js";

const LEVELS = 96; // dot sizes per cell size
const SS = 4; // supersampling per axis when building tiles
const R_MAX = Math.SQRT1_2;

/** Area of a disc of radius r (cell side 1) centred in its cell, clipped to the cell. */
export function discCoverage(r) {
  if (r <= 0) return 0;
  if (r <= 0.5) return Math.PI * r * r;
  if (r >= R_MAX) return 1;
  const h = 0.5;
  const segment = r * r * Math.acos(h / r) - h * Math.sqrt(r * r - h * h);
  return Math.PI * r * r - 4 * segment;
}

/** Disc radius (cell side 1) whose clipped area is f, by bisection. */
export function discRadius(f) {
  if (f <= 0) return 0;
  if (f >= 1) return R_MAX;
  let lo = 0;
  let hi = R_MAX;
  for (let k = 0; k < 40; k++) {
    const mid = (lo + hi) / 2;
    if (discCoverage(mid) < f) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

const tileCache = new Map();
/**
 * Coverage tiles (0..255) for an s × s px cell, LEVELS per shape, plus a 1024-entry table from
 * ink to the level with the nearest measured coverage.
 */
export function dotTiles(s, shape) {
  const key = `${s}|${shape}`;
  let t = tileCache.get(key);
  if (t) return t;
  const n = s * s;
  const tiles = new Uint8Array(LEVELS * n);
  const measured = new Float64Array(LEVELS);
  const c = s / 2;
  for (let k = 1; k < LEVELS; k++) {
    const f = k / (LEVELS - 1);
    const half = shape === "square" ? (Math.sqrt(f) * s) / 2 : 0;
    const r = shape === "square" ? 0 : discRadius(f) * s;
    const r2 = r * r;
    let total = 0;
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        let hits = 0;
        for (let j = 0; j < SS; j++) {
          const py = y + (j + 0.5) / SS - c;
          for (let i = 0; i < SS; i++) {
            const px = x + (i + 0.5) / SS - c;
            if (shape === "square" ? Math.abs(px) <= half && Math.abs(py) <= half : px * px + py * py <= r2) hits++;
          }
        }
        const v = Math.round((hits * 255) / (SS * SS));
        tiles[k * n + y * s + x] = v;
        total += v;
      }
    }
    measured[k] = total / (n * 255);
  }
  // nearest measured level (exhaustive: on small cells the measured coverage is not monotone)
  const lut = new Uint8Array(1024);
  for (let i = 0; i < 1024; i++) {
    const want = i / 1023;
    let best = 0;
    for (let k = 1; k < LEVELS; k++) if (Math.abs(measured[k] - want) < Math.abs(measured[best] - want)) best = k;
    lut[i] = best;
  }
  t = { s, n, tiles, measured, lut };
  tileCache.set(key, t);
  return t;
}

const LITTLE_ENDIAN = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
const pack = (r, g, b) => (LITTLE_ENDIAN ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0);
const parseHex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

const imageCache = new Map();
function reusableImageData(ctx, w, h) {
  const key = `${w}x${h}`;
  let img = imageCache.get(key);
  if (!img) {
    if (imageCache.size > 4) imageCache.clear();
    img = ctx.createImageData(w, h);
    imageCache.set(key, img);
  }
  return img;
}

/**
 * Draws dots or squares on a canvas of round(cols·cell) × round(rows·cell) px.
 * Non-integer cell sizes are rasterised at the nearest integer size and resampled once.
 * @param ink   Float32Array cols × rows, 0..1 (from toInk: polarity and tone curve applied)
 * @param opts  { shape: "circle"|"square", cell, colorMode: "mono"|"color", fg, bg, rgb }
 */
export function renderHalftone(canvas, cols, rows, ink, { shape = "circle", cell = 8, colorMode = "mono", fg = "#000", bg = "#fff", rgb = null }) {
  const s = Math.max(1, Math.round(cell));
  const W = cols * s;
  const H = rows * s;
  const exact = Math.abs(cell - s) < 1e-3;
  const target = exact ? canvas : scratchCanvas("halftone-raster", W, H);
  if (exact) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = target.getContext("2d");
  const img = reusableImageData(ctx, W, H);
  const d32 = new Uint32Array(img.data.buffer);
  const { tiles, n, lut } = dotTiles(s, shape);
  const B = parseHex(bg);
  const bgPacked = pack(B[0], B[1], B[2]);
  const color = colorMode === "color" && rgb;
  let ramp = null;
  if (!color) {
    // 256 blends between background and ink colour
    const F = parseHex(fg);
    ramp = new Uint32Array(256);
    for (let a = 0; a < 256; a++) ramp[a] = pack(...[0, 1, 2].map((k) => Math.round(B[k] + ((F[k] - B[k]) * a) / 255)));
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ci = r * cols + c;
      const f = ink[ci];
      const lvl = lut[(f <= 0 ? 0 : f >= 1 ? 1023 : f * 1023 + 0.5) | 0];
      const origin = r * s * W + c * s;
      if (lvl === 0) {
        for (let y = 0; y < s; y++) d32.fill(bgPacked, origin + y * W, origin + y * W + s);
        continue;
      }
      const t0 = lvl * n;
      if (!color) {
        for (let y = 0; y < s; y++) {
          const row = origin + y * W;
          const tr = t0 + y * s;
          for (let x = 0; x < s; x++) d32[row + x] = ramp[tiles[tr + x]];
        }
        continue;
      }
      const cr = rgb[ci * 3];
      const cg = rgb[ci * 3 + 1];
      const cb = rgb[ci * 3 + 2];
      for (let y = 0; y < s; y++) {
        const row = origin + y * W;
        const tr = t0 + y * s;
        for (let x = 0; x < s; x++) {
          const a = tiles[tr + x];
          d32[row + x] = a === 0 ? bgPacked : pack(B[0] + (((cr - B[0]) * a) / 255) | 0, B[1] + (((cg - B[1]) * a) / 255) | 0, B[2] + (((cb - B[2]) * a) / 255) | 0);
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  if (!exact) {
    canvas.width = Math.max(1, Math.round(cols * cell));
    canvas.height = Math.max(1, Math.round(rows * cell));
    const out = canvas.getContext("2d");
    out.imageSmoothingEnabled = true;
    out.imageSmoothingQuality = "high";
    out.drawImage(target, 0, 0, canvas.width, canvas.height);
  }
  return canvas;
}

/**
 * One pixel per cell (bits: Uint16Array of 0/1 from the binary converter), scaled up with
 * nearest-neighbour sampling: a single putImageData + drawImage regardless of grid size.
 */
export function renderPixels(canvas, cols, rows, bits, { cell = 8, colorMode = "mono", fg = "#000", bg = "#fff", rgb = null }) {
  canvas.width = Math.max(1, Math.round(cols * cell));
  canvas.height = Math.max(1, Math.round(rows * cell));
  const ctx = canvas.getContext("2d");
  const small = scratchCanvas("pixel-grid", cols, rows);
  const sctx = small.getContext("2d");
  const img = reusableImageData(sctx, cols, rows);
  const d32 = new Uint32Array(img.data.buffer);
  const F = parseHex(fg);
  const B = parseHex(bg);
  const on = pack(F[0], F[1], F[2]);
  const off = pack(B[0], B[1], B[2]);
  const color = colorMode === "color" && rgb;
  for (let i = 0, n = cols * rows; i < n; i++) d32[i] = bits[i] ? (color ? pack(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]) : on) : off;
  sctx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(small, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/**
 * The picture itself (MOTION "Image · as is" look): one source pixel per cell, in its own colours.
 * Enlarged with nearest-neighbour sampling so dithered pixels stay sharp; reduced with smoothing
 * so fine dither patterns do not turn into moiré.
 * @param rgb  Uint8ClampedArray cols × rows × 3
 */
export function renderImage(canvas, cols, rows, rgb, { cell = 1 } = {}) {
  canvas.width = Math.max(1, Math.round(cols * cell));
  canvas.height = Math.max(1, Math.round(rows * cell));
  const ctx = canvas.getContext("2d");
  const small = scratchCanvas("image-grid", cols, rows);
  const sctx = small.getContext("2d");
  const img = reusableImageData(sctx, cols, rows);
  const d32 = new Uint32Array(img.data.buffer);
  for (let i = 0, n = cols * rows; i < n; i++) d32[i] = pack(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]);
  sctx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = cell < 1;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(small, 0, 0, canvas.width, canvas.height);
  return canvas;
}
