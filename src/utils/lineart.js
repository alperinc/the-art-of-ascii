// PeekMarket LINE: line art made of - | / \ characters, from the edges of an image.
//
// Independent implementation. The image is drawn at 4 × 7 pixels per character cell (about
// square pixels for a monospace cell), blurred (DETAIL), and its gradient is taken with a Sobel
// filter. Per cell, the structure tensor (sums of gx², gy², gx·gy) gives the dominant edge
// direction even where gradients point both ways across a thin line; its strength ranks the cells.
// The strongest LINES % of the cells get the character of their edge direction; thinning keeps only
// cells that are at least as strong as both neighbours across the edge. Optional tone shading fills
// the remaining cells.

import { blankGrid } from "./grid.js";

export const LINE_CHARSETS = {
  ascii: { label: "ASCII - | / \\", h: "-", low: "_", v: "|", up: "/", down: "\\" },
  box: { label: "Box ─ │ ╱ ╲", h: "─", low: "▁", v: "│", up: "╱", down: "╲" },
  dots: { label: "Dots · :", h: "·", low: ".", v: ":", up: "·", down: "·" },
};

export const SHADING = {
  none: { label: "None", ramp: " " },
  light: { label: "Light", ramp: " .:" },
  full: { label: "Full", ramp: " .:-=+*#%@" },
};

const CW = 4; // work pixels per cell, horizontally
const CH = 7; // and vertically

function boxBlur(src, w, h, r) {
  if (r < 1) return src;
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  const k = 1 / (2 * r + 1);
  for (let y = 0; y < h; y++) {
    let acc = 0;
    const row = y * w;
    for (let x = -r; x <= r; x++) acc += src[row + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) {
      tmp[row + x] = acc * k;
      acc += src[row + Math.min(w - 1, x + r + 1)] - src[row + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let acc = 0;
    for (let y = -r; y <= r; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = acc * k;
      acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
    }
  }
  return out;
}

/**
 * @param source  image element or canvas
 * @param o       { cols, rows, detail 0..4, amount 1..60 (% of cells), thin, charset, shading, darkBackground }
 * @returns grid with per-cell colours (src/utils/grid.js)
 */
export function lineArt(source, o) {
  const { cols, rows } = o;
  const W = cols * CW;
  const H = rows * CH;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, W, H);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, W, H);
  const px = ctx.getImageData(0, 0, W, H).data;
  let lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) lum[i] = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
  const r = Math.round(o.detail);
  if (r > 0) lum = boxBlur(boxBlur(lum, W, H, r), W, H, r); // two box passes ≈ gaussian

  const n = cols * rows;
  const jxx = new Float32Array(n);
  const jyy = new Float32Array(n);
  const jxy = new Float32Array(n);
  const mag = new Float32Array(n);
  const my = new Float32Array(n); // magnitude-weighted vertical position inside the cell
  const tone = new Float32Array(n);
  const rgb = new Uint8ClampedArray(n * 3);
  const csum = new Float32Array(n * 3);
  for (let y = 0; y < H; y++) {
    const cy = (y / CH) | 0;
    const fy = (y % CH) / (CH - 1);
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const cell = cy * cols + ((x / CW) | 0);
      tone[cell] += lum[i];
      csum[cell * 3] += px[i * 4];
      csum[cell * 3 + 1] += px[i * 4 + 1];
      csum[cell * 3 + 2] += px[i * 4 + 2];
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) continue;
      const a = lum[i - W - 1];
      const b = lum[i - W];
      const cc = lum[i - W + 1];
      const d = lum[i - 1];
      const f = lum[i + 1];
      const g = lum[i + W - 1];
      const h = lum[i + W];
      const k = lum[i + W + 1];
      const gx = cc + 2 * f + k - a - 2 * d - g;
      const gy = g + 2 * h + k - a - 2 * b - cc;
      const m = Math.hypot(gx, gy);
      jxx[cell] += gx * gx;
      jyy[cell] += gy * gy;
      jxy[cell] += gx * gy;
      mag[cell] += m;
      my[cell] += m * fy;
    }
  }
  const per = CW * CH;
  const strength = new Float32Array(n);
  const theta = new Float32Array(n); // gradient direction, radians
  for (let i = 0; i < n; i++) {
    tone[i] /= per;
    rgb[i * 3] = csum[i * 3] / per;
    rgb[i * 3 + 1] = csum[i * 3 + 1] / per;
    rgb[i * 3 + 2] = csum[i * 3 + 2] / per;
    // coherent strength: largest eigenvalue of the structure tensor
    const tr = jxx[i] + jyy[i];
    const det = Math.sqrt((jxx[i] - jyy[i]) ** 2 + 4 * jxy[i] ** 2);
    strength[i] = Math.sqrt(Math.max(0, (tr + det) / 2)) / per;
    theta[i] = 0.5 * Math.atan2(2 * jxy[i], jxx[i] - jyy[i]);
  }

  // thinning across the edge
  const keep = new Uint8Array(n).fill(1);
  if (o.thin) {
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        const dx = Math.round(Math.cos(theta[i]));
        const dy = Math.round(Math.sin(theta[i]));
        const s = strength[i];
        const a = x + dx >= 0 && x + dx < cols && y + dy >= 0 && y + dy < rows ? strength[(y + dy) * cols + x + dx] : 0;
        const b = x - dx >= 0 && x - dx < cols && y - dy >= 0 && y - dy < rows ? strength[(y - dy) * cols + x - dx] : 0;
        if (s < a || s < b) keep[i] = 0;
      }
  }
  const sorted = Float32Array.from(strength).sort().reverse();
  const thr = Math.max(0.02, sorted[Math.min(n - 1, Math.floor((n * o.amount) / 100))]);

  const set = LINE_CHARSETS[o.charset] || LINE_CHARSETS.ascii;
  const ramp = Array.from((SHADING[o.shading] || SHADING.none).ramp);
  const grid = blankGrid(cols, rows);
  grid.rgb = rgb;
  for (let i = 0; i < n; i++) {
    if (keep[i] && strength[i] >= thr) {
      // edge direction = gradient direction + 90°, in degrees 0..180 with y pointing down
      const phi = ((((theta[i] * 180) / Math.PI + 90) % 180) + 180) % 180;
      let ch;
      if (phi < 22.5 || phi >= 157.5) ch = mag[i] && my[i] / mag[i] > 0.66 ? set.low : set.h;
      else if (phi < 67.5) ch = set.down;
      else if (phi < 112.5) ch = set.v;
      else ch = set.up;
      grid.chars[i] = ch;
    } else if (ramp.length > 1) {
      const ink = o.darkBackground ? tone[i] : 1 - tone[i];
      const level = Math.round(Math.pow(Math.max(0, ink), 1.3) * (ramp.length - 1));
      grid.chars[i] = ramp[level];
    }
  }
  return grid;
}
