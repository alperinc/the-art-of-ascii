// PeekMarket TYPE: big lettering made of characters.
//
// Text is drawn with a real font on a canvas whose pixels map onto character cells
// (cell height = ROW_PX pixels, width from the measured monospace cell aspect), then turned into
// characters: solid / outline / shadow fill each covered cell with one character; the block and
// braille styles and the shape style reuse the ASCII engine for finer detail per cell.
// No FIGlet fonts are used: any installed font works.

import { STYLES, SHAPE_GRID, uniqueChars } from "./ascii/charsets.js";
import { buildGlyphAtlas, measureCell } from "./ascii/glyphAtlas.js";
import { sampleImage } from "./ascii/sampler.js";
import { convertToAscii } from "./ascii/converter.js";
import { blankGrid, gridFromResult, LINE_SETS } from "./grid.js";

export const TYPE_FONTS = {
  grotesk: { label: "Grotesk", family: '"Space Grotesk", Arial, sans-serif' },
  sans: { label: "Sans", family: "Arial, Helvetica, sans-serif" },
  serif: { label: "Serif", family: 'Georgia, "Times New Roman", serif' },
  mono: { label: "Mono", family: 'ui-monospace, Consolas, "Courier New", monospace' },
  poster: { label: "Poster", family: 'Impact, "Arial Black", Haettenschweiler, sans-serif' },
  script: { label: "Script", family: '"Segoe Script", "Brush Script MT", "Comic Sans MS", cursive' },
};

export const TYPE_STYLES = {
  solid: { label: "Solid", fill: true },
  outline: { label: "Outline", fill: true },
  shadow: { label: "Shadow", fill: true },
  blocks: { label: "Half blocks ▀▄", engine: "half-blocks" },
  quadrants: { label: "Quadrants ▚", engine: "quadrants" },
  braille: { label: "Braille ⣿", engine: "braille" },
  shape: { label: "ASCII shape", engine: "ascii-shape" },
};

const ROW_PX = 16; // canvas pixels per character row

/** Draws the text black on white; returns { canvas, cols, rows }. */
function rasterize(lines, { family, bold, rowsPerLine, spacing, align }) {
  const cell = measureCell(100);
  const colPx = ROW_PX * (cell.cw / cell.ch);
  const weight = bold ? 700 : 400;
  const probe = document.createElement("canvas").getContext("2d");
  probe.font = `${weight} 100px ${family}`;
  const m = probe.measureText("ÅHgjpqy");
  const asc = m.actualBoundingBoxAscent || 80;
  const desc = m.actualBoundingBoxDescent || 20;
  const linePx = rowsPerLine * ROW_PX;
  const fontPx = (100 * linePx * 0.96) / (asc + desc);
  const font = `${weight} ${fontPx}px ${family}`;
  probe.font = font;
  const gap = spacing * colPx;
  const widths = lines.map((l) => Array.from(l).reduce((w, ch) => w + probe.measureText(ch).width + gap, 0) - (l ? gap : 0));
  const margin = colPx * 2;
  const W = Math.ceil(Math.max(colPx, ...widths) + margin * 2);
  const lineGap = ROW_PX; // one empty row between lines
  const H = Math.ceil(lines.length * linePx + Math.max(0, lines.length - 1) * lineGap + ROW_PX * 2);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#000";
  ctx.font = font;
  ctx.textBaseline = "alphabetic";
  const maxW = Math.max(...widths);
  lines.forEach((line, i) => {
    let x = margin + (align === "center" ? (maxW - widths[i]) / 2 : align === "right" ? maxW - widths[i] : 0);
    const y = ROW_PX + i * (linePx + lineGap) + linePx * 0.02 + (asc * fontPx) / 100;
    for (const ch of Array.from(line)) {
      ctx.fillText(ch, x, y);
      x += ctx.measureText(ch).width + gap;
    }
  });
  return { canvas, ctx, cols: Math.ceil(W / colPx), rows: Math.ceil(H / ROW_PX) };
}

/** Share of dark pixels in every cell. */
function coverage(ctx, W, H, cols, rows) {
  const data = ctx.getImageData(0, 0, W, H).data;
  const sum = new Float32Array(cols * rows);
  const cnt = new Float32Array(cols * rows);
  const cx = cols / W;
  const cy = rows / H;
  for (let y = 0; y < H; y++) {
    const row = Math.min(rows - 1, Math.floor(y * cy)) * cols;
    for (let x = 0; x < W; x++) {
      const i = row + Math.min(cols - 1, Math.floor(x * cx));
      sum[i] += 1 - data[(y * W + x) * 4] / 255;
      cnt[i]++;
    }
  }
  for (let i = 0; i < sum.length; i++) sum[i] /= cnt[i] || 1;
  return sum;
}

/** Removes empty border rows and columns. */
function trim(g) {
  let x0 = g.cols;
  let x1 = -1;
  let y0 = g.rows;
  let y1 = -1;
  for (let y = 0; y < g.rows; y++)
    for (let x = 0; x < g.cols; x++)
      if (g.chars[y * g.cols + x] !== " " && g.chars[y * g.cols + x] !== "⠀") {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < 0) return blankGrid(1, 1);
  return crop(g, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
}

function crop(g, x0, y0, cols, rows) {
  const out = blankGrid(cols, rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) out.chars[y * cols + x] = g.chars[(y + y0) * g.cols + x + x0];
  return out;
}

/** Grid enlarged by `l, t, r, b` empty cells. */
function pad(g, l, t, r, b) {
  const out = blankGrid(g.cols + l + r, g.rows + t + b);
  for (let y = 0; y < g.rows; y++) for (let x = 0; x < g.cols; x++) out.chars[(y + t) * out.cols + x + l] = g.chars[y * g.cols + x];
  return out;
}

function frame(g, set) {
  const out = pad(g, 1, 1, 1, 1);
  const { cols, rows, chars } = out;
  for (let x = 1; x < cols - 1; x++) {
    chars[x] = set.h;
    chars[(rows - 1) * cols + x] = set.h;
  }
  for (let y = 1; y < rows - 1; y++) {
    chars[y * cols] = set.v;
    chars[y * cols + cols - 1] = set.v;
  }
  chars[0] = set.tl;
  chars[cols - 1] = set.tr;
  chars[(rows - 1) * cols] = set.bl;
  chars[rows * cols - 1] = set.br;
  return out;
}

/**
 * @param text  lines separated by \n
 * @param o     { fontKey, bold, rowsPerLine, spacing, align, style, fill, frameKey, padding }
 * @returns grid (src/utils/grid.js)
 */
export function letter(text, o) {
  const lines = (text || "").replace(/\r/g, "").split("\n");
  if (!lines.some((l) => l.trim())) return blankGrid(1, 1);
  const family = (TYPE_FONTS[o.fontKey] || TYPE_FONTS.grotesk).family;
  const { canvas, ctx, cols, rows } = rasterize(lines, { family, bold: o.bold, rowsPerLine: o.rowsPerLine, spacing: o.spacing, align: o.align });
  const style = TYPE_STYLES[o.style] || TYPE_STYLES.solid;
  let g;
  if (style.fill) {
    const cov = coverage(ctx, canvas.width, canvas.height, cols, rows);
    const on = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows && cov[y * cols + x] > 0.4;
    const fill = Array.from(o.fill || "#")[0] || "#";
    g = blankGrid(cols, rows);
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        if (!on(x, y)) continue;
        if (o.style === "outline" && on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1)) continue;
        g.chars[y * cols + x] = fill;
      }
    if (o.style === "shadow") {
      g = pad(trim(g), 0, 0, 1, 1);
      const src = g.chars.slice();
      for (let y = 1; y < g.rows; y++)
        for (let x = 1; x < g.cols; x++) {
          const i = y * g.cols + x;
          if (src[i] === " " && src[i - g.cols - 1] !== " ") g.chars[i] = "░";
        }
    }
  } else {
    const st = STYLES[style.engine];
    const sx = st.kind === "binary" ? st.sx : SHAPE_GRID.sx;
    const sy = st.kind === "binary" ? st.sy : SHAPE_GRID.sy;
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const sample = sampleImage(img, cols, rows, sx, sy);
    const atlas = st.kind === "binary" ? null : buildGlyphAtlas(uniqueChars(st.chars), { sx, sy });
    const result = convertToAscii(sample, st, atlas, { dither: "none", brightness: 0, contrast: 1, gamma: 1, edge: 1.5, invert: false, darkBackground: false });
    g = gridFromResult(result);
    g.rgb = null;
  }
  g = trim(g);
  const p = Math.max(0, Math.round(o.padding || 0));
  if (p) g = pad(g, p * 2, p, p * 2, p);
  const set = LINE_SETS[o.frameKey];
  if (set) g = frame(g, set);
  return g;
}
