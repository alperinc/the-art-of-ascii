// ASCII conversion core. Pure functions: no DOM access, so the same code can run in a worker
// or in Node (benchmarks).
//
// Three matching strategies share one "ink" pipeline (tone adjust → polarity → dithering):
//   tone   – each cell gets the glyph whose *measured* density is nearest the cell's ink level
//   shape  – each cell's sx×sy ink pattern is matched against glyph signatures (least squares)
//   binary – sub-cell mosaics (quadrants, half blocks, braille): one bit per sub-cell
// Error diffusion carries the real quantisation error (target − chosen glyph density), so
// dithering works with uneven glyph palettes too.

const KERNELS = {
  // [dx, dy, weight] — Floyd–Steinberg (1976) and Atkinson (Apple, 1980s), both public domain
  fs: { taps: [[1, 0, 7], [-1, 1, 3], [0, 1, 5], [1, 1, 1]], div: 16 },
  atkinson: { taps: [[1, 0, 1], [2, 0, 1], [-1, 1, 1], [0, 1, 1], [1, 1, 1], [0, 2, 1]], div: 8 },
};

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);

/** Tone curve: gamma, then contrast around mid-grey, then brightness offset. */
function makeAdjust({ brightness = 0, contrast = 1, gamma = 1 }) {
  const lut = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) {
    let t = Math.pow(i / 1023, gamma);
    t = (t - 0.5) * contrast + 0.5 + brightness;
    lut[i] = t < 0 ? 0 : t > 1 ? 1 : t;
  }
  return (t) => lut[(t * 1023 + 0.5) | 0];
}

/** Converts sampled tone (1 = white) to ink (1 = full glyph) on the given background. */
export function toInk(tone, opts) {
  const adjust = makeAdjust(opts);
  const ink = new Float32Array(tone.length);
  const darkBackground = Boolean(opts.darkBackground) !== Boolean(opts.invert); // light glyphs on dark paper
  for (let i = 0; i < tone.length; i++) {
    const t = adjust(tone[i]);
    ink[i] = darkBackground ? t : 1 - t;
  }
  return ink;
}

/** Spreads `err` from (x, y) to unvisited neighbours. `dir` = -1 on serpentine right-to-left rows. */
function spread(buf, w, h, x, y, err, kernel, dir) {
  for (const [dx, dy, wgt] of kernel.taps) {
    const nx = x + dx * dir;
    const ny = y + dy;
    if (nx >= 0 && nx < w && ny < h) buf[ny * w + nx] += (err * wgt) / kernel.div;
  }
}

/** Glyph index whose normalised density is nearest, for 1024 ink levels. */
function buildToneTable(density) {
  let min = Infinity;
  let max = -Infinity;
  for (const d of density) {
    if (d < min) min = d;
    if (d > max) max = d;
  }
  const span = max - min || 1;
  const levels = Float32Array.from(density, (d) => (d - min) / span);
  const order = [...levels.keys()].sort((a, b) => levels[a] - levels[b]);
  const table = new Uint16Array(1024);
  let k = 0;
  for (let i = 0; i < 1024; i++) {
    const v = i / 1023;
    while (k + 1 < order.length && Math.abs(levels[order[k + 1]] - v) <= Math.abs(levels[order[k]] - v)) k++;
    table[i] = order[k];
  }
  // mean gap between consecutive levels: amplitude for ordered dithering
  const step = order.length > 1 ? 1 / (order.length - 1) : 1;
  return { table, levels, step };
}

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function convertTone(sample, atlas, opts) {
  const { cols, rows } = sample;
  const ink = toInk(sample.tone, opts);
  const { table, levels, step } = buildToneTable(atlas.density);
  const out = new Uint16Array(cols * rows);
  const kernel = KERNELS[opts.dither];
  for (let y = 0; y < rows; y++) {
    const dir = kernel && y & 1 ? -1 : 1;
    for (let i = 0; i < cols; i++) {
      const x = dir === 1 ? i : cols - 1 - i;
      const idx = y * cols + x;
      let v = ink[idx];
      if (opts.dither === "bayer") v += BAYER4[(y & 3) * 4 + (x & 3)] * step;
      const g = table[(clamp01(v) * 1023 + 0.5) | 0];
      out[idx] = g;
      if (kernel) spread(ink, cols, rows, x, y, v - levels[g], kernel, dir);
    }
  }
  return out;
}

function convertShape(sample, atlas, opts) {
  const { cols, rows, sx, sy } = sample;
  const dims = sx * sy;
  const W = cols * sx;
  const ink = toInk(sample.tone, opts);
  const n = atlas.chars.length;

  // Scale signatures so the densest glyph reads as full ink. Values are not clipped: clipping
  // would make every dense glyph look identical (all ones) and solid areas turn into noise.
  let maxDensity = 0;
  for (const d of atlas.density) if (d > maxDensity) maxDensity = d;
  const scale = maxDensity > 0 ? 1 / maxDensity : 1;
  const sig = Float32Array.from(atlas.signature, (v) => v * scale);
  const mean = Float32Array.from(atlas.density, (d) => d * scale);

  const edge = opts.edge ?? 1.5;
  // Distance = shapeWeight · Σ(target − glyph)² + dims · (target mean − glyph mean)².
  // Pure least squares cannot tell texture from structure: on flat mid-grey it picks glyphs with
  // ink in a few sub-cells (e.g. '"'). The shape term is therefore weighted by the cell's own
  // contrast: flat cells are decided by tone (shape only breaks ties), edges by shape.
  const FLAT_VARIANCE = 0.02; // variance at which shape gets full weight
  const MIN_SHAPE = 0.05;
  const kernel = KERNELS[opts.dither];
  const carry = new Float32Array(cols * rows); // diffused error, applied to the cell mean
  const target = new Float32Array(dims);
  const cache = new Map(); // quantised pattern → glyph (natural images repeat patterns a lot)
  const out = new Uint16Array(cols * rows);

  for (let y = 0; y < rows; y++) {
    const dir = kernel && y & 1 ? -1 : 1;
    for (let i = 0; i < cols; i++) {
      const x = dir === 1 ? i : cols - 1 - i;
      const idx = y * cols + x;
      let m = 0;
      for (let cy = 0; cy < sy; cy++)
        for (let cx = 0; cx < sx; cx++) m += target[cy * sx + cx] = ink[(y * sy + cy) * W + x * sx + cx];
      m /= dims;
      const bias = carry[idx] + (opts.dither === "bayer" ? BAYER4[(y & 3) * 4 + (x & 3)] * 0.25 : 0);
      // contrast around the cell mean sharpens edges inside the cell
      let key = 0;
      let tm = 0;
      for (let k = 0; k < dims; k++) {
        const v = clamp01(m + (target[k] - m) * edge + bias);
        target[k] = v;
        tm += v;
        key = key * 16 + ((v * 15 + 0.5) | 0);
      }
      tm /= dims;
      let variance = 0;
      for (let k = 0; k < dims; k++) variance += (target[k] - tm) * (target[k] - tm);
      variance /= dims;
      const shapeWeight = Math.min(1, MIN_SHAPE + variance / FLAT_VARIANCE);
      let best = cache.get(key);
      if (best === undefined) {
        let bestDist = Infinity;
        best = 0;
        for (let g = 0; g < n; g++) {
          const dm = tm - mean[g];
          let dist = dims * dm * dm;
          const o = g * dims;
          for (let k = 0; k < dims && dist < bestDist; k++) {
            const d = target[k] - sig[o + k];
            dist += shapeWeight * d * d;
          }
          if (dist < bestDist) {
            bestDist = dist;
            best = g;
          }
        }
        cache.set(key, best);
      }
      out[idx] = best;
      if (kernel) {
        let t = 0;
        for (let k = 0; k < dims; k++) t += target[k];
        spread(carry, cols, rows, x, y, t / dims - mean[best], kernel, dir);
      }
    }
  }
  return out;
}

function convertBinary(sample, style, opts) {
  const { cols, rows, sx, sy } = sample;
  const W = cols * sx;
  const H = rows * sy;
  const ink = toInk(sample.tone, opts);
  const kernel = KERNELS[opts.dither];
  const bits = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    const dir = kernel && y & 1 ? -1 : 1;
    for (let i = 0; i < W; i++) {
      const x = dir === 1 ? i : W - 1 - i;
      const p = y * W + x;
      const threshold = opts.dither === "bayer" ? 0.5 + BAYER4[(y & 3) * 4 + (x & 3)] : 0.5;
      const on = ink[p] >= threshold ? 1 : 0;
      bits[p] = on;
      if (kernel) spread(ink, W, H, x, y, ink[p] - on, kernel, dir);
    }
  }
  const out = new Uint16Array(cols * rows);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let mask = 0;
      for (let cy = 0; cy < sy; cy++)
        for (let cx = 0; cx < sx; cx++) if (bits[(y * sy + cy) * W + x * sx + cx]) mask |= 1 << (cy * sx + cx);
      out[y * cols + x] = mask;
    }
  }
  return out;
}

/**
 * @param sample  result of sampleImage()
 * @param style   entry of STYLES (kind tone|shape|binary)
 * @param atlas   result of buildGlyphAtlas() (tone/shape kinds)
 * @param opts    { dither:'none'|'fs'|'atkinson'|'bayer', brightness, contrast, gamma, edge,
 *                  invert, darkBackground }
 * @returns {{cols,rows,alphabet:string[],glyphs:Uint16Array,rgb:Uint8ClampedArray,lines:string[]}}
 */
export function convertToAscii(sample, style, atlas, opts) {
  let glyphs;
  let alphabet;
  if (style.kind === "binary") {
    glyphs = convertBinary(sample, style, opts);
    alphabet = style.glyphs;
  } else {
    glyphs = style.kind === "shape" ? convertShape(sample, atlas, opts) : convertTone(sample, atlas, opts);
    alphabet = atlas.chars;
  }
  const { cols, rows } = sample;
  const lines = new Array(rows);
  for (let y = 0; y < rows; y++) {
    let s = "";
    for (let x = 0; x < cols; x++) s += alphabet[glyphs[y * cols + x]];
    lines[y] = s;
  }
  return { cols, rows, alphabet, glyphs, rgb: sample.rgb, lines };
}
