// Rendering and export of a conversion result ({cols, rows, alphabet, glyphs, rgb, lines}).
// Colour mode "color" uses each cell's mean image colour; otherwise a single foreground colour.

import { FONT_STACK, LINE_HEIGHT, measureCell } from "./glyphAtlas.js";

const scratch = new Map();
/**
 * A reusable offscreen canvas, cleared, of the given size. Animation frames reuse it instead of
 * allocating new canvases (new GPU surfaces) every frame, which caused long GC/compositor stalls.
 */
export function scratchCanvas(name, width, height) {
  let c = scratch.get(name);
  if (!c) {
    c = document.createElement("canvas");
    scratch.set(name, c);
  }
  if (c.width !== width || c.height !== height) {
    c.width = width;
    c.height = height;
  } else c.getContext("2d").clearRect(0, 0, width, height);
  return c;
}

const hex2 = (v) => v.toString(16).padStart(2, "0");
const cellHex = (rgb, i) => `#${hex2(rgb[i * 3])}${hex2(rgb[i * 3 + 1])}${hex2(rgb[i * 3 + 2])}`;
const advanceCache = new Map();
/**
 * True when every glyph of the alphabet advances exactly one cell in the current font, so whole
 * rows can be drawn with one fillText. Symbols missing from the font fall back to other fonts
 * whose advance may differ; those alphabets are drawn glyph by glyph instead.
 */
function hasUniformAdvance(ctx, alphabet, cw) {
  const key = `${ctx.font}|${alphabet.join("")}`;
  let ok = advanceCache.get(key);
  if (ok === undefined) {
    ok = alphabet.every((c) => Math.abs(ctx.measureText(c).width - cw) < 0.01 * cw);
    advanceCache.set(key, ok);
  }
  return ok;
}

/**
 * Runs of equal colour per row: [{text, color}]. Spaces take the colour of the run they
 * sit in, so they never split a run (fewer spans/tspans in HTML and SVG).
 */
export function colorRuns(result, y, colorMode, fg) {
  const { cols, glyphs, alphabet, rgb } = result;
  const runs = [];
  let text = "";
  let color = null;
  for (let x = 0; x < cols; x++) {
    const i = y * cols + x;
    const ch = alphabet[glyphs[i]];
    const c = colorMode === "color" ? cellHex(rgb, i) : fg;
    if (ch === " " || ch === "⠀" || c === color || color === null) {
      if (color === null && ch !== " " && ch !== "⠀") color = c;
      text += ch;
    } else {
      runs.push({ text, color: color || c });
      text = ch;
      color = c;
    }
  }
  if (text) runs.push({ text, color: color || fg });
  return runs;
}

/** Draws all glyphs in one colour. */
function drawGlyphs(ctx, result, cw, ch, color) {
  const { cols, rows, lines, alphabet, glyphs } = result;
  const wholeRows = hasUniformAdvance(ctx, alphabet, cw);
  ctx.fillStyle = color;
  for (let y = 0; y < rows; y++) {
    const cy = y * ch + ch / 2;
    if (wholeRows) {
      ctx.fillText(lines[y], 0, cy);
      continue;
    }
    for (let x = 0; x < cols; x++) {
      const c = alphabet[glyphs[y * cols + x]];
      if (c !== " " && c !== "⠀") ctx.fillText(c, x * cw, cy);
    }
  }
}

/**
 * Draws the result on a canvas sized to the grid; returns the canvas.
 * Colour mode: glyphs are drawn once on a layer, then tinted in a single "source-in" pass with
 * the cell-colour image scaled up (nearest neighbour), instead of one fillStyle + fillText per
 * character.
 */
export function renderToCanvas(canvas, result, { fontSize = 12, colorMode = "mono", fg = "#000", bg = "#fff", fontFamily = FONT_STACK } = {}) {
  const { cw, ch } = measureCell(fontSize, fontFamily);
  const { cols, rows } = result;
  canvas.width = Math.max(1, Math.ceil(cols * cw));
  canvas.height = Math.max(1, Math.ceil(rows * ch));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const setFont = (c) => {
    c.font = `${fontSize}px ${fontFamily}`;
    c.textBaseline = "middle";
    c.textAlign = "left";
  };
  if (colorMode !== "color") {
    setFont(ctx);
    drawGlyphs(ctx, result, cw, ch, fg);
    return canvas;
  }
  const layer = scratchCanvas("glyph-layer", canvas.width, canvas.height);
  const lctx = layer.getContext("2d");
  setFont(lctx);
  drawGlyphs(lctx, result, cw, ch, "#fff");
  tintByCells(lctx, result.rgb, cols, rows, cols * cw, rows * ch);
  ctx.drawImage(layer, 0, 0);
  return canvas;
}

/**
 * Recolours everything already drawn on ctx with one colour per grid cell: the cell colours
 * become a cols × rows image, scaled up without smoothing and composited "source-in".
 */
export function tintByCells(ctx, rgb, cols, rows, width, height) {
  const colors = scratchCanvas("cell-colors", cols, rows);
  const cctx = colors.getContext("2d");
  const img = cctx.createImageData(cols, rows);
  for (let i = 0, n = cols * rows; i < n; i++) {
    img.data[i * 4] = rgb[i * 3];
    img.data[i * 4 + 1] = rgb[i * 3 + 1];
    img.data[i * 4 + 2] = rgb[i * 3 + 2];
    img.data[i * 4 + 3] = 255;
  }
  cctx.putImageData(img, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = "source-in";
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(colors, 0, 0, width, height);
  ctx.restore();
}

export function toText(result) {
  return result.lines.map((l) => l.replace(/\s+$/u, "")).join("\n") + "\n";
}

const escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function toHtml(result, { colorMode = "mono", fg = "#000", bg = "#fff", fontSize = 12, title = "ASCII art" } = {}) {
  const body = [];
  for (let y = 0; y < result.rows; y++) {
    if (colorMode !== "color") {
      body.push(escapeXml(result.lines[y]));
      continue;
    }
    body.push(
      colorRuns(result, y, colorMode, fg)
        .map((r) => `<span style="color:${r.color}">${escapeXml(r.text)}</span>`)
        .join(""),
    );
  }
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${escapeXml(title)}</title>
<style>body{margin:0;background:${bg}}pre{margin:0;padding:16px;font:${fontSize}px/${LINE_HEIGHT} ${FONT_STACK};color:${fg};white-space:pre}</style>
</head><body><pre>${body.join("\n")}</pre></body></html>
`;
}

/**
 * One <text> per row (with <tspan> colour runs) instead of one element per character.
 * textLength pins every row to the grid width, so columns stay aligned even when the
 * viewer substitutes another monospace font.
 */
export function toSvg(result, { colorMode = "mono", fg = "#000", bg = "#fff", fontSize = 12, fontFamily = FONT_STACK } = {}) {
  const { cw, ch } = measureCell(fontSize, fontFamily);
  const width = +(result.cols * cw).toFixed(2);
  const height = +(result.rows * ch).toFixed(2);
  const out = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<rect width="100%" height="100%" fill="${bg}"/>`,
    `<g font-family='${fontFamily}' font-size="${fontSize}" fill="${fg}" xml:space="preserve" dominant-baseline="central">`,
  ];
  for (let y = 0; y < result.rows; y++) {
    const runs = colorMode === "color" ? colorRuns(result, y, colorMode, fg) : [{ text: result.lines[y], color: fg }];
    if (runs.every((r) => !r.text.trim())) continue;
    const yPos = +(y * ch + ch / 2).toFixed(2);
    const inner = runs.map((r) => (r.color === fg ? escapeXml(r.text) : `<tspan fill="${r.color}">${escapeXml(r.text)}</tspan>`)).join("");
    out.push(`<text y="${yPos}" textLength="${width}" lengthAdjust="spacing">${inner}</text>`);
  }
  out.push("</g></svg>");
  return out.join("\n") + "\n";
}
