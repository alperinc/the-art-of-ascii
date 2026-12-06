// PeekMarket character grid: the editable form of text art shared by DRAW, TYPE and LINE.
//
//   { cols, rows, chars: string[cols*rows], rgb: Uint8ClampedArray(cols*rows*3) | null }
//
// One string per cell (a single code point; " " is empty). `rgb` holds a colour per cell for the
// full-colour themes, or is null for single-colour art. Rendering and exports reuse the ASCII
// engine (src/utils/ascii/render.js) through gridToResult().

import { STYLES, SHAPE_GRID, uniqueChars } from "./ascii/charsets.js";
import { buildGlyphAtlas, measureCell } from "./ascii/glyphAtlas.js";
import { sampleImage, rowsFor } from "./ascii/sampler.js";
import { convertToAscii } from "./ascii/converter.js";
import { renderToCanvas } from "./ascii/render.js";
import { THEMES, isDark } from "./ascii/themes.js";

export function blankGrid(cols, rows) {
  return { cols, rows, chars: new Array(cols * rows).fill(" "), rgb: null };
}

export function cloneGrid(g) {
  return { cols: g.cols, rows: g.rows, chars: g.chars.slice(), rgb: g.rgb ? g.rgb.slice() : null };
}

/** Grid of an ASCII engine result ({cols, rows, alphabet, glyphs, rgb}). */
export function gridFromResult(r) {
  const n = r.cols * r.rows;
  const chars = new Array(n);
  for (let i = 0; i < n; i++) chars[i] = r.alphabet[r.glyphs[i]];
  return { cols: r.cols, rows: r.rows, chars, rgb: r.rgb ? Uint8ClampedArray.from(r.rgb) : null };
}

/** Grid from plain text lines (shorter lines are padded with spaces). */
export function gridFromLines(lines) {
  const rowsArr = lines.map((l) => Array.from(l));
  const cols = Math.max(1, ...rowsArr.map((r) => r.length));
  const g = blankGrid(cols, Math.max(1, rowsArr.length));
  rowsArr.forEach((r, y) => r.forEach((c, x) => (g.chars[y * cols + x] = c)));
  return g;
}

/** ASCII engine result of a grid, for renderToCanvas / toText / toHtml / toSvg. */
export function gridToResult(g, fallbackHex = "#000000") {
  const alphabet = uniqueChars(g.chars.join(""));
  if (!alphabet.length) alphabet.push(" ");
  const index = new Map(alphabet.map((c, i) => [c, i]));
  const n = g.cols * g.rows;
  const glyphs = new Uint16Array(n);
  for (let i = 0; i < n; i++) glyphs[i] = index.get(g.chars[i]) ?? index.get(" ") ?? 0;
  const lines = new Array(g.rows);
  for (let y = 0; y < g.rows; y++) lines[y] = g.chars.slice(y * g.cols, (y + 1) * g.cols).join("");
  return { cols: g.cols, rows: g.rows, alphabet, glyphs, rgb: g.rgb || solidRgb(n, fallbackHex), lines };
}

export function solidRgb(n, hex) {
  const v = parseInt(hex.slice(1), 16);
  const rgb = new Uint8ClampedArray(n * 3);
  for (let i = 0; i < n; i++) {
    rgb[i * 3] = v >> 16;
    rgb[i * 3 + 1] = (v >> 8) & 255;
    rgb[i * 3 + 2] = v & 255;
  }
  return rgb;
}

export function renderOptions(themeKey, fontSize) {
  const t = THEMES[themeKey] || THEMES.paper;
  return { fontSize, colorMode: t.color ? "color" : "mono", fg: t.fg, bg: t.bg };
}

/** Draws the grid on `canvas` (sized to the grid) and returns it. */
export function renderGrid(canvas, g, themeKey, fontSize) {
  const opts = renderOptions(themeKey, fontSize);
  return renderToCanvas(canvas, gridToResult(g, opts.fg), opts);
}

/** Text lines of the grid (trailing spaces kept, so columns stay aligned). */
export function gridLines(g) {
  const out = [];
  for (let y = 0; y < g.rows; y++) out.push(g.chars.slice(y * g.cols, (y + 1) * g.cols).join(""));
  return out;
}

/**
 * Chain hand-over of a grid. MOTION takes ASCII-style recipes ({image, settings}). A rendering of
 * the characters does not survive MOTION's re-conversion (strokes average to light tones and
 * shapes blur), so the grid is passed as a map of what MOTION's matcher measures:
 *  - "shape" (default): every cell is drawn as its glyph's measured ink in MOTION's 3 × 4 sub-cell
 *    grid, matched with the custom shape style over the drawing's own characters (edge 1.0, so the
 *    pattern is not sharpened). Glyphs of equal density but different shape (box corners, braille
 *    and quadrant patterns) stay apart.
 *  - "tone": one flat grey per cell at the glyph's normalised density, custom tone style.
 * gridRecipe() builds both, runs MOTION's own converter on each and keeps the one that gives back
 * more of the drawing's characters. Per-cell colour is not carried. `grid` lets DRAW keep the
 * drawing exactly.
 */
export function gridRecipe(g, themeKey) {
  const shape = mapRecipe(g, themeKey, "shape");
  if (shape.matched === g.cols * g.rows) return shape.recipe;
  const tone = mapRecipe(g, themeKey, "tone");
  return (tone.matched > shape.matched ? tone : shape).recipe;
}

/** One map kind: { recipe, matched } where matched = cells MOTION's still frame gets right. */
function mapRecipe(g, themeKey, kind) {
  let chars = ownChars(g);
  const shape = kind === "shape";
  const { sx, sy } = shape ? SHAPE_GRID : { sx: 1, sy: 1 };
  let alphabet = uniqueChars(chars);
  let atlas = buildGlyphAtlas(alphabet, { sx, sy });
  if (shape && overScale(atlas)) {
    // MOTION scales ink by the densest glyph; with only light glyphs (braille) a thin dense stroke
    // ("─") goes past full ink and no drawable pattern matches it. A full block, which no cell
    // draws, brings the scale down so every pattern fits.
    chars += FULL;
    alphabet = uniqueChars(chars);
    atlas = buildGlyphAtlas(alphabet, { sx, sy });
  }
  const dims = sx * sy;
  const t = THEMES[themeKey] || THEMES.paper;
  const dark = isDark(t.bg);

  // ink per glyph and sub-cell, on the scale MOTION's matcher uses
  const ink = new Float32Array(alphabet.length * dims);
  if (shape) {
    let maxD = 0;
    for (const d of atlas.density) maxD = Math.max(maxD, d);
    const k = maxD > 0 ? 1 / maxD : 1;
    for (let i = 0; i < ink.length; i++) ink[i] = Math.min(1, atlas.signature[i] * k);
    tunePatterns(ink, atlas, k, dims, dark);
  } else {
    let min = Infinity;
    let max = -Infinity;
    for (const d of atlas.density) {
      min = Math.min(min, d);
      max = Math.max(max, d);
    }
    const span = max - min || 1;
    for (let i = 0; i < alphabet.length; i++) ink[i] = (atlas.density[i] - min) / span;
  }
  const index = new Map(alphabet.map((c, i) => [c, i]));
  const space = index.get(" ") ?? 0;

  // size so that MOTION's rowsFor(cols, W, H, cellAspect) gives back g.rows
  const cell = measureCell(48);
  const aspect = cell.cw / cell.ch;
  const k = Math.max(sx, Math.min(12, Math.floor(1600 / g.cols)));
  const W = g.cols * k;
  let H = Math.max(g.rows * sy, Math.round((g.rows * k) / aspect));
  while (Math.round((g.cols * H * aspect) / W) > g.rows && H > g.rows * sy) H--;
  while (Math.round((g.cols * H * aspect) / W) < g.rows) H++;

  // same binning as sampleImage(img, cols, rows, sx, sy): every sub-cell bin is one flat grey
  const BW = g.cols * sx;
  const BH = g.rows * sy;
  const image = new ImageData(W, H);
  const d = image.data;
  const binX = new Int32Array(W);
  for (let x = 0; x < W; x++) binX[x] = Math.min(BW - 1, Math.floor((x * BW) / W));
  for (let y = 0; y < H; y++) {
    const by = Math.min(BH - 1, Math.floor((y * BH) / H));
    const row = ((by / sy) | 0) * g.cols;
    const cy = by % sy;
    for (let x = 0; x < W; x++) {
      const bx = binX[x];
      const gi = index.get(g.chars[row + ((bx / sx) | 0)]) ?? space;
      const v = ink[gi * dims + cy * sx + (bx % sx)];
      const p = (y * W + x) * 4;
      d[p] = d[p + 1] = d[p + 2] = Math.round(255 * (dark ? v : 1 - v));
      d[p + 3] = 255;
    }
  }
  const settings = { cols: g.cols, styleKey: shape ? "custom-shape" : "custom-tone", customChars: chars, dither: "none", brightness: 0, contrast: 100, gamma: 100, edge: shape ? 100 : 150, themeKey, invert: false };

  // what MOTION's still frame will show (same sampler, matcher and options as MotionPage)
  const sample = sampleImage(image, g.cols, g.rows, sx, sy);
  const res = convertToAscii(sample, STYLES[settings.styleKey], atlas, { dither: "none", brightness: 0, contrast: 1, gamma: 1, edge: settings.edge / 100, invert: false, darkBackground: dark });
  let matched = 0;
  for (let i = 0; i < g.chars.length; i++) if (res.alphabet[res.glyphs[i]] === g.chars[i]) matched++;
  return { recipe: { image, grid: cloneGrid(g), settings }, matched };
}

const FULL = "█";

/** True if some glyph has a sub-cell above full ink on MOTION's shape scale (1 / densest glyph). */
function overScale(atlas) {
  let maxD = 0;
  for (const d of atlas.density) maxD = Math.max(maxD, d);
  if (maxD <= 0) return false;
  for (const v of atlas.signature) if (v / maxD > 1.02) return true;
  return false;
}

/**
 * Picks, per glyph, the pattern drawn for it in the shape map. MOTION's shape matcher (a) clips
 * ink at 1, so dense glyphs drawn as their own pattern can match a neighbour (e.g. "╔" read as "⣷"),
 * and (b) caches results by the pattern rounded to 16 levels, so faint patterns of different glyphs
 * (a thin "─" and a one-dot braille "⠂") can share an entry and both come out as whichever came
 * first. Candidates at other scales and contrasts are run through the matcher one at a time; each
 * glyph, most frequent first, gets the first candidate that comes back as itself and whose rounded
 * pattern no other glyph uses yet. Values are rounded to 8 bits, as in the image.
 */
const TUNE_SCALE = [1, 0.9, 0.8, 0.7, 0.6, 0.5, 1.25, 1.5, 2, 3];
const TUNE_GAIN = [1, 1.5, 2];
function tunePatterns(ink, atlas, k, dims, dark) {
  const { sx, sy } = SHAPE_GRID;
  const n = atlas.chars.length;
  const opts = { dither: "none", brightness: 0, contrast: 1, gamma: 1, edge: 1, invert: false, darkBackground: dark };
  const style = STYLES["custom-shape"];
  const used = new Set();
  const tone = new Float32Array(dims);
  const sample = { cols: 1, rows: 1, sx, sy, tone, rgb: new Uint8ClampedArray(3) };
  const pat = new Float32Array(dims);
  for (let gi = 0; gi < n; gi++) {
    let m = 0;
    for (let d = 0; d < dims; d++) m += atlas.signature[gi * dims + d] * k;
    m /= dims;
    let done = false;
    for (const gain of TUNE_GAIN) {
      for (const scale of TUNE_SCALE) {
        let key = "";
        for (let d = 0; d < dims; d++) {
          const v = Math.min(1, Math.max(0, (m + (atlas.signature[gi * dims + d] * k - m) * gain) * scale));
          const q = Math.round(255 * (dark ? v : 1 - v)) / 255;
          tone[d] = q;
          pat[d] = dark ? q : 1 - q;
          key += ((pat[d] * 15 + 0.5) | 0).toString(16);
        }
        if (used.has(key)) continue;
        if (convertToAscii(sample, style, atlas, opts).glyphs[0] !== gi) continue;
        used.add(key);
        ink.set(pat, gi * dims);
        done = true;
        break;
      }
      if (done) break;
    }
  }
}

/**
 * The characters a grid uses, most frequent first, with a space added if missing (the custom styles
 * need an empty glyph). MOTION's matchers keep the first of equally good glyphs, so the order
 * decides ties, e.g. the blank braille cell "⠀" against " " in braille art.
 */
function ownChars(g) {
  const count = new Map([[" ", 0]]);
  for (const c of g.chars) count.set(c, (count.get(c) || 0) + 1);
  return [...count.keys()].sort((a, b) => count.get(b) - count.get(a)).join("");
}

/** Text art of an image (canvas or image element) with the ASCII engine's default shape style. */
export function imageToGrid(source, cols = 100, themeKey = "paper") {
  const w0 = source.naturalWidth || source.width;
  const h0 = source.naturalHeight || source.height;
  const s = Math.min(1, 1600 / Math.max(w0, h0));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w0 * s));
  c.height = Math.max(1, Math.round(h0 * s));
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(source, 0, 0, c.width, c.height);
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const style = STYLES["ascii-shape"];
  const atlas = buildGlyphAtlas(uniqueChars(style.chars), SHAPE_GRID);
  const cell = measureCell(48);
  const rows = rowsFor(cols, img.width, img.height, cell.cw / cell.ch);
  const sample = sampleImage(img, cols, rows, SHAPE_GRID.sx, SHAPE_GRID.sy);
  const t = THEMES[themeKey] || THEMES.paper;
  const result = convertToAscii(sample, style, atlas, { dither: "none", brightness: 0, contrast: 1, gamma: 1, edge: 1.5, invert: false, darkBackground: isDark(t.bg) });
  return gridFromResult(result);
}

/** Box-drawing and line character sets used by DRAW's line/box tools and by TYPE's frames. */
export const LINE_SETS = {
  ascii: { label: "ASCII + - |", h: "-", v: "|", up: "/", down: "\\", tl: "+", tr: "+", bl: "+", br: "+" },
  single: { label: "Single ─ │", h: "─", v: "│", up: "╱", down: "╲", tl: "┌", tr: "┐", bl: "└", br: "┘" },
  rounded: { label: "Rounded ╭ ╮", h: "─", v: "│", up: "╱", down: "╲", tl: "╭", tr: "╮", bl: "╰", br: "╯" },
  double: { label: "Double ═ ║", h: "═", v: "║", up: "╱", down: "╲", tl: "╔", tr: "╗", bl: "╚", br: "╝" },
  heavy: { label: "Heavy ━ ┃", h: "━", v: "┃", up: "╱", down: "╲", tl: "┏", tr: "┓", bl: "┗", br: "┛" },
};
