// Benchmarks for the ASCII engine (src/utils/ascii) — see BENCHMARKS.md.
//
//   node --expose-gc bench/ascii-bench.mjs [path/to/reference/asciiConverter.mjs]
//
// The optional argument is an ESM bundle of a reference converter (e.g. Ascii-Motion's
// src/utils/asciiConverter.ts bundled with esbuild). It is only loaded for comparison and is
// never part of the app. bench/atlas.json holds glyph measurements taken in the browser with
// buildGlyphAtlas(), so both converters are evaluated against the same font.
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import sharp from "sharp";

// minimal canvas shim for measureCell() (monospace advance from the measured cell aspect)
const atlasData = JSON.parse(fs.readFileSync(new URL("./atlas.json", import.meta.url)));
globalThis.document = {
  createElement: () => ({
    getContext: () => ({
      set font(v) { this.size = parseFloat(v); },
      measureText() { return { width: this.size * atlasData.refRamp.cellAspect }; },
    }),
  }),
};

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { sampleImage, rowsFor } = await import(pathToFileURL(path.join(root, "src/utils/ascii/sampler.js")));
const { convertToAscii } = await import(pathToFileURL(path.join(root, "src/utils/ascii/converter.js")));
const { toSvg } = await import(pathToFileURL(path.join(root, "src/utils/ascii/render.js")));
const refPath = process.argv[2];
const ref = refPath ? await import(pathToFileURL(path.resolve(refPath))) : null;

const toAtlas = (a) => ({ ...a, density: Float32Array.from(a.density), signature: Float32Array.from(a.signature), dims: a.sx * a.sy });
const ATLAS = { ramp: toAtlas(atlasData.refRamp), tone: toAtlas(atlasData.asciiTone), shape: toAtlas(atlasData.asciiShape) };
const cellAspect = atlasData.refRamp.cellAspect;

async function loadImage(file, maxSide = 1600) {
  const { data, info } = await sharp(path.join(root, "public", file))
    .resize(maxSide, maxSide, { fit: "inside", withoutEnlargement: true })
    .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data: new Uint8ClampedArray(data.buffer, data.byteOffset, data.length), width: info.width, height: info.height };
}
async function resizeTo(file, w, h) {
  const { data } = await sharp(path.join(root, "public", file)).resize(w, h, { fit: "fill" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data: new Uint8ClampedArray(data.buffer, data.byteOffset, data.length), width: w, height: h };
}
function gradient(w, h) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = Math.round((x / (w - 1)) * 255);
    data.set([v, v, v, 255], (y * w + x) * 4);
  }
  return { data, width: w, height: h };
}

function median(fn, runs = 15) {
  fn(); fn(); // warm-up
  const t = [];
  for (let i = 0; i < runs; i++) { const s = performance.now(); fn(); t.push(performance.now() - s); }
  t.sort((a, b) => a - b);
  return t[Math.floor(t.length / 2)];
}
function retained(fn) {
  global.gc?.(); global.gc?.();
  const before = process.memoryUsage().heapUsed;
  const keep = fn();
  global.gc?.(); global.gc?.();
  const after = process.memoryUsage().heapUsed;
  return { bytes: after - before, keep };
}
const fmt = (ms) => `${ms.toFixed(2)} ms`;
const kb = (b) => `${(b / 1024).toFixed(0)} KB`;

// ---- reference adapters ------------------------------------------------------------------
const RAMP = ["@", "#", "S", "%", "?", "*", "+", ";", ":", ",", ".", " "]; // reference default palette
function refSettings(extra = {}) {
  return {
    enableCharacterMapping: true, characterPalette: { id: "d", name: "d", characters: RAMP }, mappingMethod: "brightness",
    characterMappingMode: "by-index", invertDensity: false, autoModeEnabled: false, autoModeCharacterSet: "basic-ascii",
    autoModeGlobalContrast: 1, autoModeDirectionalContrast: 1, autoModeGridWidth: 0, autoModeGridHeight: 0,
    lineArtEnabled: false, enableTextColorMapping: false, textColorPalette: [], textColorMappingMode: "closest",
    textColorDitherStrength: 0, defaultTextColor: "#000000", enableBackgroundColorMapping: false, backgroundColorPalette: [],
    backgroundColorMappingMode: "closest", backgroundColorDitherStrength: 0, useOriginalColors: false, colorQuantization: "none",
    paletteSize: 16, colorMappingMode: "closest", contrastEnhancement: 1, brightnessAdjustment: 0, saturationAdjustment: 0,
    highlightsAdjustment: 0, shadowsAdjustment: 0, midtonesAdjustment: 0, blurAmount: 0, sharpenAmount: 0, ditherStrength: 0.5,
    ...extra,
  };
}
const refGrid = (res, cols, rows) => {
  const out = new Array(cols * rows).fill(" ");
  for (const [k, cell] of res.cells) { const [x, y] = k.split(",").map(Number); out[y * cols + x] = cell.char ?? cell.character ?? " "; }
  return out;
};

// ---- quality metric -----------------------------------------------------------------------
// Perceived tone error: both the target ink and the rendered glyph coverage are blurred with a
// 3×3 box (what the eye integrates at viewing distance), then mean absolute difference.
function blur3(a, w, h) {
  const o = new Float32Array(a.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const X = x + dx, Y = y + dy;
      if (X >= 0 && X < w && Y >= 0 && Y < h) { s += a[Y * w + X]; n++; }
    }
    o[y * w + x] = s / n;
  }
  return o;
}
function toneError(targetInk, chars, atlas, w, h) {
  const dmin = Math.min(...atlas.density), dmax = Math.max(...atlas.density);
  const dens = new Map(atlas.chars.map((c, i) => [c, (atlas.density[i] - dmin) / (dmax - dmin)]));
  const out = Float32Array.from(chars, (c) => dens.get(c) ?? 0);
  const a = blur3(targetInk, w, h), b = blur3(out, w, h);
  let e = 0, raw = 0;
  for (let i = 0; i < a.length; i++) { e += Math.abs(a[i] - b[i]); raw += Math.abs(targetInk[i] - out[i]); }
  return { perceived: e / a.length, cell: raw / a.length };
}

const results = { env: { node: process.version, platform: `${process.platform} ${process.arch}`, cpu: (await import("os")).cpus()[0].model } };
const COLS = 160;

// ---- 1. tone mapping: speed, memory, accuracy ----------------------------------------------
for (const file of ["start1.jpg", "start.jpg"]) {
  const src = await loadImage(file);
  const rows = rowsFor(COLS, src.width, src.height, cellAspect);
  const grid = await resizeTo(file, COLS, rows); // reference input: image already at grid size
  const sample = sampleImage(grid, COLS, rows, 1, 1);
  const ink = Float32Array.from(sample.tone, (t) => 1 - t);
  const opts = (dither) => ({ dither, brightness: 0, contrast: 1, gamma: 1, invert: false, darkBackground: false });
  const toneStyle = { kind: "tone" };
  const r = { grid: `${COLS}×${rows}`, source: `${src.width}×${src.height}` };

  r.mineConvertMs = median(() => convertToAscii(sampleImage(grid, COLS, rows, 1, 1), toneStyle, ATLAS.ramp, opts("none")));
  r.mineFullPipelineMs = median(() => convertToAscii(sampleImage(src, COLS, rows, 1, 1), toneStyle, ATLAS.ramp, opts("none")));
  r.mineMemory = kb(retained(() => convertToAscii(sampleImage(grid, COLS, rows, 1, 1), toneStyle, ATLAS.ramp, opts("none"))).bytes);
  const mineChars = (d) => Array.from(convertToAscii(sample, toneStyle, ATLAS.ramp, opts(d)).glyphs, (g) => ATLAS.ramp.chars[g]);
  r.error = {};
  for (const d of ["none", "fs", "atkinson", "bayer"]) r.error[`mine-${d}`] = toneError(ink, mineChars(d), ATLAS.ramp, COLS, rows);
  if (ref) {
    const conv = new ref.ASCIIConverter();
    const frame = { imageData: grid };
    r.refConvertMs = median(() => conv.convertFrame(frame, refSettings()));
    r.refMemory = kb(retained(() => conv.convertFrame(frame, refSettings())).bytes);
    r.error["ref-by-index"] = toneError(ink, refGrid(conv.convertFrame(frame, refSettings()), COLS, rows), ATLAS.ramp, COLS, rows);
    r.error["ref-bayer4x4"] = toneError(ink, refGrid(conv.convertFrame(frame, refSettings({ characterMappingMode: "bayer4x4" })), COLS, rows), ATLAS.ramp, COLS, rows);
  }
  results[`tone:${file}`] = r;
}

// gradient: tonal linearity
{
  const w = COLS, h = 20;
  const g = gradient(w, h);
  const sample = sampleImage(g, w, h, 1, 1);
  const ink = Float32Array.from(sample.tone, (t) => 1 - t);
  const r = {};
  for (const d of ["none", "fs"]) {
    const res = convertToAscii(sample, { kind: "tone" }, ATLAS.ramp, { dither: d, contrast: 1, gamma: 1, brightness: 0, darkBackground: false });
    r[`mine-${d}`] = toneError(ink, Array.from(res.glyphs, (i) => ATLAS.ramp.chars[i]), ATLAS.ramp, w, h);
  }
  if (ref) r["ref-by-index"] = toneError(ink, refGrid(new ref.ASCIIConverter().convertFrame({ imageData: g }, refSettings()), w, h), ATLAS.ramp, w, h);
  results["tone:gradient"] = r;
}

// ---- 2. shape matching speed ---------------------------------------------------------------
{
  const file = "start.jpg";
  const src = await loadImage(file);
  const rows = rowsFor(COLS, src.width, src.height, cellAspect);
  const r = { grid: `${COLS}×${rows}` };
  const shapeOpts = { dither: "none", contrast: 1, gamma: 1, brightness: 0, edge: 1.5, darkBackground: false };
  r.mineMs = median(() => convertToAscii(sampleImage(src, COLS, rows, 3, 4), { kind: "shape" }, ATLAS.shape, shapeOpts));
  if (ref) {
    const img = await resizeTo(file, COLS * 8, rows * 12); // reference "medium" sampling preset (8×12 px per cell)
    const conv = new ref.ASCIIConverter();
    const s = refSettings({ autoModeEnabled: true, autoModeGridWidth: COLS, autoModeGridHeight: rows, autoModeGlobalContrast: 2, autoModeDirectionalContrast: 2 });
    r.refMs = median(() => conv.convertFrame({ imageData: img }, s), 7);
    r.refInput = `${img.width}×${img.height}`;
  }
  results.shape = r;
}

// ---- 2b. shape matching sanity: flat tones must be monotonic, simple strokes must match ------
{
  const run = (tone) => convertToAscii({ cols: 1, rows: 1, sx: 3, sy: 4, tone, rgb: new Uint8ClampedArray(3) }, { kind: "shape" }, ATLAS.shape, { dither: "none", contrast: 1, gamma: 1, brightness: 0, edge: 1.5 }).lines[0];
  const flat = [];
  for (let v = 0; v <= 1.0001; v += 0.05) flat.push(run(new Float32Array(12).fill(1 - v)));
  const md = Math.max(...ATLAS.shape.density);
  const dens = flat.map((c) => ATLAS.shape.density[ATLAS.shape.chars.indexOf(c)] / md);
  let inversions = 0;
  for (let i = 1; i < dens.length; i++) if (dens[i] < dens[i - 1] - 1e-6) inversions++;
  const pat = (rows) => Float32Array.from(rows.join(""), (c) => (c === "#" ? 0 : 1));
  results.shapeSanity = {
    flatRamp: flat.join(""), densityInversions: inversions,
    strokes: { vertical: run(pat([".#.", ".#.", ".#.", ".#."])), horizontal: run(pat(["...", "###", "...", "..."])), slash: run(pat(["..#", ".#.", ".#.", "#.."])), backslash: run(pat(["#..", ".#.", ".#.", "..#"])), underline: run(pat(["...", "...", "...", "###"])) },
  };
}

// ---- 3. SVG size ---------------------------------------------------------------------------
{
  const src = await loadImage("start1.jpg");
  const rows = rowsFor(COLS, src.width, src.height, cellAspect);
  const res = convertToAscii(sampleImage(src, COLS, rows, 1, 1), { kind: "tone" }, ATLAS.tone, { dither: "none", contrast: 1, gamma: 1, brightness: 0, darkBackground: true });
  const fontSize = 12, cw = fontSize * cellAspect, ch = fontSize;
  // per-character format: one <text> element per visible cell (as produced by Ascii-Motion's SVG text export)
  const perChar = (color) => {
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${COLS * cw}" height="${rows * ch}">\n<rect width="100%" height="100%" fill="#000"/>\n`;
    for (let y = 0; y < rows; y++) for (let x = 0; x < COLS; x++) {
      const i = y * COLS + x, c = res.alphabet[res.glyphs[i]];
      if (c === " ") continue;
      const fill = color ? "#" + [0, 1, 2].map((k) => res.rgb[i * 3 + k].toString(16).padStart(2, "0")).join("") : "#ffffff";
      s += `    <text x="${(x * cw + cw / 2).toFixed(2)}" y="${(y * ch + ch * 0.8).toFixed(2)}" fill="${fill}" font-family="monospace" font-size="${fontSize}" text-anchor="middle">${c.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")}</text>\n`;
    }
    return s + "</svg>\n";
  };
  const mono = toSvg(res, { colorMode: "mono", fg: "#ffffff", bg: "#000000", fontSize });
  const color = toSvg(res, { colorMode: "color", fg: "#ffffff", bg: "#000000", fontSize });
  results.svg = {
    grid: `${COLS}×${rows}`,
    monoPerRow: kb(Buffer.byteLength(mono)), monoPerChar: kb(Buffer.byteLength(perChar(false))),
    colorPerRow: kb(Buffer.byteLength(color)), colorPerChar: kb(Buffer.byteLength(perChar(true))),
  };
}

console.log(JSON.stringify(results, (k, v) => (typeof v === "number" ? +v.toFixed(4) : v), 2));
